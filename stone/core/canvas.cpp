// The polygon fill comes from the upstream firmware's FinagotchiPet::fillPolyN
// (MIT, Finagotchi Inc.), reworked for a full-screen buffer. See ../NOTICE.md.
#include "canvas.h"

#include <math.h>
#include <string.h>

namespace pimu {

namespace {
constexpr float TAU = 6.2831853f;
inline float clampf(float v, float lo, float hi) { return v < lo ? lo : (v > hi ? hi : v); }

const uint8_t BAYER[4][4] = {{0, 8, 2, 10}, {12, 4, 14, 6}, {3, 11, 1, 9}, {15, 7, 13, 5}};

// The low byte of `v`, 0..255, as 0..steps.
inline uint32_t scale(uint32_t v, uint32_t steps) { return ((v & 255) * steps + 127) / 255; }

uint32_t nextCode(const char*& s) {
  const uint8_t a = static_cast<uint8_t>(*s++);
  if (a < 0x80) return a;
  int more = a >= 0xE0 ? 2 : 1;
  uint32_t c = a & (more == 2 ? 0x0F : 0x1F);
  while (more-- && *s) c = c << 6 | (static_cast<uint8_t>(*s++) & 0x3F);
  return c;
}

const Glyph* find(const Font& f, uint32_t code) {
  int lo = 0, hi = f.count - 1;
  while (lo <= hi) {
    const int mid = (lo + hi) / 2;
    if (f.glyphs[mid].code == code) return &f.glyphs[mid];
    if (f.glyphs[mid].code < code) lo = mid + 1;
    else hi = mid - 1;
  }
  return nullptr;
}
}  // namespace

void Canvas::blend(int x, int y, Rgb c, uint32_t a) {
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE || a == 0) return;
  uint16_t& p = px[y * SIZE + x];
  const uint32_t r = ((p >> 11) * (256 - a) + scale(c >> 16, 31) * a + 128) >> 8;
  const uint32_t g = ((p >> 5 & 63) * (256 - a) + scale(c >> 8, 63) * a + 128) >> 8;
  const uint32_t b = ((p & 31) * (256 - a) + scale(c, 31) * a + 128) >> 8;
  p = static_cast<uint16_t>(r << 11 | g << 5 | b);
}

void Canvas::ground(Rgb top, Rgb bottom) {
  for (int y = 0; y < SIZE; y++) {
    int ch[3];
    for (int i = 0; i < 3; i++) {
      const int a = top >> (16 - 8 * i) & 255, b = bottom >> (16 - 8 * i) & 255;
      const int steps = i == 1 ? 63 : 31;
      ch[i] = (a * (SIZE - 1 - y) + b * y) * steps / 255 * 16 / (SIZE - 1);   // sixteenths of a step
    }
    uint16_t cell[4];
    for (int x = 0; x < 4; x++) {
      const int d = BAYER[y & 3][x];
      cell[x] = static_cast<uint16_t>((ch[0] + d) >> 4 << 11 | (ch[1] + d) >> 4 << 5 | (ch[2] + d) >> 4);
    }
    uint16_t* line = px + y * SIZE;
    for (int x = 0; x < SIZE; x++) line[x] = cell[x & 3];
  }
}

void Canvas::glow(float cx, float cy, float rx, float ry, Rgb c, float alpha) {
  const int x0 = static_cast<int>(clampf(cx - rx, 0, SIZE)), x1 = static_cast<int>(clampf(cx + rx + 1, 0, SIZE));
  const int y0 = static_cast<int>(clampf(cy - ry, 0, SIZE)), y1 = static_cast<int>(clampf(cy + ry + 1, 0, SIZE));
  const uint32_t cr = scale(c >> 16, 31), cg = scale(c >> 8, 63), cb = scale(c, 31);
  for (int y = y0; y < y1; y++) {
    const float dy = (y + 0.5f - cy) / ry;
    for (int x = x0; x < x1; x++) {
      const float dx = (x + 0.5f - cx) / rx, d = 1 - dx * dx - dy * dy;
      if (d <= 0) continue;
      const uint32_t a = static_cast<uint32_t>(alpha * d * d * 256.0f);
      const uint32_t round = BAYER[y & 3][x & 3] * 16u + 8;
      uint16_t& p = px[y * SIZE + x];
      const uint32_t r = ((p >> 11) * (256 - a) + cr * a + round) >> 8;
      const uint32_t g = ((p >> 5 & 63) * (256 - a) + cg * a + round) >> 8;
      const uint32_t b = ((p & 31) * (256 - a) + cb * a + round) >> 8;
      p = static_cast<uint16_t>(r << 11 | g << 5 | b);
    }
  }
}

