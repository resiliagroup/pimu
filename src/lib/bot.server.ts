import {
  createPublicClient,
  createWalletClient,
  formatEther,
  http,
  parseAbi,
  parseEther,
} from "viem";
import type { Address, Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { chain } from "@/lib/cheeks-chain";
import { CHEEKS_ADDRESS, LIVE, RPC_URL, RULES } from "@/lib/cheeks";

/** Where Pons keeps creator fees until the fee wallet claims them. */
const ESCROW: Address = "0xBb7CfC31ce0f041D8C63C6A21d8C1076e29EE95C";
/** Less than this waits for the next run. */
const WORTH_MOVING = parseEther("0.0002");
const WORTH_PAYING = parseEther("0.002");
const DAY = 24n * 3600n;
const DAY_POT = parseEther("0.005");

const escrowAbi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function claimTo(address to, uint256 amount)",
]);
const cheeksAbi = parseAbi([
  "function pot() view returns (uint256)",
  "function capacity() view returns (uint256)",
  "function waiting() view returns (uint256)",
  "function tucked() view returns (uint256)",
  "function itchEnd() view returns (uint256)",
  "function lastSneeze() view returns (uint256)",
  "function marketingOwed() view returns (uint256)",
  "function poke()",
  "function payMarketing()",
]);

/**
 * One round of the bot: everything Pons owes the bot's wallet goes straight to the cheeks, without passing
 * through the wallet; then it calls the contract if an itch or a sneeze is due. It can do nothing else, and
 * running it twice does no harm.
 */
export async function runBot(key: string) {
  if (!LIVE) return { did: ["PIMU is not out yet"] };
  const account = privateKeyToAccount((key.startsWith("0x") ? key : `0x${key}`) as Hex);
  const transport = http(RPC_URL);
  const reader = createPublicClient({ chain, transport, pollingInterval: 1000 });
  const wallet = createWalletClient({ account, chain, transport });
  const cheeks = { address: CHEEKS_ADDRESS as Address, abi: cheeksAbi } as const;
  const did: string[] = [];
  const done = async (what: string, hash: Hex) => {
    const receipt = await reader.waitForTransactionReceipt({ hash, timeout: 60_000 });
    if (receipt.status !== "success") throw new Error(`${what} failed: ${hash}`);
    did.push(`${what}: ${hash}`);
  };

  const owed = await reader.readContract({
    address: ESCROW,
    abi: escrowAbi,
    functionName: "balanceOf",
    args: [account.address],
  });
  if (owed >= WORTH_MOVING) {
    const { request } = await reader.simulateContract({
      account,
      address: ESCROW,
      abi: escrowAbi,
      functionName: "claimTo",
      args: [cheeks.address, owed],
    });
    await done(
      `${formatEther(owed)} ETH from Pons to the cheeks`,
      await wallet.writeContract(request),
    );
  }

  const read = (
    functionName:
      "pot" | "capacity" | "waiting" | "tucked" | "itchEnd" | "lastSneeze" | "marketingOwed",
  ) => reader.readContract({ ...cheeks, functionName });
  const [{ timestamp: now }, pot, capacity, waiting, tucked, itchEnd, last] = await Promise.all([
    reader.getBlock(),
    read("pot"),
    read("capacity"),
    read("waiting"),
    read("tucked"),
    read("itchEnd"),
    read("lastSneeze"),
  ]);
  const full = pot + waiting;
  const ready =
    itchEnd === 0n &&
    tucked > 0n &&
    now >= last + BigInt(RULES.minBreath) &&
    (full >= capacity || (now >= last + DAY && full >= DAY_POT));
  if (waiting >= WORTH_MOVING || ready || (itchEnd !== 0n && now >= itchEnd))
    await done("poke", await wallet.writeContract({ ...cheeks, functionName: "poke" }));
  if ((await read("marketingOwed")) >= WORTH_PAYING)
    await done(
      "marketing share",
      await wallet.writeContract({ ...cheeks, functionName: "payMarketing" }),
    );
  return { wallet: account.address, did };
}
