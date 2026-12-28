import {
  createPublicClient,
  createWalletClient,
  custom,
  defineChain,
  formatEther,
  http,
  parseAbi,
  parseEther,
  type Address,
  type EIP1193Provider,
} from "viem";
import { CHEEKS_ADDRESS, FROM_BLOCK, RPC_URL, RULES, type CheeksView } from "@/lib/cheeks";
import { flowFrom, sneezesFrom, type Flow, type Log, type Sneeze } from "@/lib/sneeze";

export const chain = defineChain({
  id: 4663,
  name: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
  blockExplorers: { default: { name: "Blockscout", url: "https://robinhoodchain.blockscout.com" } },
});

const cheeksAbi = parseAbi([
  "function token() view returns (address)",
  "function pot() view returns (uint256)",
  "function capacity() view returns (uint256)",
  "function tucked() view returns (uint256)",
  "function waiting() view returns (uint256)",
  "function marketingBps() view returns (uint256)",
  "function itchEnd() view returns (uint256)",
  "function itchLimit() view returns (uint256)",
  "function moveCost() view returns (uint256)",
  "function breath() view returns (uint256)",
  "function lastSneeze() view returns (uint256)",
  "function crews(uint256) view returns (uint256 burned, uint256 reward)",
  "function tuckedBy(address) view returns (uint256)",
  "function owedTo(address) view returns (uint256)",
  "function shareOf(address) view returns (uint256)",
  "function crewBurnedBy(address) view returns (uint256)",
  "function tuck(uint256)",
  "function untuck(uint256)",
  "function collect(address) returns (uint256)",
  "function holdItIn(uint256) returns (bool)",
  "function tickle(uint256) returns (bool)",
  "function poke()",
  "error MouthFull()",
  "error TooExpensive()",
  "error CannotMoveFurther()",
  "error TooMuch()",
  "error TransferFailed()",
]);
const tokenAbi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address, address) view returns (uint256)",
  "function approve(address, uint256) returns (bool)",
]);

const cheeks = { address: CHEEKS_ADDRESS as Address, abi: cheeksAbi } as const;
const reader = createPublicClient({
  chain,
  transport: http(RPC_URL, { batch: true }),
  pollingInterval: 1000,
});

const RULE = {
  window: BigInt(RULES.window),
  step: BigInt(RULES.step),
  lastCall: BigInt(RULES.lastCall),
  minBreath: BigInt(RULES.minBreath),
};

export type LiveView = CheeksView & {
  owed: number;
  breath: number;
  /** PIMU tucked in by all holders together. */
  everyone: number;
  /** Someone has to call the contract for what is due to happen. */
  due: "sneeze" | "fees" | null;
};

export async function readCheeks(me?: Address): Promise<LiveView> {
  const read = <
    const N extends
      | "token"
      | "pot"
      | "capacity"
      | "waiting"
      | "marketingBps"
      | "itchEnd"
      | "itchLimit"
      | "moveCost"
      | "breath"
      | "lastSneeze"
      | "tucked",
  >(
    functionName: N,
  ) => reader.readContract({ ...cheeks, functionName });
  const [
    block,
    token,
    pot,
    capacity,
    waiting,
    marketingBps,
    itchEnd,
    itchLimit,
    moveCost,
    breath,
    lastSneeze,
    everyone,
  ] = await Promise.all([
    reader.getBlock(),
    read("token"),
    read("pot"),
    read("capacity"),
    read("waiting"),
    read("marketingBps"),
    read("itchEnd"),
    read("itchLimit"),
    read("moveCost"),
    read("breath"),
    read("lastSneeze"),
    read("tucked"),
  ]);
  const mine = (functionName: "tuckedBy" | "owedTo" | "shareOf" | "crewBurnedBy") =>
    me ? reader.readContract({ ...cheeks, functionName, args: [me] }) : 0n;
  const [crew, tucked, owed, share, burned, wallet] = await Promise.all([
    reader.readContract({ ...cheeks, functionName: "crews", args: [breath] }),
    mine("tuckedBy"),
    mine("owedTo"),
    mine("shareOf"),
    mine("crewBurnedBy"),
    me && BigInt(token) !== 0n
      ? reader.readContract({
          address: token,
          abi: tokenAbi,
          functionName: "balanceOf",
          args: [me],
        })
      : 0n,
  ]);
  const now = block.timestamp;
  const itching = itchEnd !== 0n;
  const hold = [itchEnd + RULE.step, now + RULE.window, itchLimit].reduce((a, b) =>
    a < b ? a : b,
  );
  const tickle =
    itchEnd - RULE.step > now + RULE.lastCall ? itchEnd - RULE.step : now + RULE.lastCall;
  const over = itching && now >= itchEnd;
  const full = pot + waiting - (waiting * marketingBps) / 10_000n;
  return {
    phase: itching ? "itching" : "filling",
    pot: Number(formatEther(full)),
    capacity: Number(formatEther(capacity)),
    secondsLeft: itching && !over ? Number(itchEnd - now) : 0,
    canHold: itching && !over && hold > itchEnd && wallet >= moveCost,
    canTickle: itching && !over && tickle < itchEnd && wallet >= moveCost,
    moveCost: Number(formatEther(moveCost)),
    crewBurned: Number(formatEther(crew[0])),
    myBurned: Number(formatEther(burned)),
    myTucked: Number(formatEther(tucked)),
    myShare: Number(formatEther(share)),
    wallet: Number(formatEther(wallet)),
    owed: Number(formatEther(owed)),
    breath: Number(breath),
    everyone: Number(formatEther(everyone)),
    due: over
      ? "sneeze"
      : !itching && full >= capacity && now >= lastSneeze + RULE.minBreath
        ? "fees"
        : null,
  };
}

