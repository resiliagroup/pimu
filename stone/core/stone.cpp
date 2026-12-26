// Gaze projection, blink rhythm and idle drift follow the upstream firmware's
// pet engine (src/pet.cpp, MIT, Finagotchi Inc.). See ../NOTICE.md.
#include "stone.h"

#include <math.h>
#include <stdio.h>

#include "words.h"

namespace pimu {

namespace {

constexpr float PI_F = 3.14159265f, TAU = 2 * PI_F;

// The site's palette (src/styles.css), then Pimu's own stone and moss.
constexpr Rgb PAPER = 0xF3EFE6, SAND = 0xE7DFD2, LINE = 0xD4CABD, INK = 0x1A1714;
constexpr Rgb MOSS = 0x2F6A4A, CLAY = 0xC46A3A, MUTED = 0x6F675E;
constexpr Rgb BODY = 0xB8AFA1, BODY_LIGHT = 0xD9D1C4, BODY_SHADE = 0x8E8577;
constexpr Rgb MOSS_DARK = 0x4C5E24, MOSS_MID = 0x6B7F33, MOSS_LIGHT = 0x8FA24C;

inline float clamp01(float v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
inline float lerp(float a, float b, float t) { return a + (b - a) * t; }
inline float smooth(float t) { t = clamp01(t); return t * t * (3 - 2 * t); }
inline float outQuint(float t) { const float u = 1 - clamp01(t); return 1 - u * u * u * u * u; }

// Never repeats visibly, always comes back to where it started.
float drift(double seconds, float period, float seed) {
  const float p = static_cast<float>(fmod(seconds, period)) / period * TAU;
  return 0.55f * sinf(p + seed) + 0.30f * sinf(2 * p + seed * 1.7f + 1.1f) + 0.15f * sinf(3 * p + seed * 2.3f + 2.4f);
}

// Repeatable 0..1 for a whole number.
float scatter(uint32_t n) {
  n = (n ^ 61u) ^ (n >> 16);
  n *= 9u;
  n ^= n >> 4;
  n *= 0x27d4eb2du;
  n ^= n >> 15;
  return static_cast<float>(n & 0xFFFF) / 65535.0f;
}

// 1 open, 0 shut. One blink in every 3.4 s slot, at its own moment; some double.
float blink(double seconds) {
  constexpr double SLOT = 3.4;
  const double slot = floor(seconds / SLOT);
  const uint32_t n = static_cast<uint32_t>(fmod(slot, 65536.0));
  float t = static_cast<float>(seconds - slot * SLOT) - 0.4f - scatter(n) * 2.2f;
  if (scatter(n + 7919u) < 0.18f && t > 0.24f) t -= 0.24f;
  if (t < 0 || t > 0.18f) return 1;
  const float k = t / 0.18f;
  return k < 0.45f ? 1 - k / 0.45f : (k - 0.45f) / 0.55f;
}

// The dome: a flat-footed pebble. (cx, base) is where it stands.
constexpr int DOME = 56;
void dome(float cx, float base, float w, float h, float* xs, float* ys) {
  for (int i = 0; i < DOME; i++) {
    const float t = TAU * i / DOME, c = cosf(t), s = sinf(t);
    const bool below = s > 0;
    const float n = below ? 3.2f : 2.25f;
    const float r = powf(powf(fabsf(c), n) + powf(fabsf(s), n), -1 / n);
    xs[i] = cx + c * r * w / 2;
    ys[i] = base - h * 0.2f + s * r * h * (below ? 0.2f : 0.8f);
  }
}

struct Shape { float w, h; bool feet, sprout, halo; };
constexpr Shape kShape[kStages] = {
    {0.44f, 0.34f, false, false, true},    // spark: a warm mark, barely a stone
    {0.78f, 0.62f, false, false, false},   // pebble
    {0.92f, 0.70f, true, false, false},    // kit: feet
    {1.00f, 0.80f, true, true, false},     // scout: a sprout
    {1.04f, 0.86f, true, true, true},      // beacon: a glow of its own
};

}  // namespace

// --- behaviour ----------------------------------------------------------------

void Stone::begin(const Practice& saved, double now) {
  data = saved;
  data.done = 0;   // which day it is now is unknown until the next sync
  bootAt = touchedAt = now;
}

bool Stone::wake(double now) {
  touchedAt = now;
  if (!asleep) return false;
  asleep = false;
  shown = Face::Pimu;
  greetAt = now;
  return true;
}

void Stone::turn(int steps, double now) {
  if (steps == 0 || wake(now)) return;
  const int n = static_cast<int>(Face::COUNT);
  shown = static_cast<Face>(((static_cast<int>(shown) + steps) % n + n) % n);
  faceAt = now;
}

void Stone::press(bool down, double now) {
  if (down) {
    swallow = wake(now);
    pressAt = now;
    return;
  }
  if (pressAt < 0) return;
  const double held = now - pressAt;
  pressAt = -1;
  touchedAt = now;
  if (swallow || held >= HOLD_MS) return;
  if (shown == Face::Pimu) {
    greetAt = now;
  } else {
    shown = Face::Pimu;
    faceAt = now;
  }
}

void Stone::sync(const Sync& s, double now) {
  if (s.look != data.look) {
    lookBefore = data.look;
    lookAt = now;
  }
  if (stageFor(s.warmth) != stageFor(data.warmth)) {
    stageBefore = stageFor(data.warmth);
    stageAt = now;
  }
  if (data.synced && s.warmth > data.warmth) hopAt = now;
  saveDue = saveDue || !data.synced || s.warmth != data.warmth || s.look != data.look || s.lang != data.lang;
  data = {s.warmth, s.look, s.lang, s.done, true};
  midnightAt = now + (1440 - s.minutes) * 60000.0;
}

void Stone::showPairingCode(uint32_t value, double now) {
  code = value;
  if (code != kNoCode) wake(now);   // someone is standing here, pairing it
}

void Stone::tick(double now) {
  if (midnightAt >= 0 && now >= midnightAt) {
    data.done = 0;
    midnightAt += 1440 * 60000.0;
  }
  if (pressAt >= 0 && !swallow) {
    touchedAt = now;
    if (now - pressAt >= FORGET_MS) {
      const Lang lang = data.lang;
      data = Practice();
      data.lang = lang;
      midnightAt = -1;
      shown = Face::Pimu;
      forgotAt = now;
      pressAt = -1;
      forgetDue = true;
      saveDue = true;
    }
  }
  if (code != kNoCode) touchedAt = now;
  if (!asleep && now - touchedAt >= SLEEP_MS) asleep = true;
}

uint8_t Stone::light(double now) const {
  if (asleep) return 0;
  const double idle = now - touchedAt;
  const float in = smooth(static_cast<float>((now - bootAt) / 600));
  const float dim = smooth(static_cast<float>((idle - DOZE_MS) / 1500));
  const float out = smooth(static_cast<float>((idle - SLEEP_MS + 1200) / 1200));
  return static_cast<uint8_t>(220 * in * lerp(1, 0.35f, dim) * (1 - out));
}

bool Stone::takeSave() { const bool v = saveDue; saveDue = false; return v; }
bool Stone::takeForget() { const bool v = forgetDue; forgetDue = false; return v; }

// --- drawing --------------------------------------------------------------------

void Stone::drawPimu(Canvas& c, double now, float cx, float base, float size) const {
  const double sec = now / 1000;
  auto since = [&](double at) { return static_cast<float>((now - at) / 1000); };

  // Stage change: the old body settles into the new one.
  const Stage stage = stageFor(data.warmth);
  const Shape& to = kShape[static_cast<int>(stage)];
  const Shape& from = since(stageAt) < 0.9f ? kShape[static_cast<int>(stageBefore)] : to;
  const float grow = outQuint(since(stageAt) / 0.9f);
  float w = lerp(from.w, to.w, grow) * size, h = lerp(from.h, to.h, grow) * size;

  // Breath, greeting squash, and one small hop when warmth arrived.
  const bool dozing = now - touchedAt > DOZE_MS;
  const float breath = sinf(static_cast<float>(fmod(sec, 3.6) / 3.6) * TAU) * (dozing ? 0.022f : 0.010f);
  float sx = 1 - breath * 0.5f, sy = 1 + breath, lift = 0;
  const float greet = since(greetAt);
  if (greet >= 0 && greet < 0.8f) {
    const float s = cosf(greet * 19) * expf(-greet * 6);
    sx *= 1 + 0.10f * s;
    sy *= 1 - 0.12f * s;
  }
  const float hop = since(hopAt) - 0.15f;
  if (hop >= 0 && hop < 0.5f) lift = sinf(hop / 0.5f * PI_F) * size * 0.14f;
  w *= sx;
  h *= sy;
  const float y = base - lift;

  // Ground: a soft glow for the first and last stage, then the shadow.
  if (to.halo) {
    const float pulse = 1 + 0.03f * sinf(static_cast<float>(fmod(sec, 5) / 5) * TAU);
    const Rgb warm = stage == Stage::Spark ? CLAY : 0xE9B872;
    c.glow(cx, y - h * 0.45f, (w * 0.5f + size * 0.42f) * pulse, (h * 0.5f + size * 0.42f) * pulse, warm, 0.55f);
  }
  const float flat = 1 - lift / size;
  c.glow(cx + w * 0.05f, base + 1, w * 0.66f * flat, size * 0.13f * flat, 0x6E6456, 0.75f);

  // Look change happens behind a blink.
  const float changed = since(lookAt);
  const Look look = changed < 0.09f ? lookBefore : data.look;

  if (to.feet) {
    const float r = size * 0.075f;
    c.ellipse(cx - w * 0.30f, y - r * 0.35f, r * 1.25f, r, BODY_SHADE);
    c.ellipse(cx + w * 0.30f, y - r * 0.35f, r * 1.25f, r, BODY_SHADE);
  }
  if (to.sprout && look != Look::Boat) {
    const float sway = drift(sec, 6.1f, 0.8f) * size * 0.02f, top = y - h;
    const float sxs[4] = {cx - 1.3f, cx + 1.3f, cx + sway + 1, cx + sway - 1};
    const float sys[4] = {top + 3, top + 3, top - size * 0.10f, top - size * 0.10f};
    c.poly(sxs, sys, 4, MOSS_DARK);
    c.ellipse(cx + sway - size * 0.05f, top - size * 0.115f, size * 0.052f, size * 0.026f, MOSS_MID);
    c.ellipse(cx + sway + size * 0.05f, top - size * 0.13f, size * 0.052f, size * 0.026f, MOSS_LIGHT);
  }

  // Body: edge, stone, a light from the upper left, and grain.
  float xs[DOME], ys[DOME];
  const Rgb body = stage == Stage::Spark ? 0xD08A5E : BODY;
  const Rgb edge = stage == Stage::Spark ? 0xA95A30 : BODY_SHADE;
  const Rgb glow = stage == Stage::Spark ? 0xEDBE9A : BODY_LIGHT;
  dome(cx, y, w, h, xs, ys);
  c.poly(xs, ys, DOME, edge);
  dome(cx - w * 0.012f, y - h * 0.035f, w * 0.965f, h * 0.955f, xs, ys);
  c.poly(xs, ys, DOME, body);
  c.glow(cx - w * 0.09f, y - h * 0.62f, w * 0.40f, h * 0.37f, glow, 0.85f);
  if (stage != Stage::Spark) {
    for (uint32_t i = 0; i < 34; i++) {
      const float a = scatter(i * 3 + 1) * TAU, r = sqrtf(scatter(i * 3 + 2)) * 0.86f;
      const float gx = cx + cosf(a) * r * w * 0.46f, gy = y - h * 0.47f + sinf(a) * r * h * 0.40f;
      c.ellipse(gx, gy, 0.9f, 0.9f, i & 1 ? BODY_SHADE : BODY_LIGHT, 0.55f);
    }
  }

  // Eyes: two dark dots on a turning ball.
  const float calm = dozing ? 0.0f : 1.0f;
  const float yaw = (drift(sec, 11.3f, 0.4f) * 9 + drift(sec, 3.7f, 2.1f) * 2.5f) * calm * PI_F / 180;
  const float pitch = (drift(sec, 9.1f, 1.3f) * 5) * calm * PI_F / 180;
  const float eyeY = y - h * 0.42f - sinf(pitch) * h * 0.4f;
  const float r = size * (stage == Stage::Spark ? 0.026f : 0.036f);
  float lid = blink(sec);
  if (changed >= 0 && changed < 0.18f) lid = fminf(lid, fabsf(changed / 0.09f - 1));
  const bool glad = (greet >= 0 && greet < 1.3f) || (hop >= 0 && hop < 1.1f);

  if (look == Look::Visor) {
    float vx[4 * 7], vy[4 * 7];
    const float hw = w * 0.41f, hh = size * 0.085f, vcx = cx + sinf(yaw) * w * 0.12f;
    for (int q = 0, n = 0; q < 4; q++)
      for (int i = 0; i < 7; i++, n++) {
        const float t = (q + i / 6.0f) * PI_F / 2;
        vx[n] = vcx + (q == 0 || q == 3 ? 1 : -1) * (hw - hh) + cosf(t) * hh;
        vy[n] = eyeY + sinf(t) * hh;
      }
    c.poly(vx, vy, 28, INK);
    c.ellipse(vcx - hw * 0.45f, eyeY - hh * 0.45f, hw * 0.34f, hh * 0.16f, PAPER, 0.28f);
  }

  const Rgb eye = look == Look::Visor ? PAPER : INK;
  for (int side = -1; side <= 1; side += 2) {
    const float a = yaw + side * 0.47f;
    const float ex = cx + sinf(a) * w * 0.5f, turned = cosf(a);
    if (dozing || glad) {
      // A closed eye: resting curves down, glad curves up.
      const float bend = glad && !dozing ? -r * 0.9f : r * 0.7f;
      float lx[14], ly[14];
      for (int i = 0; i < 7; i++) {
        const float u = i / 3.0f - 1;
        const float yy = eyeY + bend * (0.5f - u * u);
        lx[i] = lx[13 - i] = ex + u * r * 1.5f * turned;
        ly[i] = yy - r * 0.28f;
        ly[13 - i] = yy + r * 0.28f;
      }
      c.poly(lx, ly, 14, eye);
      continue;
    }
    const float open = 0.10f + 0.90f * lid;
    c.ellipse(ex, eyeY, r * turned, r * open, eye);
    if (open > 0.6f && look != Look::Visor) c.ellipse(ex - r * 0.3f, eyeY - r * 0.35f, r * 0.3f, r * 0.3f, PAPER, 0.9f);
  }

  if (look == Look::Collar) {
    // Tufts along the foot of the dome, back row first.
    const float tuft = fminf(size, h * 1.45f);
    for (int row = 0; row < 3; row++) {
      const Rgb shade = row == 0 ? MOSS_DARK : row == 1 ? MOSS_MID : MOSS_LIGHT;
      for (int i = 0; i < 25; i++) {
        const uint32_t k = static_cast<uint32_t>(row * 41 + i);
        const float u = (i + 0.5f * (row & 1)) / 24.5f * 2 - 1;
        const float across = u * w * 0.535f;
        const float sag = sqrtf(fmaxf(0, 1 - u * u)) * h * 0.09f;
        const float rad = tuft * (0.040f - 0.007f * row) * (0.8f + 0.5f * scatter(k));
        c.ellipse(cx + across + (scatter(k + 500) - 0.5f) * 3, y - h * 0.15f + sag + (scatter(k + 900) - 0.62f) * tuft * 0.075f, rad, rad, shade);
      }
    }
  }
  if (look == Look::Boat) {
    const float s = size * 0.17f, top = y - h + s * 0.12f, tilt = drift(sec, 5.3f, 0.3f) * 0.10f;
    auto part = [&](const float (*pts)[2], int n, Rgb color) {
      float px[5], py[5];
      for (int i = 0; i < n; i++) {
        px[i] = cx + (pts[i][0] * cosf(tilt) - pts[i][1] * sinf(tilt)) * s;
        py[i] = top + (pts[i][0] * sinf(tilt) + pts[i][1] * cosf(tilt)) * s;
      }
      c.poly(px, py, n, color);
    };
    const float sailL[3][2] = {{0, -1.25f}, {0, -0.42f}, {-0.62f, -0.42f}};
    const float sailR[3][2] = {{0, -1.25f}, {0.62f, -0.42f}, {0, -0.42f}};
    const float hull[4][2] = {{-1.3f, -0.62f}, {1.3f, -0.62f}, {0.78f, 0.12f}, {-0.78f, 0.12f}};
    const float fold[3][2] = {{-1.3f, -0.62f}, {0, -0.62f}, {-0.78f, 0.12f}};
    const float rim[4][2] = {{-1.42f, -0.68f}, {1.42f, -0.68f}, {0.84f, 0.18f}, {-0.84f, 0.18f}};
    part(rim, 4, MUTED);
    part(sailL, 3, 0xFFFDF8);
    part(sailR, 3, LINE);
    part(hull, 4, 0xFFFDF8);
    part(fold, 3, SAND);
  }
}

void Stone::drawToday(Canvas& c) const {
  const Words& t = kWords[static_cast<int>(data.lang)];
  c.text(kFraunces28, t.today, 120, 62, INK);
  int count = 0;
  for (int i = 0; i < kHabits; i++) count += data.done >> i & 1;
  if (!data.synced || count == 0) {
    const char* const* lines = data.synced ? t.nothing : t.unsynced;
    c.text(kOutfit16, lines[0], 120, 118, MUTED);
    c.text(kOutfit16, lines[1], 120, 140, MUTED);
    return;
  }
  // Only what was done. What was not is nobody's business.
  int y = 132 - (count - 1) * 14;
  for (int i = 0; i < kHabits; i++) {
    if (!(data.done >> i & 1)) continue;
    c.text(kOutfit16, t.habits[i], 120, y, INK);
    y += 28;
  }
  for (int i = 0; i < count; i++) c.ellipse(120 + (i - (count - 1) / 2.0f) * 16, 200, 4.5f, 3.6f, MOSS);
}

void Stone::drawWarmth(Canvas& c, double now) const {
  const Words& t = kWords[static_cast<int>(data.lang)];
  if (!data.synced) {
    c.text(kOutfit16, t.unsynced[0], 120, 116, MUTED);
    c.text(kOutfit16, t.unsynced[1], 120, 138, MUTED);
    return;
  }
  const float in = outQuint(static_cast<float>((now - faceAt) / 700));
  c.arc(120, 120, 108, 6, 0, 1, LINE);
  c.arc(120, 120, 108, 6, 0, stageProgress(data.warmth) * in, MOSS);
  char n[12];
  snprintf(n, sizeof(n), "%lu", static_cast<unsigned long>(data.warmth));
  c.text(kFraunces52, n, 120, 122, INK);
  c.text(kOutfit16, t.warmth, 120, 145, MUTED);
  c.text(kFraunces28, t.stages[static_cast<int>(stageFor(data.warmth))], 120, 184, CLAY);
}

void Stone::draw(Canvas& c, double now) const {
  const Words& t = kWords[static_cast<int>(data.lang)];
  c.ground(PAPER, SAND);

  if (code != kNoCode) {
    char digits[24];
    snprintf(digits, sizeof(digits), "%03lu %03lu", static_cast<unsigned long>(code / 1000 % 1000),
             static_cast<unsigned long>(code % 1000));
    c.text(kOutfit16, t.pair, 120, 92, MUTED);
    c.text(kFraunces28, digits, 120, 136, INK);
    return;
  }

  switch (shown) {
    case Face::Today: drawToday(c); break;
    case Face::Warmth: drawWarmth(c, now); break;
    default:
      if (data.look == Look::Ring) c.arc(120, 120, 112, 8, 0, 1, CLAY);
      drawPimu(c, now, 120, 176, 128);
  }

  if (now - bootAt < 2200) {
    const float a = smooth(static_cast<float>((2200 - (now - bootAt)) / 500));
    c.text(kFraunces28, "Pimuko.", 120, 212, INK, a);
  } else if (pressAt >= 0 && !swallow && now - pressAt > HOLD_MS) {
    // Letting go before the circle closes keeps everything.
    c.arc(120, 120, 114, 5, 0, static_cast<float>((now - pressAt - HOLD_MS) / (FORGET_MS - HOLD_MS)), CLAY);
    c.text(kOutfit16, t.forget, 120, 206, CLAY);
  } else if (now - forgotAt < 1800) {
    c.text(kOutfit16, t.forgotten, 120, 206, MUTED);
  }
}

}  // namespace pimu
