# PimuCheeks

One pair of cheeks shared by every PIMU holder. The creator's trading fees come here, for now by hand; Pimu sneezes them back out.

**Status: tested here, not audited. A rehearsal of an earlier version with a worthless token on Robinhood Chain covered tucking in, taking out, claiming from the Pons escrow and paying marketing. A sneeze has only been tested here, not yet on the chain.**

## The rules

| | |
|---|---|
| Fees | 3% per trade: 1% Pons fee and 2% creator tax. 2.7% of volume is the creator's. Pons pays it to the deploying wallet, which claims it and sends all of it here |
| Split | a fixed part to marketing (`marketingBps`, at most 40%), the rest to the pot |
| Tuck in | any time except during an itch ("Mouth full."). Take out any time, no fee |
| Itch | starts when the pot reaches `capacity` (first 0.05 ETH), at least 30 minutes after the last sneeze; after 24 hours a pot of 0.005 ETH is enough. Needs 0.5% of supply tucked in for an hour, or the same in amount × time |
| Hold it in / tickle | burn PIMU to move the 10 minute countdown by 2 minutes. First move 2,000 PIMU, each one 15% more. Ends within 1 hour |
| Sneeze | 90% to holders by amount × time, 10% to the crew by PIMU burned. No crew, 100% to holders |
| After | everyone's time restarts at zero. Sneezed again within 1 hour: next capacity +50%. Slower than 12 hours: −33%, never below 0.02 ETH |

No owner, no pause, no upgrade, no way to withdraw the pot or anyone's tokens. The deployer can only join the contract to its token, once. The marketing wallet can only move its own share.

## What it cannot protect against

- The deploying wallet could keep the fees instead of sending them here. Every claim and transfer is public. That wallet can end this by making this contract the fee wallet at Pons, and there is no way back from that for us.
- Pons can redirect a launch's creator fees one hour after launch, and sends fees on its own schedule.
- No trading, no fees, no sneeze.
- The crew can burn PIMU worth more than the ETH it gets back.

## Launch order

1. `MARKETING=0x… MARKETING_BPS=3000 forge script script/Deploy.s.sol --rpc-url … --account … --broadcast`, then verify the source.
2. Launch on Pons v3: paired with ETH, creator fee wallet = the deploying wallet (or this contract), creator tax 2%, buyback off, holder fee sharing off, opening buy at most 2% of supply.
3. `bind(token)` from the deploying wallet. It refuses any launch that pays its fees to anyone else.
4. After each Pons claim, send the whole amount to this contract as plain ETH, then call `poke()`. The contract makes the split. `src/lib/bot.server.ts` does both on a schedule once its wallet is the fee wallet.

## Tests

`forge install foundry-rs/forge-std && forge test`: 25 tests, among them random crowds of six over 30,000 calls per property, compared with a slow reference that recomputes every payout.
