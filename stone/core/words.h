// Words on the stone. Habit and stage names, "Today" and "warmth" are the
// site's own (src/lib/content.ts); tools/check_site.py compares them.
#pragma once
#include "practice.h"

namespace pimu {

struct Words {
  const char* habits[kHabits];
  const char* stages[kStages];
  const char* today;
  const char* warmth;
  const char* nothing[2];    // no action logged today: said without blame
  const char* unsynced[2];   // no practice has reached this stone yet
  const char* pair;
  const char* forget;
  const char* forgotten;
};

constexpr Words kWords[2] = {
    {{"Birazını ayırdım", "Bir alışverişi geçtim", "Ekstreye sonuna kadar baktım", "Amacı adlandırdım"},
     {"Kıvılcım", "Çakıl", "Yavru", "İzci", "İşaret"},
     "Bugün", "ısı",
     {"Henüz bir şey yok.", "Acele de yok."},
     {"Alıştırmandan", "haber bekliyorum."},
     "Eşleştirme kodu", "Unutuyorum", "Unuttum."},
    {{"Moved a little aside", "Skipped a purchase", "Read a bill through", "Named a goal"},
     {"Spark", "Pebble", "Kit", "Scout", "Beacon"},
     "Today", "warmth",
     {"Nothing yet.", "No hurry either."},
     {"Waiting to hear", "from your practice."},
     "Pairing code", "Forgetting", "Forgotten."},
};

}  // namespace pimu
