# The Pimuko stone

Firmware for a round-faced stone that mirrors the practice on the website. It
shows Pimu in the look you picked, what you logged today, and your warmth. It
logs nothing itself.

**Status:** it builds for the ESP32-S3 and its logic is tested on a computer.
It has not run on a real board yet.

## Try it without hardware

Open `/stone-sim.html` on the site. The page runs this same code in the browser.

## What it does

| You do | It does |
|---|---|
| Turn the crown | Pimu → Today → Warmth |
| Push on Pimu | Greets you |
| Push elsewhere | Goes back to Pimu |
| Hold for 4 seconds | Forgets the practice and every paired phone |
| Leave it alone | Closes its eyes at 20 s, goes dark at 32 s |

The rules behind it come from the site's [stone page](../src/routes/stone.tsx):

- **No nagging.** There is no speaker or motor code. A message that arrives while it sleeps does not light the screen.
- **No blame.** Today lists what you did. It never lists what you did not.
- **No market.** There are no prices, tickers or wallets, and the message format has no field for them.
- **A borrowed look.** It refuses a look your warmth has not unlocked.

## Build a bench stone

Parts: an ESP32-S3 DevKitC-1, a round 1.28" GC9A01 240×240 screen, and a
rotary encoder with a push switch. Power the screen from 3.3 V.

| Part | Pin | GPIO |
|---|---|---|
| Screen | DIN / CLK / CS | 11 / 12 / 10 |
| Screen | DC / RST / BL | 9 / 14 / 13 |
| Encoder | A / B / push, other side to GND | 15 / 16 / 4 |

```sh
pip install platformio
pio run -t upload
```

If the crown turns the wrong way, make `CROWN_EDGES_PER_CLICK` negative in `src/board.h`.

## Work on it

```sh
g++ -std=c++17 -Wall -Wextra -Werror -Icore test/core_test.cpp core/*.cpp -o /tmp/t && /tmp/t
python3 tools/check_site.py    # same numbers and words as the website?
python3 tools/build_sim.py     # rebuilds ../public/stone-sim.html
```

`core/` holds every rule and every pixel and knows nothing about hardware.
`src/` connects it to the screen, crown, memory and Bluetooth.
After changing words, run `tools/make_fonts.py` so new letters get a glyph.

## Not here yet

- A "send to the stone" button on the website. The format is in [PROTOCOL.md](./PROTOCOL.md).
- Battery reading, charging and deep sleep. The dark stone still draws bench power.
- Firmware updates without a cable.

Licence: MIT. Origins are in [NOTICE.md](./NOTICE.md).
