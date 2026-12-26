// g++ -std=c++17 -Wall -Wextra -Werror -Icore test/core_test.cpp core/*.cpp -o /tmp/core_test && /tmp/core_test
#include <stdio.h>
#include <string.h>

#include <vector>

#include "stone.h"

using namespace pimu;

static int failed = 0, ran = 0;
#define CHECK(x) do { ran++; if (!(x)) { failed++; printf("FAIL %s:%d  %s\n", __FILE__, __LINE__, #x); } } while (0)

static bool parse(const char* s, Sync& out) { return parseSync(s, strlen(s), out); }
static Sync make(uint32_t warmth, Look look = Look::Plain, uint8_t done = 0, uint16_t minutes = 600) {
  Sync s;
  s.warmth = warmth; s.look = look; s.done = done; s.minutes = minutes;
  return s;
}

static void stages() {
  CHECK(stageFor(0) == Stage::Spark);
  CHECK(stageFor(35) == Stage::Spark);
  CHECK(stageFor(36) == Stage::Pebble);
  CHECK(stageFor(179) == Stage::Kit);
  CHECK(stageFor(180) == Stage::Scout);
  CHECK(stageFor(9999) == Stage::Beacon);
  CHECK(stageProgress(36) == 0.0f);
  CHECK(stageProgress(66) == 0.5f);
  CHECK(stageProgress(5000) == 1.0f);
}

static void messages() {
  Sync s;
  CHECK(parse("v1;lang=en;warmth=42;look=collar;done=jar,goal;min=615", s));
  CHECK(s.warmth == 42 && s.look == Look::Collar && s.lang == Lang::EN && s.done == 9 && s.minutes == 615);
  CHECK(parse("v1;min=0;done=;look=plain;warmth=0;lang=tr", s));   // any order, nothing done
  CHECK(s.done == 0 && s.lang == Lang::TR);
  CHECK(parse("v1;lang=tr;warmth=1;look=plain;done=;min=1;mood=odd", s));   // a later version's field

  const char* bad[] = {
      "", "v1", "v2;lang=tr;warmth=1;look=plain;done=;min=1",
      "v1;lang=tr;warmth=1;look=plain;done=",                  // no time
      "v1;lang=tr;warmth=23;look=collar;done=;min=1",          // look not unlocked
      "v1;lang=tr;warmth=10000;look=plain;done=;min=1",
      "v1;lang=tr;warmth=-1;look=plain;done=;min=1",
      "v1;lang=tr;warmth=1x;look=plain;done=;min=1",
      "v1;lang=tr;warmth=;look=plain;done=;min=1",
      "v1;lang=de;warmth=1;look=plain;done=;min=1",
      "v1;lang=tr;warmth=1;look=crown;done=;min=1",
      "v1;lang=tr;warmth=1;look=plain;done=buy;min=1",
      "v1;lang=tr;warmth=1;look=plain;done=;min=1440",
      "v1;lang=tr;warmth=1;warmth=2;look=plain;done=;min=1",
  };
  for (const char* b : bad) {
    Sync before;
    before.warmth = 777;
    const bool ok = parse(b, before);
    if (ok) printf("accepted: %s\n", b);
    CHECK(!ok && before.warmth == 777);
  }
  std::vector<char> longText(400, 'a');
  CHECK(!parseSync(longText.data(), longText.size(), s));
  // Random bytes never crash it and never pass.
  uint32_t r = 1;
  for (int i = 0; i < 20000; i++) {
    char b[64] = "v1;";
    for (int k = 3; k < 64; k++) { r = r * 1103515245u + 12345u; b[k] = static_cast<char>(r >> 16); }
    CHECK(!parseSync(b, sizeof(b), s));
  }
}

