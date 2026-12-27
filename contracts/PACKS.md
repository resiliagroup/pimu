# PimuPacks

Five pebbles for PIMU. A paid game of chance.

**Status: tested here, not audited, never run on Robinhood Chain. The site has a practice page at `/packs` with made-up PIMU only. Selling is off until the seller wallet turns it on. Do not turn it on before a gambling lawyer has approved it for each country it is offered in.**

| | |
|---|---|
| Price | the buyer chooses, at least 10,000 PIMU; prizes grow with it |
| Average return | 89.6% of the price |
| Half of all packs | return 85% or less |
| At least the price back | 26.0% of packs |
| At least double | 2.0% |
| Five times or more | 0.1% |
| Best | 11.2 times |
| Burned / opener | 9% / 1% of every pack |
| Team | nothing |

Odds are constants in the contract. Nobody can change them.

**Chance.** Each pack waits for a [drand](https://drand.love) evmnet beacon at least 15 seconds in the future. The contract checks the signature, so neither we nor the buyer can choose or withhold a result. It relies on the chain's clock not running more than 15 seconds behind.

**Prizes.** The best possible prize is set aside at purchase. Stock comes from gifts through `fund` and cannot be taken out; the seller can only stop sales and burn what is left. One 100,000 PIMU pack needs 1,030,000 PIMU of free stock.

**Before launch:** audit, legal approval, an 18+ check and country blocking on the page, and something that opens packs promptly (anyone can, for the 1%).

`src/vendor` is [randa-mu/bls-solidity](https://github.com/randa-mu/bls-solidity), MIT, unchanged.