/** Puts the wallet on Robinhood Chain, and adds the chain first if the wallet does not know it. */
async function onChain(provider: EIP1193Provider) {
  const wallet = createWalletClient({ chain, transport: custom(provider) });
  if ((await wallet.getChainId()) === chain.id) return;
  try {
    await wallet.switchChain({ id: chain.id });
  } catch (error) {
    if (refused(error)) throw error;
    await wallet.addChain({ chain });
    if ((await wallet.getChainId()) !== chain.id) await wallet.switchChain({ id: chain.id });
  }
}

/** Whether the person said no in the wallet (code 4001), here or in an error underneath. */
function refused(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const { code, cause } = error as { code?: number; cause?: unknown };
  return code === 4001 || refused(cause);
}

export async function connect(provider: EIP1193Provider): Promise<Address> {
  const wallet = createWalletClient({ chain, transport: custom(provider) });
  const [me] = await wallet.requestAddresses();
  await onChain(provider);
  return me;
}

export type Action =
  { do: "hold" | "tickle" | "collect" | "poke" } | { do: "tuck" | "untuck"; amount: string };

/** Sends one action and waits until it is on the chain. Asks for the exact allowance first when one is needed. */
export async function act(provider: EIP1193Provider, me: Address, action: Action) {
  await onChain(provider);
  const wallet = createWalletClient({ account: me, chain, transport: custom(provider) });
  const done = async (hash: `0x${string}`) => {
    const receipt = await reader.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error("The chain refused that. Nothing changed.");
  };
  const allow = async (amount: bigint) => {
    const token = await reader.readContract({ ...cheeks, functionName: "token" });
    const now = await reader.readContract({
      address: token,
      abi: tokenAbi,
      functionName: "allowance",
      args: [me, cheeks.address],
    });
    if (now >= amount) return;
    await done(
      await wallet.writeContract({
        address: token,
        abi: tokenAbi,
        functionName: "approve",
        args: [cheeks.address, amount],
      }),
    );
  };
  const base = { ...cheeks, account: me };
  if (action.do === "tuck" || action.do === "untuck") {
    const amount = parseEther(action.amount);
    if (action.do === "tuck") await allow(amount);
    await reader.simulateContract({ ...base, functionName: action.do, args: [amount] });
    return done(await wallet.writeContract({ ...cheeks, functionName: action.do, args: [amount] }));
  }
  if (action.do === "hold" || action.do === "tickle") {
    const functionName = action.do === "hold" ? "holdItIn" : "tickle";
    const cost = await reader.readContract({ ...cheeks, functionName: "moveCost" });
    // Two other moves may land first; anything dearer than that is refused.
    const most = (cost * 133n) / 100n;
    await allow(most);
    await reader.simulateContract({ ...base, functionName, args: [most] });
    return done(await wallet.writeContract({ ...cheeks, functionName, args: [most] }));
  }
  if (action.do === "collect")
    return done(await wallet.writeContract({ ...cheeks, functionName: "collect", args: [me] }));
  return done(await wallet.writeContract({ ...cheeks, functionName: "poke" }));
}

