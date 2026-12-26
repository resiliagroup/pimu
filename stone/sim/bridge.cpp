// The stone's own code, compiled for the browser. Only this file is extra.
#include <string.h>

#include "stone.h"

#define EXPORT(name) extern "C" __attribute__((export_name(#name)))

static pimu::Stone stone;
static uint16_t pixels[pimu::Canvas::SIZE * pimu::Canvas::SIZE];
static uint8_t rgba[pimu::Canvas::SIZE * pimu::Canvas::SIZE * 4];
static char message[256];

EXPORT(begin) void begin(double now) { stone = pimu::Stone(); stone.begin(pimu::Practice(), now); }
EXPORT(message_at) char* message_at() { return message; }
EXPORT(send) int send(int length, double now) {
  pimu::Sync s;
  if (length < 0 || length > static_cast<int>(sizeof(message)) || !pimu::parseSync(message, static_cast<size_t>(length), s)) return 0;
  stone.sync(s, now);
  return 1;
}
EXPORT(turn) void turn(int steps, double now) { stone.turn(steps, now); }
EXPORT(press) void press(int down, double now) { stone.press(down != 0, now); }
EXPORT(take_forget) int take_forget() { return stone.takeForget(); }
EXPORT(frame) uint8_t* frame(double now) {
  stone.tick(now);
  if (stone.awake()) {
    pimu::Canvas canvas(pixels);
    stone.draw(canvas, now);
  }
  const uint32_t light = stone.light(now);
  for (size_t i = 0; i < sizeof(pixels) / 2; i++) {
    const uint16_t p = pixels[i];
    rgba[i * 4] = static_cast<uint8_t>((p >> 11) * 255 / 31 * light / 220);
    rgba[i * 4 + 1] = static_cast<uint8_t>((p >> 5 & 63) * 255 / 63 * light / 220);
    rgba[i * 4 + 2] = static_cast<uint8_t>((p & 31) * 255 / 31 * light / 220);
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}
