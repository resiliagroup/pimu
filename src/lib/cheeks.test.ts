import assert from "node:assert/strict";
import { test } from "node:test";
import { Practice, RULES, myFromCheeks, myFromCrew } from "./cheeks.ts";

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const toItch = (game: Practice) => {
  for (let i = 0; i < 50_000 && game.phase === "filling"; i++) game.advance(1);
};

test("every practice round fills, itches and sneezes inside the limits", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const game = new Practice(seeded(seed));
    toItch(game);
    assert.equal(game.phase, "itching");
    const began = game.now;
    while (game.phase === "itching") {
      const left = game.view().secondsLeft;
      assert.ok(left <= RULES.window && game.end <= game.limit);
      game.play(seed % 2 ? "hold" : "tickle");
      game.advance(5);
      assert.ok(game.now - began <= RULES.maxItch + 5);
    }
    assert.equal(game.phase, "sneezed");
    assert.ok(game.wallet >= 0);
    assert.ok(game.result!.cheeks + game.result!.crew <= game.result!.pot);
  }
});

test("a move costs 15% more each time and cannot go past the limits", () => {
  const game = new Practice(seeded(7));
  toItch(game);
  assert.equal(game.can("hold"), false); // already at 10 minutes
  assert.equal(game.play("tickle"), true);
  assert.equal(Math.round(game.moveCost), 2300);
  assert.equal(game.myBurned, 2000);
  assert.equal(game.view().secondsLeft, RULES.window - RULES.step);
});

test("without crew nothing is held back for it", () => {
  const view = { ...new Practice(seeded(3)).view(), pot: 1, myShare: 0.5 };
  assert.equal(myFromCheeks(view), 0.5);
  assert.equal(myFromCrew(view), 0);
  assert.equal(myFromCheeks({ ...view, crewBurned: 100, myBurned: 25 }), 0.45);
  assert.equal(myFromCrew({ ...view, crewBurned: 100, myBurned: 25 }), 0.025);
});
