# PimuCheeks

One pair of cheeks shared by every PIMU holder. Pons sends the creator's trading fees here; Pimu sneezes them back out.

**Status: tested here, not audited. A rehearsal with a worthless token on Robinhood Chain covered tucking in, taking out, claiming from Pons and paying marketing, with slower timings than these. A sneeze on the chain is still to be rehearsed.**

## The rules

| | |
|---|---|
| Fees | 3% per trade: 1% Pons fee and 2% creator tax. 2.7% of volume reaches this contract |
| Split | a fixed part to marketing (`marketingBps`, at most 40%), the rest to the pot |
| Tuck in | any time except during an itch ("Mouth full."). Take out any time, no fee |
| Itch | starts when the pot reaches `capacity` (first 0.05 ETH), at least 30 minutes after the last sneeze; after 24 hours a pot of 0.005 ETH is enough. Needs 0.5% of supply tucked in for an hour, or the same in amount × time |
| Hold it in / tickle | burn PIMU to move the 10 minute countdown by 2 minutes. First move 2,000 PIMU, each one 15% more. Ends within 1 hour |
| Sneeze | 90% to holders by amount × time, 10% to the crew by PIMU burned. No crew, 100% to holders |
| After | everyone's time restarts at zero. Sneezed again within 1 hour: next capacity +50%. Slower than 12 hours: −33%, never below 0.02 ETH |

No owner, no pause, no upgrade, no way to withdraw the pot or anyone's tokens. The deployer can only join the contract to its token, once. The marketing wallet can only move its own share.

## What it cannot protect against

- Pons can redirect a launch's creator fees one hour after launch, and sends fees on its own schedule.
- No trading, no fees, no sneeze.
- The crew can burn PIMU worth more than the ETH it gets back.

## Launch order

1. Rehearse everything below with a throwaway token and a second copy of this contract, through one full sneeze.
2. `MARKETING=0x… MARKETING_BPS=3000 forge script script/Deploy.s.sol --rpc-url … --account … --broadcast`, then verify the source.
3. Publish the address and the rules at least 72 hours ahead.
4. Launch on Pons v3: paired with ETH, creator fee wallet = this contract, creator tax 2%, buyback off, holder fee sharing off, opening buy 2% of supply.
5. `bind(token)` from the deploying wallet. It refuses any launch that does not pay its fees here.

## Tests

`forge install foundry-rs/forge-std && forge test`: 24 tests, among them random crowds of six over 30,000 calls per property, compared with a slow reference that recomputes every payout.
