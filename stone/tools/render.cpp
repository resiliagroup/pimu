// Draws the stone's faces to PPM files, masked to the round panel.
// g++ -std=c++17 -O2 -Icore tools/render.cpp core/*.cpp -o /tmp/render && /tmp/render out/
#include <stdio.h>
#include <string.h>

#include <string>
#include <vector>

#include "stone.h"

using namespace pimu;

static void save(const std::string& path, const Stone& st, double t) {
  static std::vector<uint16_t> px(Canvas::SIZE * Canvas::SIZE);
  Canvas c(px.data());
  st.draw(c, t);
  FILE* f = fopen(path.c_str(), "wb");
  if (!f) return;
  fprintf(f, "P6 240 240 255\n");
  for (int i = 0; i < 240 * 240; i++) {
    const float x = i % 240 - 119.5f, y = i / 240 - 119.5f;
    const uint16_t p = x * x + y * y > 120 * 120 ? 0 : px[i];
    const uint8_t rgb[3] = {uint8_t((p >> 11) * 255 / 31), uint8_t((p >> 5 & 63) * 255 / 63), uint8_t((p & 31) * 255 / 31)};
    fwrite(rgb, 1, 3, f);
  }
  fclose(f);
}

int main(int argc, char** argv) {
  const std::string dir = argc > 1 ? argv[1] : ".";
  auto shot = [&](const char* name, const char* message, int turns, double t) {
    Stone st;
    st.begin(Practice(), 0);
    Sync s;
    if (*message && !parseSync(message, strlen(message), s)) { printf("bad message for %s\n", name); return; }
    if (*message) st.sync(s, 1);
    st.turn(turns, 2);
    save(dir + "/" + name + ".ppm", st, t);
  };
  shot("01-spark", "v1;lang=tr;warmth=12;look=plain;done=jar;min=600", 0, 5000);
  shot("02-pebble", "v1;lang=tr;warmth=40;look=plain;done=jar;min=600", 0, 5000);
  shot("03-kit-collar", "v1;lang=tr;warmth=100;look=collar;done=jar;min=600", 0, 5000);
  shot("04-scout-ring", "v1;lang=tr;warmth=200;look=ring;done=jar;min=600", 0, 5000);
  shot("05-scout-visor", "v1;lang=tr;warmth=200;look=visor;done=jar;min=600", 0, 5000);
  shot("06-beacon-boat", "v1;lang=tr;warmth=340;look=boat;done=jar;min=600", 0, 5000);
  shot("07-today", "v1;lang=tr;warmth=136;look=collar;done=jar,skip,bill,goal;min=600", 1, 5000);
  shot("08-today-empty", "v1;lang=tr;warmth=136;look=collar;done=;min=600", 1, 5000);
  shot("09-warmth", "v1;lang=tr;warmth=136;look=collar;done=jar;min=600", 2, 5000);
  shot("10-unsynced", "", 2, 5000);
  shot("11-dozing", "v1;lang=tr;warmth=136;look=collar;done=jar;min=600", 0, 25000);
  shot("12-boot", "v1;lang=tr;warmth=136;look=collar;done=jar;min=600", 0, 900);
  return 0;
}
