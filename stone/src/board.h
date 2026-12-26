// Bench wiring. The same pins as the upstream breadboard and PCB v1.
#pragma once
#include <stdint.h>

constexpr int8_t PIN_LCD_MOSI = 11, PIN_LCD_SCLK = 12, PIN_LCD_CS = 10, PIN_LCD_DC = 9, PIN_LCD_RST = 14, PIN_LCD_BL = 13;
constexpr uint8_t PIN_CROWN_A = 15, PIN_CROWN_B = 16, PIN_CROWN_PUSH = 4;   // to GND, internal pull-ups
constexpr int CROWN_EDGES_PER_CLICK = 4;   // set negative if it turns the wrong way
