#include "practice.h"

#include <string.h>

namespace pimu {

Stage stageFor(uint32_t warmth) {
  int s = 0;
  for (int i = 0; i < kStages; i++)
    if (warmth >= kStageMin[i]) s = i;
  return static_cast<Stage>(s);
}

float stageProgress(uint32_t warmth) {
  const int s = static_cast<int>(stageFor(warmth));
  if (s == kStages - 1) return 1.0f;
  return static_cast<float>(warmth - kStageMin[s]) / static_cast<float>(kStageMin[s + 1] - kStageMin[s]);
}

namespace {

struct Slice {
  const char* p;
  size_t n;
  bool is(const char* s) const { return strlen(s) == n && memcmp(p, s, n) == 0; }
};

// Cuts the text before `sep` off the front of `rest`.
Slice cut(Slice& rest, char sep) {
  size_t i = 0;
  while (i < rest.n && rest.p[i] != sep) i++;
  const Slice head{rest.p, i};
  const size_t used = i < rest.n ? i + 1 : i;
  rest = {rest.p + used, rest.n - used};
  return head;
}

bool number(Slice s, uint32_t max, uint32_t& out) {
  if (s.n == 0 || s.n > 5) return false;
  uint32_t v = 0;
  for (size_t i = 0; i < s.n; i++) {
    if (s.p[i] < '0' || s.p[i] > '9') return false;
    v = v * 10 + static_cast<uint32_t>(s.p[i] - '0');
  }
  if (v > max) return false;
  out = v;
  return true;
}

int indexOf(Slice s, const char* const* ids, int count) {
  for (int i = 0; i < count; i++)
    if (s.is(ids[i])) return i;
  return -1;
}

}  // namespace

bool parseSync(const char* text, size_t length, Sync& out) {
  if (length > 160) return false;
  Slice rest{text, length};
  if (!cut(rest, ';').is("v1")) return false;

  Sync s;
  enum { LANG = 1, WARMTH = 2, LOOK = 4, DONE = 8, MINUTES = 16, ALL = 31 };
  int seen = 0;
  while (rest.n > 0) {
    Slice value = cut(rest, ';');
    const Slice key = cut(value, '=');
    int field = 0;
    if (key.is("lang")) {
      field = LANG;
      if (value.is("tr")) s.lang = Lang::TR;
      else if (value.is("en")) s.lang = Lang::EN;
      else return false;
    } else if (key.is("warmth")) {
      field = WARMTH;
      if (!number(value, kMaxWarmth, s.warmth)) return false;
    } else if (key.is("look")) {
      field = LOOK;
      const int i = indexOf(value, kLookId, kLooks);
      if (i < 0) return false;
      s.look = static_cast<Look>(i);
    } else if (key.is("done")) {
      field = DONE;
      while (value.n > 0) {
        const int i = indexOf(cut(value, ','), kHabitId, kHabits);
        if (i < 0) return false;
        s.done |= static_cast<uint8_t>(1 << i);
      }
    } else if (key.is("min")) {
      field = MINUTES;
      uint32_t m = 0;
      if (!number(value, 1439, m)) return false;
      s.minutes = static_cast<uint16_t>(m);
    }
    if (field & seen) return false;   // the same field twice
    seen |= field;                    // unknown keys are for later versions
  }
  if (seen != ALL) return false;
  if (s.warmth < kLookCost[static_cast<int>(s.look)]) return false;   // not unlocked
  out = s;
  return true;
}

}  // namespace pimu
