// The stone: a mirror of the practice with three faces. It logs nothing, asks
// for nothing and never wakes by itself.
#pragma once
#include "canvas.h"
#include "practice.h"

namespace pimu {

constexpr uint32_t kNoCode = 0xFFFFFFFF;

enum class Face : uint8_t { Pimu, Today, Warmth, COUNT };

class Stone {
public:
  static constexpr double DOZE_MS = 20000;     // eyes close, light drops
  static constexpr double SLEEP_MS = 32000;    // screen off
  static constexpr double HOLD_MS = 700;       // a press becomes a hold
  static constexpr double FORGET_MS = 4000;    // a hold this long clears the stone

  void begin(const Practice& saved, double now);

  // The crown. Any touch on a sleeping stone only wakes it.
  void turn(int steps, double now);
  void press(bool down, double now);

  // The practice. Shown at once when awake, silently when asleep.
  void sync(const Sync& s, double now);

  void showPairingCode(uint32_t code, double now);   // kNoCode hides it

  void tick(double now);
  void draw(Canvas& c, double now) const;

  uint8_t light(double now) const;   // backlight 0..255
  bool awake() const { return !asleep; }
  Face face() const { return shown; }
  const Practice& practice() const { return data; }

  // Edges for the hardware layer; each reads true once.
  bool takeSave();
  bool takeForget();

private:
  Practice data;
  Face shown = Face::Pimu;
  double bootAt = 0, touchedAt = 0, faceAt = -1e9, greetAt = -1e9, hopAt = -1e9;
  double lookAt = -1e9, stageAt = -1e9, pressAt = -1, midnightAt = -1, forgotAt = -1e9;
  Look lookBefore = Look::Plain;
  Stage stageBefore = Stage::Spark;
  uint32_t code = kNoCode;
  bool asleep = false, swallow = false, saveDue = false, forgetDue = false;

  bool wake(double now);   // true when it was asleep
  void drawPimu(Canvas& c, double now, float cx, float base, float size) const;
  void drawToday(Canvas& c) const;
  void drawWarmth(Canvas& c, double now) const;
};

}  // namespace pimu