// Even-odd scanline fill with smooth edges: four sub-rows per pixel row and
// fractional span ends.
void Canvas::poly(const float* xs, const float* ys, int n, Rgb color, float alpha) {
  constexpr int SUB = 4, MAX_CROSS = 16;
  float top = ys[0], bottom = ys[0];
  for (int i = 1; i < n; i++) {
    top = fminf(top, ys[i]);
    bottom = fmaxf(bottom, ys[i]);
  }
  const int y0 = static_cast<int>(fmaxf(0.0f, floorf(top)));
  const int y1 = static_cast<int>(fminf(SIZE - 1.0f, floorf(bottom)));
  const uint32_t strength = static_cast<uint32_t>(clampf(alpha, 0, 1) * 256.0f);
  uint16_t cover[SIZE + 1];

  for (int y = y0; y <= y1; y++) {
    int from = SIZE, to = -1;
    memset(cover, 0, sizeof(cover));
    for (int s = 0; s < SUB; s++) {
      const float sy = y + (s + 0.5f) / SUB;
      float cross[MAX_CROSS];
      int hits = 0;
      for (int i = 0, j = n - 1; i < n; j = i++) {
        if ((ys[i] > sy) == (ys[j] > sy) || hits == MAX_CROSS) continue;
        const float x = xs[i] + (sy - ys[i]) * (xs[j] - xs[i]) / (ys[j] - ys[i]);
        int k = hits++;
        for (; k > 0 && cross[k - 1] > x; k--) cross[k] = cross[k - 1];
        cross[k] = x;
      }
      for (int k = 0; k + 1 < hits; k += 2) {
        const float a = clampf(cross[k], 0, SIZE), b = clampf(cross[k + 1], 0, SIZE);
        if (b <= a) continue;
        const int ia = static_cast<int>(a), ib = static_cast<int>(b);
        constexpr float FULL = 256.0f / SUB;
        if (ia == ib) {
          cover[ia] += static_cast<uint16_t>((b - a) * FULL);
        } else {
          cover[ia] += static_cast<uint16_t>((ia + 1 - a) * FULL);
          for (int x = ia + 1; x < ib; x++) cover[x] += 256 / SUB;
          cover[ib] += static_cast<uint16_t>((b - ib) * FULL);
        }
        if (ia < from) from = ia;
        if (ib > to) to = ib;
      }
    }
    if (to > SIZE - 1) to = SIZE - 1;
    for (int x = from; x <= to; x++) blend(x, y, color, cover[x] * strength >> 8);
  }
}

void Canvas::ellipse(float cx, float cy, float rx, float ry, Rgb color, float alpha) {
  constexpr int MAX = 48;
  float xs[MAX], ys[MAX];
  const float big = fmaxf(rx, ry);
  const int n = big < 5 ? 10 : big < 20 ? 24 : MAX;
  for (int i = 0; i < n; i++) {
    const float t = TAU * i / n;
    xs[i] = cx + rx * cosf(t);
    ys[i] = cy + ry * sinf(t);
  }
  poly(xs, ys, n, color, alpha);
}

void Canvas::arc(float cx, float cy, float radius, float width, float from, float turn, Rgb color, float alpha) {
  turn = clampf(turn, 0, 1);
  if (turn <= 0.0f) return;
  // Short pieces, so no polygon crosses itself at a full turn.
  constexpr int STEPS = 12;
  const int pieces = static_cast<int>(ceilf(turn * 8.0f));
  const float overlap = 1.5f / (radius * TAU);   // hides the seams
  for (int p = 0; p < pieces; p++) {
    float xs[2 * STEPS + 2], ys[2 * STEPS + 2];
    for (int i = 0; i <= STEPS; i++) {
      const float t = (from + turn * (p + static_cast<float>(i) / STEPS) / pieces + (i == STEPS && p + 1 < pieces ? overlap : 0)) * TAU - TAU / 4;
      const float in = radius - width / 2, out = radius + width / 2;
      xs[i] = cx + out * cosf(t);
      ys[i] = cy + out * sinf(t);
      xs[2 * STEPS + 1 - i] = cx + in * cosf(t);
      ys[2 * STEPS + 1 - i] = cy + in * sinf(t);
    }
    poly(xs, ys, 2 * STEPS + 2, color, alpha);
  }
}

int Canvas::textWidth(const Font& f, const char* s) {
  int w = 0;
  while (*s)
    if (const Glyph* g = find(f, nextCode(s))) w += g->advance;
  return w;
}

void Canvas::text(const Font& f, const char* s, int cx, int baseline, Rgb color, float alpha) {
  int x = cx - textWidth(f, s) / 2;
  const uint32_t strength = static_cast<uint32_t>(clampf(alpha, 0, 1) * 256.0f);
  while (*s) {
    const Glyph* g = find(f, nextCode(s));
    if (!g) continue;
    const uint8_t* bits = f.bits + g->offset;
    for (int i = 0; i < g->w * g->h; i++) {
      const uint32_t v = i & 1 ? bits[i / 2] & 15 : bits[i / 2] >> 4;
      if (v) blend(x + g->x + i % g->w, baseline + g->y + i / g->w, color, v * 256 / 15 * strength >> 8);
    }
    x += g->advance;
  }
}

}  // namespace pimu
