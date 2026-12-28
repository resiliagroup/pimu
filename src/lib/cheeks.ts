/**
 * The shared cheeks: the rules of contracts/src/PimuCheeks.sol, and a practice round that plays by them.
 * Times are seconds, ETH and PIMU are plain numbers here; the live screen reads the real ones from the chain.
 */

import type { Sneeze } from "./sneeze.ts";

/**
 * Launch day: fill in TOKEN and push. Check on the chain first that CHEEKS.token() is TOKEN and that Pons
 * pays the token's creator fees to CHEEKS.deployer() or to CHEEKS itself.
 */
const CHEEKS = "0x7e6B28650441586eFFBc96BE21Fc49F74f383a31";
const TOKEN = "0x27f0ff8A8907300BB148027b877E6ac2d922cDBb";
const CHEEKS_BLOCK = "148231299";

/** The deployed PimuCheeks contract. */
export const CHEEKS_ADDRESS: string = import.meta.env?.VITE_CHEEKS_ADDRESS ?? CHEEKS;
/** The PIMU token launched on Pons. */
export const TOKEN_ADDRESS: string = import.meta.env?.VITE_TOKEN_ADDRESS ?? TOKEN;
/** Both are needed. Until then the page says PIMU is on its way and offers a practice round. */
export const LIVE = CHEEKS_ADDRESS !== "" && TOKEN_ADDRESS !== "";
export const EXPLORER = "https://robinhoodchain.blockscout.com";
/** The block the contract was deployed in. The list of sneezes is read from here on. */
export const FROM_BLOCK: string = import.meta.env?.VITE_CHEEKS_FROM ?? CHEEKS_BLOCK;
export const RPC_URL: string =
  import.meta.env?.VITE_RPC_URL ?? "https://rpc.mainnet.chain.robinhood.com";

export const RULES = {
  window: 10 * 60,
  step: 2 * 60,
  lastCall: 60,
  maxItch: 3600,
  minBreath: 30 * 60,
  firstCapacity: 0.05,
  firstCost: 2_000,
  costGrowth: 1.15,
  crewShare: 0.1,
};

export type Phase = "filling" | "itching" | "sneezed";
export type Move = "hold" | "tickle";

/** Everything the screen draws, whether it comes from practice or from the chain. */
export type CheeksView = {
  phase: Phase;
  pot: number;
  capacity: number;
  secondsLeft: number;
  canHold: boolean;
  canTickle: boolean;
  moveCost: number;
  crewBurned: number;
  myBurned: number;
  myTucked: number;
  /** Part of the holders' 90% that would be mine right now, 0 to 1. */
  myShare: number;
  wallet: number;
};

export const crewCut = (view: Pick<CheeksView, "pot" | "crewBurned">) =>
  view.crewBurned ? view.pot * RULES.crewShare : 0;
export const myFromCheeks = (view: CheeksView) => (view.pot - crewCut(view)) * view.myShare;
export const myFromCrew = (view: CheeksView) =>
  view.crewBurned ? (crewCut(view) * view.myBurned) / view.crewBurned : 0;

export type PracticeEvent = { id: number; text: string };

/** A round against an invented crowd. `random` is passed in so tests can repeat a round. */
export class Practice {
  phase: Phase = "filling";
  now = 0;
  pot = RULES.firstCapacity * 0.55;
  end = 0;
  limit = 0;
  moveCost = RULES.firstCost;
  crewBurned = 0;
  myBurned = 0;
  wallet = 150_000;
  events: PracticeEvent[] = [];
  /** What the round paid, once it is over. */
  result: { pot: number; cheeks: number; crew: number; burned: number } | null = null;
  sneezed: Sneeze | null = null;
  held = 0;
  tickled = 0;
  readonly myTucked = 3_000_000;
  readonly myShare = 0.05;
  private nextTrade = 40;
  private nextCrowd = 0;
  private count = 0;

  private random: () => number;
  private number: number;

  constructor(random: () => number = Math.random, number = 1) {
    this.random = random;
    this.number = number;
  }

