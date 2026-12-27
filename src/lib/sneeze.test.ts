import assert from "node:assert/strict";
import { test } from "node:test";
import { outlineOf, sideOf, sizeOf, sneezesFrom, stripesOf, type Log } from "./sneeze.ts";

test("a pebble is decided by the sneeze alone", () => {
  assert.deepEqual(outlineOf(7), outlineOf(7));
  assert.notDeepEqual(outlineOf(7), outlineOf(8));
  for (let i = 1; i < 2000; i++)
    for (const [x, y] of outlineOf(i)) assert.ok(Math.hypot(x, y) > 35 && Math.hypot(x, y) < 66);
  assert.equal(sideOf({ held: 2, tickled: 1 }), "held");
  assert.equal(sideOf({ held: 0, tickled: 0 }), "even");
  assert.deepEqual(
    [0, 1, 4, 10, 25].map((held) => stripesOf({ held, tickled: 0 })),
    [0, 1, 2, 3, 4],
  );
  assert.deepEqual(
    [0.25, 0.5, 2, 10].map((pot) => sizeOf({ pot })),
    [0, 1, 2, 3],
  );
});

test("sneezes are rebuilt from events, and count only for those tucked in at that moment", () => {
  const log = (name: Log["name"], amount: bigint, who?: string): Log => ({
    name,
    amount,
    who,
    tx: "0x1",
  });
  const E = 10n ** 18n;
  const logs = [
    log("Tucked", 5n, "0xAb"),
    log("Held", 1n, "0xcd"),
    log("Tickled", 1n, "0xcd"),
    log("Tickled", 1n, "0xcd"),
    log("Achoo", E),
    log("Untucked", 5n, "0xaB"),
    log("Tucked", 9n, "0xcd"),
    log("Achoo", 2n * E),
  ];
  const [one, two] = sneezesFrom(logs, "0xAB");
  assert.deepEqual([one.number, one.pot, one.held, one.tickled, one.mine], [1, 1, 1, 2, true]);
  assert.deepEqual([two.number, two.pot, two.held, two.tickled, two.mine], [2, 2, 0, 0, false]);
  assert.equal(sneezesFrom(logs)[0].mine, false);
});
