import assert from "node:assert/strict";
import { test } from "node:test";
import { BIG, SMALL, averageBack, chanceOfAtLeast, drawPack, prizeOf, roll } from "./packs.ts";

test("the odds are those of the contract", () => {
  for (const rungs of [SMALL, BIG])
    assert.equal(
      rungs.reduce((sum, rung) => sum + rung.chance, 0),
      1_000_000,
    );
  assert.ok(Math.abs(averageBack() - 0.896) < 1e-9);
  assert.equal(chanceOfAtLeast(1).toFixed(4), "0.2598");
  assert.equal(chanceOfAtLeast(2).toFixed(4), "0.0200");
  assert.equal(chanceOfAtLeast(0).toFixed(6), "1.000000");
});

test("edges of a roll land where the contract puts them", () => {
  assert.deepEqual(
    drawPack(() => 0),
    [0.25, 0.25, 0.25, 0.25, 1.5],
  );
  assert.deepEqual(
    drawPack(() => 999_999),
    [1.5, 1.5, 1.5, 1.5, 50],
  );
  assert.deepEqual(
    drawPack(() => 360_000),
    [0.5, 0.5, 0.5, 0.5, 1.5],
  );
  assert.equal(prizeOf(100_000, [1.5, 1.5, 1.5, 1.5, 50]), 1_120_000);
});

test("many packs come close to the average", () => {
  let back = 0;
  for (let i = 0; i < 200_000; i++) back += prizeOf(1, drawPack(roll));
  assert.ok(Math.abs(back / 200_000 - 0.896) < 0.02);
});