static void behaviour() {
  Stone st;
  st.begin(Practice(), 0);
  CHECK(st.face() == Face::Pimu);
  st.turn(1, 100);
  CHECK(st.face() == Face::Today);
  st.turn(-2, 200);
  CHECK(st.face() == Face::Warmth);
  st.press(true, 300); st.press(false, 400);
  CHECK(st.face() == Face::Pimu);   // a push leads home

  st.sync(make(30, Look::Collar, 5), 500);
  CHECK(st.practice().warmth == 30 && st.practice().synced);
  CHECK(st.takeSave() && !st.takeSave());
  st.sync(make(30, Look::Collar, 5), 600);
  CHECK(!st.takeSave());   // nothing new, no flash wear

  // Left alone it sleeps, and a sync does not wake it.
  st.tick(400 + Stone::SLEEP_MS);
  CHECK(!st.awake() && st.light(400 + Stone::SLEEP_MS) == 0);
  st.sync(make(60, Look::Plain), 50000);
  st.tick(50010);
  CHECK(!st.awake() && st.practice().warmth == 60);

  // The first touch only wakes it.
  st.turn(1, 60000);
  CHECK(st.awake() && st.face() == Face::Pimu);
  st.tick(60000 + Stone::SLEEP_MS);
  st.press(true, 100000); st.tick(100000 + Stone::FORGET_MS + 1); st.press(false, 105000);
  CHECK(st.awake() && st.practice().warmth == 60 && !st.takeForget());
}

static void pairing() {
  Stone st;
  st.begin(Practice(), 0);
  st.tick(Stone::SLEEP_MS);
  CHECK(!st.awake());
  st.showPairingCode(0, 40000);   // 000 000 is a code like any other
  st.tick(40000 + 3 * Stone::SLEEP_MS);
  CHECK(st.awake());              // stays lit while someone is typing it
  st.showPairingCode(kNoCode, 150000);
  st.tick(150000 + Stone::SLEEP_MS);
  CHECK(!st.awake());
}

static void midnight() {
  Stone st;
  st.begin(Practice(), 0);
  st.sync(make(40, Look::Plain, 3, 1439), 0);   // 23:59
  st.tick(59000);
  CHECK(st.practice().done == 3);
  st.tick(60000);
  CHECK(st.practice().done == 0 && st.practice().warmth == 40);

  Practice saved = st.practice();
  saved.done = 15;
  Stone again;
  again.begin(saved, 0);
  CHECK(again.practice().done == 0 && again.practice().warmth == 40);   // no clock after a restart
}

static void forgetting() {
  Stone st;
  st.begin(Practice(), 0);
  st.sync(make(330, Look::Boat, 15), 10);
  st.takeSave();
  st.press(true, 1000); st.tick(1000 + Stone::FORGET_MS - 1); st.press(false, 1000 + Stone::FORGET_MS - 1);
  CHECK(st.practice().warmth == 330 && !st.takeForget());   // let go in time
  st.press(true, 9000); st.tick(9000 + Stone::FORGET_MS); st.press(false, 14000);
  CHECK(st.practice().warmth == 0 && !st.practice().synced && st.practice().look == Look::Plain);
  CHECK(st.takeForget() && st.takeSave());
}

// Every face of every state draws, and stays inside its buffer.
static void drawing() {
  constexpr int N = Canvas::SIZE * Canvas::SIZE, GUARD = 512;
  std::vector<uint16_t> px(N + 2 * GUARD, 0xBEEF);
  Canvas c(px.data() + GUARD);
  const uint32_t warmths[] = {0, 36, 96, 180, 320, 9999};
  for (uint32_t w : warmths)
    for (int l = 0; l < kLooks; l++)
      for (int f = 0; f < 3; f++) {
        Stone st;
        st.begin(Practice(), 0);
        st.turn(f, 1);
        st.sync(make(w, static_cast<Look>(l), 15), 2);
        for (double t = 3; t < 30000; t += 1471) st.draw(c, t);
      }
  bool clean = true;
  for (int i = 0; i < GUARD; i++) clean = clean && px[i] == 0xBEEF && px[N + GUARD + i] == 0xBEEF;
  CHECK(clean);
}

int main() {
  stages(); messages(); behaviour(); pairing(); midnight(); forgetting(); drawing();
  printf("%d checks, %d failed\n", ran, failed);
  return failed != 0;
}
