// Bluetooth: one paired phone or browser may write one message. See PROTOCOL.md.
#pragma once
#include <stdint.h>

#include "stone.h"

namespace radio {

void begin();
void listen(bool on);              // advertise only while the stone is awake
bool take(pimu::Sync& out);        // the newest message, once
bool takePairingCode(uint32_t& out);   // a changed code; pimu::kNoCode hides it
void forget();                     // drop the connection and every pairing

}  // namespace radio
