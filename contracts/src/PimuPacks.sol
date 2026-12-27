// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {BLS} from "./vendor/BLS.sol";

interface IPimu {
    function balanceOf(address) external view returns (uint256);
    function transfer(address, uint256) external returns (bool);
    function transferFrom(address, address, uint256) external returns (bool);
}

/// @title PimuPacks: five pebbles for PIMU
/// @notice A game of chance played with PIMU. On average a pack gives back 89.6% of what it cost, and most packs give
/// back less than they cost. Nobody earns from it: 9% of every pack is burned and 1% goes to whoever opens it.
///
/// Chance comes from drand's public "evmnet" beacon, a signature that a group of independent organisations publishes
/// every three seconds. A pack is tied to a beacon that does not exist yet when it is bought. The signature is checked
/// here, so nobody, the seller included, can choose, know early or hold back a result.
///
/// Every pack sets aside its best possible prize when it is bought, so a prize can always be paid.
contract PimuPacks {
    uint256 internal constant ONE = 1_000_000; // odds, in millionths
    uint256 internal constant MULT = 100; // 100 = what one pebble cost
    uint256 public constant CARDS = 5;
    uint256 public constant MIN_PRICE = 10_000e18;
    uint256 public constant BURN_BPS = 900;
    uint256 public constant TIP_BPS = 100;
    /// Best pack: four times 1.5 and once 50, over five pebbles, is 11.2 times the price.
    uint256 public constant BEST_PRIZE_BPS = 112_000;

    uint256 public constant GENESIS = 1727521075;
    uint256 public constant PERIOD = 3;
    /// The beacon must be at least this far in the future, so that nobody can have seen it.
    uint256 public constant DELAY = 15;
    /// Refunds exist only for the case that drand itself has stopped.
    uint256 public constant GIVE_UP = 30 days;
    address internal constant BURN = 0x000000000000000000000000000000000000dEaD;

    struct Pack {
        address who;
        uint64 beacon;
        bool done;
        uint256 price;
    }

    IPimu public immutable token;
    /// @notice Can switch selling on and off, and burn free stock while it is off. Nothing else.
    address public immutable seller;

    bool public selling;
    /// @notice PIMU held for prizes, prices of unopened packs included.
    uint256 public stock;
    /// @notice The part of `stock` that unopened packs have a claim on.
    uint256 public reserved;
    Pack[] public packs;
    /// @notice Randomness of each beacon that somebody has proven here.
    mapping(uint64 => bytes32) public randomness;
    uint64 public latestProven;
    uint256 private lock = 1;

    event Funded(address indexed who, uint256 amount);
    event Selling(bool on);
    event Bought(uint256 indexed id, address indexed who, uint256 price, uint64 beacon);
    event Opened(uint256 indexed id, address indexed who, uint256[5] mults, uint256 prize);
    event Refunded(uint256 indexed id, address indexed who, uint256 price);
    event Proven(uint64 indexed beacon, bytes32 randomness);
    event StockBurned(uint256 amount);

    error NotSelling();
    error StillSelling();
    error NotYours();
    error TooSmall();
    error NotEnoughStock();
    error AlreadyDone();
    error BadSignature();
    error NotProven();
    error TooEarly();
    error DrandIsAlive();
    error TransferFailed();
    error Reentered();
    error Zero();

    modifier guarded() {
        if (lock != 1) revert Reentered();
        lock = 2;
        _;
        lock = 1;
    }

    constructor(address token_, address seller_) {
        if (token_ == address(0) || seller_ == address(0)) revert Zero();
        token = IPimu(token_);
        seller = seller_;
    }

    // ------------------------------------------------------------------ odds

    /// @notice Odds of the first four pebbles, in millionths, and what each pays (100 = its own price).
    function smallOdds() public pure returns (uint256[4] memory odds, uint256[4] memory mults) {
        odds = [uint256(360_000), 350_000, 170_000, 120_000];
        mults = [uint256(25), 50, 100, 150];
    }

    /// @notice Odds of the fifth pebble. It always pays more than its own price, not more than the pack's.
    function bigOdds() public pure returns (uint256[5] memory odds, uint256[5] memory mults) {
        odds = [uint256(680_000), 220_000, 80_000, 19_000, 1_000];
        mults = [uint256(150), 200, 400, 1_000, 5_000];
    }

    /// @notice What pack `id` holds under `seed`. Anyone can check any opened pack with this.
    function draw(bytes32 seed, uint256 id) public pure returns (uint256[5] memory mults) {
        (uint256[4] memory so, uint256[4] memory sm) = smallOdds();
        (uint256[5] memory bo, uint256[5] memory bm) = bigOdds();
        for (uint256 i; i < CARDS; ++i) {
            uint256 roll = uint256(keccak256(abi.encode(seed, id, i))) % ONE;
            uint256 k;
            if (i < CARDS - 1) {
                while (roll >= so[k]) roll -= so[k++];
                mults[i] = sm[k];
            } else {
                while (roll >= bo[k]) roll -= bo[k++];
                mults[i] = bm[k];
            }
        }
    }

    // ------------------------------------------------------------------ stock

    /// @notice Give PIMU to the prize stock. It is a gift: it never comes back to the giver.
    function fund(uint256 amount) external guarded {
        stock += amount;
        emit Funded(msg.sender, amount);
        _pull(amount);
    }

    function setSelling(bool on) external {
        if (msg.sender != seller) revert NotYours();
        selling = on;
        emit Selling(on);
    }

    /// @notice After selling has stopped, stock that no pack has a claim on can be burned. It cannot be taken.
    function burnFreeStock() external guarded {
        if (msg.sender != seller) revert NotYours();
        if (selling) revert StillSelling();
        uint256 amount = stock - reserved;
        stock = reserved;
        emit StockBurned(amount);
        _push(BURN, amount);
    }

    /// @notice The dearest pack the stock can back right now.
    function maxPrice() public view returns (uint256) {
        // The price itself joins the stock, so each unit of price needs best + burn + tip - 1 units of free stock.
        return ((stock - reserved) * 10_000) / (_claimBps() - 10_000);
    }

    // ------------------------------------------------------------------ play

    /// @notice Buy one pack for `price` PIMU. The price is yours to choose, prizes grow with it.
    function buy(uint256 price) external guarded returns (uint256 id) {
        if (!selling) revert NotSelling();
        if (price < MIN_PRICE) revert TooSmall();
        if (price > maxPrice()) revert NotEnoughStock();
        stock += price;
        reserved += _claim(price);
        id = packs.length;
        uint64 beacon = beaconAfter(block.timestamp + DELAY);
        packs.push(Pack(msg.sender, beacon, false, price));
        emit Bought(id, msg.sender, price, beacon);
        _pull(price);
    }

    /// @notice Bring a drand signature on chain. Anyone may, for any beacon.
    function prove(uint64 beacon, bytes calldata signature) public {
        if (randomness[beacon] != 0) return;
        if (!_valid(beacon, signature)) revert BadSignature();
        randomness[beacon] = sha256(signature);
        if (beacon > latestProven) latestProven = beacon;
        emit Proven(beacon, randomness[beacon]);
    }

    function proveAndOpen(uint256 id, bytes calldata signature) external returns (uint256 prize) {
        prove(packs[id].beacon, signature);
        return open(id);
    }

    /// @notice Open a pack whose beacon is proven. Anyone may; the prize goes to the buyer, the tip to the caller.
    function open(uint256 id) public guarded returns (uint256 prize) {
        Pack storage p = packs[id];
        if (p.done) revert AlreadyDone();
        bytes32 seed = randomness[p.beacon];
        if (seed == 0) revert NotProven();
        p.done = true;
        uint256[5] memory mults = draw(seed, id);
        uint256 sum;
        for (uint256 i; i < CARDS; ++i) sum += mults[i];
        prize = (p.price * sum) / (CARDS * MULT);
        uint256 burned = (p.price * BURN_BPS) / 10_000;
        uint256 tip = (p.price * TIP_BPS) / 10_000;
        reserved -= _claim(p.price);
        stock -= prize + burned + tip;
        emit Opened(id, p.who, mults, prize);
        _push(p.who, prize);
        _push(BURN, burned);
        _push(msg.sender, tip);
    }

    /// @notice Get the full price back if drand stopped: 30 days passed and no later beacon was ever proven here.
    function refund(uint256 id) external guarded {
        Pack storage p = packs[id];
        if (p.done) revert AlreadyDone();
        if (block.timestamp < timeOf(p.beacon) + GIVE_UP) revert TooEarly();
        if (latestProven >= p.beacon) revert DrandIsAlive();
        p.done = true;
        reserved -= _claim(p.price);
        stock -= p.price;
        emit Refunded(id, p.who, p.price);
        _push(p.who, p.price);
    }

    // ------------------------------------------------------------------ reading

    function count() external view returns (uint256) {
        return packs.length;
    }

    function timeOf(uint64 beacon) public pure returns (uint256) {
        return GENESIS + (uint256(beacon) - 1) * PERIOD;
    }

    /// @notice First beacon published at or after `time`.
    function beaconAfter(uint256 time) public pure returns (uint64) {
        return uint64((time - GENESIS + PERIOD - 1) / PERIOD + 1);
    }

    // ------------------------------------------------------------------ inside

    function _claimBps() private pure returns (uint256) {
        return BEST_PRIZE_BPS + BURN_BPS + TIP_BPS;
    }

    function _claim(uint256 price) private pure returns (uint256) {
        return (price * _claimBps()) / 10_000;
    }

    function _valid(uint64 beacon, bytes calldata signature) internal view virtual returns (bool) {
        if (signature.length != 64) return false;
        BLS.PointG2 memory key = BLS.PointG2(
            [
                0x557ec32c2ad488e4d4f6008f89a346f18492092ccc0d594610de2732c8b808f,
                0x7e1d1d335df83fa98462005690372c643340060d205306a9aa8106b6bd0b382
            ],
            [
                0x297d3a4f9749b33eb2d904c9d9ebf17224150ddd7abd7567a9bec6c74480ee0b,
                0x95685ae3a85ba243747b1b2f426049010f6b73a0cf1d389351d5aaaa1047f6
            ]
        );
        (bool paired, bool called) = BLS.verifySingle(
            BLS.g1Unmarshal(signature),
            key,
            BLS.hashToPoint(
                "BLS_SIG_BN254G1_XMD:KECCAK-256_SVDW_RO_NUL_",
                abi.encodePacked(keccak256(abi.encodePacked(beacon)))
            )
        );
        return paired && called;
    }

    function _pull(uint256 amount) private {
        if (!token.transferFrom(msg.sender, address(this), amount)) revert TransferFailed();
    }

    function _push(address to, uint256 amount) private {
        if (amount != 0 && !token.transfer(to, amount)) revert TransferFailed();
    }
}
