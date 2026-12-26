// A 240x240 RGB565 picture and the few shapes Pimu is made of. No Arduino, so
// the same drawing runs on the stone, in the tests and in the browser.
#pragma once
#include <stdint.h>

namespace pimu {

using Rgb = uint32_t;   // 0xRRGGBB

struct Glyph { uint16_t code; uint8_t w, h; int8_t x, y; uint8_t advance; uint32_t offset; };
struct Font { const Glyph* glyphs; uint16_t count; const uint8_t* bits; uint8_t size; };

extern const Font kFraunces52, kFraunces28, kOutfit16;

class Canvas {
public:
  static constexpr int SIZE = 240;

  explicit Canvas(uint16_t* pixels) : px(pixels) {}

  void ground(Rgb top, Rgb bottom);   // dithered, so 565 shows no bands
  void poly(const float* xs, const float* ys, int n, Rgb color, float alpha = 1.0f);
  void ellipse(float cx, float cy, float rx, float ry, Rgb color, float alpha = 1.0f);
  // Fades from `alpha` in the middle to nothing at the rim, dithered.
  void glow(float cx, float cy, float rx, float ry, Rgb color, float alpha);
  // Clockwise from the top; `turn` is the share of a full circle.
  void arc(float cx, float cy, float radius, float width, float from, float turn, Rgb color, float alpha = 1.0f);
  void text(const Font& font, const char* utf8, int cx, int baseline, Rgb color, float alpha = 1.0f);
  static int textWidth(const Font& font, const char* utf8);

private:
  uint16_t* px;
  void blend(int x, int y, Rgb color, uint32_t a);   // a: 0..256
};

}  // namespace pimu
