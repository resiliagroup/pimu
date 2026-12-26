// The Pimuko stone on an ESP32-S3. Everything it decides and draws is in
// core/; this file only connects that to a screen, a crown and a memory.
#include <Arduino.h>
#include <Arduino_GFX_Library.h>
#include <Preferences.h>
#include <esp_timer.h>

#include "board.h"
#include "radio.h"
#include "stone.h"

namespace {

constexpr double FRAME_MS = 40;
constexpr uint32_t DEBOUNCE_MS = 25;

Arduino_ESP32SPI bus(PIN_LCD_DC, PIN_LCD_CS, PIN_LCD_SCLK, PIN_LCD_MOSI, GFX_NOT_DEFINED);
Arduino_GC9A01 screen(&bus, PIN_LCD_RST, 0, true);
Preferences memory;
pimu::Stone stone;
uint16_t* pixels = nullptr;

volatile int edges = 0;
volatile uint8_t crownState = 0;

double nowMs() { return esp_timer_get_time() / 1000.0; }

// Quadrature table: valid steps count, bounces cancel out.
void IRAM_ATTR onCrown() {
  static const DRAM_ATTR int8_t step[16] = {0, -1, 1, 0, 1, 0, 0, -1, -1, 0, 0, 1, 0, 1, -1, 0};
  const uint8_t next = digitalRead(PIN_CROWN_A) << 1 | digitalRead(PIN_CROWN_B);
  edges = edges + step[crownState << 2 | next];
  crownState = next;
}

pimu::Practice recall() {
  pimu::Practice p;
  memory.begin("pimuko", true);
  p.warmth = min<uint32_t>(memory.getUInt("warmth", 0), pimu::kMaxWarmth);
  const uint8_t look = memory.getUChar("look", 0), lang = memory.getUChar("lang", 0);
  if (look < pimu::kLooks && p.warmth >= pimu::kLookCost[look]) p.look = static_cast<pimu::Look>(look);
  p.lang = lang == 1 ? pimu::Lang::EN : pimu::Lang::TR;
  p.synced = memory.getBool("synced", false);
  memory.end();
  return p;
}

void remember(const pimu::Practice& p) {
  memory.begin("pimuko", false);
  memory.putUInt("warmth", p.warmth);
  memory.putUChar("look", static_cast<uint8_t>(p.look));
  memory.putUChar("lang", static_cast<uint8_t>(p.lang));
  memory.putBool("synced", p.synced);
  memory.end();
}

void readCrown(double now) {
  static int counted = 0;
  const int clicks = (edges - counted) / CROWN_EDGES_PER_CLICK;
  if (clicks != 0) {
    counted += clicks * CROWN_EDGES_PER_CLICK;
    stone.turn(clicks, now);
  }

  static bool raw = false, down = false;
  static uint32_t changedAt = 0;
  const bool pressed = digitalRead(PIN_CROWN_PUSH) == LOW;
  if (pressed != raw) {
    raw = pressed;
    changedAt = millis();
  } else if (raw != down && millis() - changedAt > DEBOUNCE_MS) {
    down = raw;
    stone.press(down, now);
  }
}

}  // namespace

void setup() {
  Serial.begin(115200);
  ledcAttach(PIN_LCD_BL, 5000, 8);
  ledcWrite(PIN_LCD_BL, 0);
  pinMode(PIN_CROWN_A, INPUT_PULLUP);
  pinMode(PIN_CROWN_B, INPUT_PULLUP);
  pinMode(PIN_CROWN_PUSH, INPUT_PULLUP);
  crownState = digitalRead(PIN_CROWN_A) << 1 | digitalRead(PIN_CROWN_B);
  attachInterrupt(PIN_CROWN_A, onCrown, CHANGE);
  attachInterrupt(PIN_CROWN_B, onCrown, CHANGE);

  pixels = static_cast<uint16_t*>(malloc(pimu::Canvas::SIZE * pimu::Canvas::SIZE * 2));
  if (!pixels || !screen.begin(40000000)) {
    Serial.println("pimuko: no memory or no screen");
    while (true) delay(1000);
  }
  stone.begin(recall(), nowMs());
  radio::begin();
  Serial.printf("pimuko: ready, %u bytes free\n", static_cast<unsigned>(ESP.getFreeHeap()));
}

void loop() {
  static double nextFrame = 0;
  const double now = nowMs();
  readCrown(now);

  uint32_t code;
  if (radio::takePairingCode(code)) stone.showPairingCode(code, now);
  pimu::Sync message;
  if (radio::take(message)) stone.sync(message, now);

  stone.tick(now);
  if (stone.takeForget()) radio::forget();
  if (stone.takeSave()) remember(stone.practice());
  radio::listen(stone.awake());

  static uint8_t light = 0;
  const uint8_t want = stone.light(now);
  if (stone.awake() && now >= nextFrame) {
    nextFrame = now + FRAME_MS;
    pimu::Canvas canvas(pixels);
    stone.draw(canvas, now);
    screen.draw16bitRGBBitmap(0, 0, pixels, pimu::Canvas::SIZE, pimu::Canvas::SIZE);
  }
  if (want != light) ledcWrite(PIN_LCD_BL, light = want);
  delay(stone.awake() ? 1 : 20);
}
