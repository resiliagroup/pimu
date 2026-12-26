# Notice

The stone's firmware was redesigned for Pimuko, starting from the open-source
firmware at https://github.com/Magicred-1/finagotchi_firmware (commit
`3bbedb9`, MIT, Copyright (c) 2026 Finagotchi Inc.).

**Taken from it and reworked**

- The smooth scanline polygon fill (`core/canvas.cpp`, from `src/pet.cpp`).
- The idle drift, the blink timing curve and the poke squash (`core/stone.cpp`, from `src/pet.cpp`).
- The bench pin map (`src/board.h`, from `src/board.h` and `WIRING.md`).

**Written new:** the rules, the message format, Pimu's shape, stages and looks,
all screens and words, Bluetooth, the hardware layer, the tests and the browser
simulator.

**Not carried over:** the portfolio, recurring buys, prices, wallet, token logos,
games, nearby pets, cloud sync, Wi-Fi, over-the-air updates, the buzzer, and
Finagotchi's name, logo, characters and server addresses.

Fonts: Fraunces and Outfit, SIL Open Font License 1.1, stored as bitmaps in
`core/fonts.cpp`. Display driver: Arduino_GFX (BSD), fetched at build time.

Pimuko is not affiliated with or endorsed by Finagotchi Inc.