  private say(text: string) {
    this.events = [{ id: ++this.count, text }, ...this.events].slice(0, 5);
  }

  /** Moves the round on by `seconds` of its own time. */
  advance(seconds: number) {
    const until = this.now + seconds;
    while (this.now < until && this.phase !== "sneezed") {
      this.now = Math.min(until, this.now + 1);
      if (this.now >= this.nextTrade) this.trade();
      if (this.phase === "filling" && this.pot >= RULES.firstCapacity) this.itch();
      else if (this.phase === "itching") {
        if (this.now >= this.end) this.sneeze();
        else if (this.now >= this.nextCrowd) this.crowd();
      }
    }
  }

  private trade() {
    const size = 0.02 + this.random() ** 2 * 0.6;
    const fee = size * 0.027 * 0.7;
    this.pot += fee;
    this.nextTrade = this.now + 20 + this.random() * (this.phase === "filling" ? 160 : 170);
    this.say(`A ${size.toFixed(2)} ETH trade dropped ${fee.toFixed(4)} ETH in`);
  }

  private itch() {
    this.phase = "itching";
    this.end = this.now + RULES.window;
    this.limit = this.now + RULES.maxItch;
    this.nextCrowd = this.now + 20;
    this.say("Mouth full. The nose itches");
  }

  private crowd() {
    // They stop when a move stops being worth its share of the crew's tenth.
    const worth = this.crewBurned + this.moveCost < 60_000 + this.random() * 60_000;
    if (worth) {
      const first: Move = this.random() < 0.5 ? "hold" : "tickle";
      if (!this.shift(first)) this.shift(first === "hold" ? "tickle" : "hold");
    }
    this.nextCrowd = this.now + 10 + this.random() * 60;
  }

  private target(move: Move) {
    return move === "hold"
      ? Math.min(this.end + RULES.step, this.now + RULES.window, this.limit)
      : Math.max(this.end - RULES.step, this.now + RULES.lastCall);
  }

  can(move: Move) {
    if (this.phase !== "itching") return false;
    return move === "hold" ? this.target(move) > this.end : this.target(move) < this.end;
  }

  private shift(move: Move, mine = false) {
    if (!this.can(move)) return false;
    this.end = this.target(move);
    if (move === "hold") this.held++;
    else this.tickled++;
    this.crewBurned += this.moveCost;
    const who = mine ? "You" : "Someone";
    this.say(
      `${who} burned ${Math.round(this.moveCost).toLocaleString("en-US")} PIMU to ${move === "hold" ? "hold it in" : "tickle"}`,
    );
    this.moveCost *= RULES.costGrowth;
    return true;
  }

  play(move: Move) {
    const cost = this.moveCost;
    if (cost > this.wallet || !this.shift(move, true)) return false;
    this.wallet -= cost;
    this.myBurned += cost;
    return true;
  }

  private sneeze() {
    const view = this.view();
    this.result = {
      pot: this.pot,
      cheeks: myFromCheeks(view),
      crew: myFromCrew(view),
      burned: this.myBurned,
    };
    this.sneezed = {
      number: this.number,
      pot: this.pot,
      held: this.held,
      tickled: this.tickled,
      mine: true,
    };
    this.phase = "sneezed";
    this.say(`ACHOO! ${this.pot.toFixed(3)} ETH flew out`);
  }

  view(): CheeksView {
    return {
      phase: this.phase,
      pot: this.phase === "sneezed" ? 0 : this.pot,
      capacity: RULES.firstCapacity,
      secondsLeft: Math.max(0, this.end - this.now),
      canHold: this.can("hold") && this.moveCost <= this.wallet,
      canTickle: this.can("tickle") && this.moveCost <= this.wallet,
      moveCost: this.moveCost,
      crewBurned: this.crewBurned,
      myBurned: this.myBurned,
      myTucked: this.myTucked,
      myShare: this.myShare,
      wallet: this.wallet,
    };
  }
}