const PLAIN: [string, string][] = [
  ["MouthFull", "Mouth full. No more PIMU goes in until after the sneeze."],
  ["TooExpensive", "Others moved first and the price went up. Try again."],
  ["CannotMoveFurther", "The clock cannot move further that way."],
  ["TooMuch", "That is more than you have tucked in."],
  ["rejected", "You cancelled it in your wallet."],
  ["denied", "You cancelled it in your wallet."],
];

export function plainError(error: unknown) {
  if (refused(error)) return "You cancelled it in your wallet.";
  const text = error instanceof Error ? error.message : String(error);
  if (text.includes("already pending")) return "Your wallet is already asking. Open it and answer.";
  return PLAIN.find(([key]) => text.includes(key))?.[1] ?? text.split("\n")[0];
}

const events = parseAbi([
  "event Tucked(address indexed who, uint256 amount)",
  "event Untucked(address indexed who, uint256 amount)",
  "event Held(address indexed who, uint256 burned, uint256 endsAt)",
  "event Tickled(address indexed who, uint256 burned, uint256 endsAt)",
  "event Achoo(uint256 indexed breath, uint256 pot, uint256 nextCapacity)",
  "event Itch(uint256 indexed breath, uint256 pot, uint256 endsAt)",
  "event Swallowed(uint256 toPot, uint256 toMarketing)",
  "event Collected(address indexed who, address to, uint256 amount)",
]);

const seen: Log[] = [];
let nextBlock = BigInt(FROM_BLOCK);
let reading: Promise<void> | null = null;

/** Reads new events only. Nodes limit how much one question may cover, so a refused range is halved. */
async function readNew() {
  // A few blocks behind, because the node that answers next may not have seen the newest ones yet.
  const last = (await reader.getBlockNumber({ cacheTime: 0 })) - 5n;
  let span = last - nextBlock + 1n;
  let asked = 0;
  while (nextBlock <= last) {
    if (++asked > 80) throw new Error("Too much history for this node.");
    const to = nextBlock + span - 1n > last ? last : nextBlock + span - 1n;
    let logs;
    try {
      logs = await reader.getLogs({
        address: cheeks.address,
        events,
        fromBlock: nextBlock,
        toBlock: to,
        strict: true,
      });
    } catch (error) {
      if (span <= 1000n) throw error;
      span /= 2n;
      continue;
    }
    for (const log of logs) {
      const args = log.args as {
        who?: string;
        amount?: bigint;
        burned?: bigint;
        pot?: bigint;
        toPot?: bigint;
      };
      seen.push({
        name: log.eventName,
        who: args.who,
        amount: args.amount ?? args.burned ?? args.pot ?? args.toPot ?? 0n,
        tx: log.transactionHash,
        block: log.blockNumber,
        index: log.logIndex,
      });
    }
    nextBlock = to + 1n;
  }
}

/** One line in the list of what just happened. */
export type Moment = Pick<Log, "name" | "who" | "tx"> & {
  id: string;
  amount: number;
  /** Seconds since 1970, when the block could be read. */
  at?: number;
};
export type History = { sneezes: Sneeze[]; flow: Flow; latest: Moment[] };

const times = new Map<bigint, number>();
const SHOWN = 24;

/** Everything that has happened in the contract: the sneezes, the sums, and the newest moves with their time. */
export async function readHistory(me?: Address): Promise<History> {
  reading ??= readNew().finally(() => {
    reading = null;
  });
  await reading;
  const newest = seen.slice(-SHOWN).reverse();
  const unknown = [...new Set(newest.map(({ block }) => block!))].filter((n) => !times.has(n));
  await Promise.all(
    unknown.map((blockNumber) =>
      reader.getBlock({ blockNumber }).then(
        ({ timestamp }) => times.set(blockNumber, Number(timestamp)),
        () => {},
      ),
    ),
  );
  return {
    sneezes: sneezesFrom(seen, me),
    flow: flowFrom(seen),
    latest: newest.map(({ name, who, tx, amount, block, index }) => ({
      id: `${tx}-${index}`,
      name,
      who,
      tx,
      amount: Number(formatEther(amount)),
      at: times.get(block!),
    })),
  };
}
