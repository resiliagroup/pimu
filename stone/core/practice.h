// The practice, as the stone knows it. Same numbers as src/lib/pimu-store.ts;
// tools/check_site.py fails when the two drift apart.
#pragma once
#include <stddef.h>
#include <stdint.h>

namespace pimu {

enum class Lang : uint8_t { TR, EN };
enum class Habit : uint8_t { Jar, Skip, Bill, Goal, COUNT };
enum class Look : uint8_t { Plain, Collar, Ring, Visor, Boat, COUNT };
enum class Stage : uint8_t { Spark, Pebble, Kit, Scout, Beacon, COUNT };

constexpr int kHabits = static_cast<int>(Habit::COUNT);
constexpr int kLooks = static_cast<int>(Look::COUNT);
constexpr int kStages = static_cast<int>(Stage::COUNT);

constexpr const char* kHabitId[kHabits] = {"jar", "skip", "bill", "goal"};
constexpr const char* kLookId[kLooks] = {"plain", "collar", "ring", "visor", "boat"};
constexpr uint32_t kLookCost[kLooks] = {0, 24, 70, 130, 210};
constexpr const char* kStageId[kStages] = {"spark", "pebble", "kit", "scout", "beacon"};
constexpr uint32_t kStageMin[kStages] = {0, 36, 96, 180, 320};
constexpr uint32_t kMaxWarmth = 9999;

struct Practice {
  uint32_t warmth = 0;
  Look look = Look::Plain;
  Lang lang = Lang::TR;
  uint8_t done = 0;      // bit per Habit, today only
  bool synced = false;   // has a practice ever reached this stone?
};

// One message from the practice: the whole state, never a change to it.
struct Sync {
  uint32_t warmth = 0;
  Look look = Look::Plain;
  Lang lang = Lang::TR;
  uint8_t done = 0;
  uint16_t minutes = 0;  // local minutes since midnight, so "today" can end
};

Stage stageFor(uint32_t warmth);
float stageProgress(uint32_t warmth);   // 0..1 towards the next stage, 1 at the last

// "v1;lang=tr;warmth=42;look=collar;done=jar,skip;min=615" (see PROTOCOL.md).
// All or nothing: a message with a bad or missing field leaves `out` untouched.
bool parseSync(const char* text, size_t length, Sync& out);

}  // namespace pimu
