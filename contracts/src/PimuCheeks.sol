// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

interface IERC20 {
    function balanceOf(address) external view returns (uint256);
    function transfer(address, uint256) external returns (bool);
    function transferFrom(address, address, uint256) external returns (bool);
}

/// Pons keeps creator fees here until the recipient claims them.
interface IPonsFeeEscrow {
    function balanceOf(address recipient) external view returns (uint256);
    function claim() external;
}

interface IPonsLaunchFactory {
    struct LaunchedToken {
        address token;
        address curve;
        address deployer;
        address creatorFeeRecipient;
        address pairToken;
        uint256 graduationThreshold;
        uint24 poolFee;
        int24 tickSpacing;
        uint16 creatorTaxBps;
        bool buybackEnabled;
        uint8 phase;
        uint256 sweptQuote;
        uint256 sweptTokens;
        uint256 sweptAt;
        bool exists;
    }

    function getLaunchedToken(address token) external view returns (LaunchedToken memory);
}

/// @title  PimuCheeks
/// @notice One pair of cheeks, shared by everyone. Trading fees fill them with ETH. When they are full,
///         Pimu's nose itches; holders burn PIMU to hold the sneeze in or to tickle it out; then Pimu
///         sneezes and the ETH goes to whoever has PIMU tucked in the cheeks, by amount and by time.
///         A tenth goes to the crew: whoever burned PIMU to move the clock, by how much they burned.
///         That can be worth less than what they burned. After a sneeze all time starts again from zero.
///
///         Nobody can pause this, change a rule, or take the pot or anyone's tokens. A fixed part of the
///         fees goes to marketing. Payouts come only from ETH that reaches this contract: no fees, no sneeze.
contract PimuCheeks {
    // ------------------------------------------------------------------ rules, fixed forever

    uint256 public constant MIN_BREATH = 30 minutes; // no sneeze sooner than this after the last one
    uint256 public constant MAX_BREATH = 1 days; // after this the nose itches even if not full
    uint256 public constant WINDOW = 10 minutes; // countdown when the itch starts, and its longest value
    uint256 public constant STEP = 2 minutes; // one hold or one tickle
    uint256 public constant LAST_CALL = 1 minutes; // a tickle always leaves this much time to answer
    uint256 public constant MAX_ITCH = 1 hours; // it can be held in this long, no longer

    uint256 public constant FIRST_CAPACITY = 0.05 ether;
    uint256 public constant MIN_CAPACITY = 0.02 ether;
    uint256 public constant MAX_CAPACITY = 50 ether;
    uint256 public constant MIN_POT = 0.005 ether;
    uint256 public constant FAST = 1 hours; // filled quicker than this: the cheeks grow by half
    uint256 public constant SLOW = 12 hours; // slower than this: they shrink by a third

    uint256 public constant FIRST_COST = 2_000e18; // PIMU burned by the first move of an itch
    uint256 public constant CREW_BPS = 1_000; // part of each sneeze for those who moved the clock
    uint256 public constant MIN_WEIGHT = 5_000_000e18 * 1 hours; // half a percent of supply for an hour
    uint256 public constant MAX_MARKETING_BPS = 4_000;
    address public constant BURN = 0x000000000000000000000000000000000000dEaD;

    uint256 private constant Q = 2 ** 96;

    IPonsFeeEscrow public immutable escrow;
    IPonsLaunchFactory public immutable factory;
    uint256 public immutable marketingBps;
    address public immutable deployer; // can join the token, once; may also be the wallet Pons pays

    // ------------------------------------------------------------------ state

    IERC20 public token; // set once, by bind()
    address public marketing;

    uint256 public pot; // ETH waiting for the next sneeze
    uint256 public reserved; // ETH already sneezed out, not yet collected
    uint256 public marketingOwed;
    uint256 public capacity = FIRST_CAPACITY;

    uint256 public breath; // number of sneezes so far
    uint256 public lastSneeze;
    uint256 public itchEnd; // 0 when there is no itch
    uint256 public itchLimit;
    uint256 public moveCost;

    // Time weight of everyone = tucked * now - offsets. Reset at each sneeze.
    uint256 public tucked;
    uint256 private offsets;
    uint256 private perToken; // Q96 ETH a token tucked since the start would have earned

    struct Sneeze {
        uint256 at;
        uint256 rate; // Q96 ETH per token-second
        uint256 perToken; // running total, this sneeze included
    }

    struct Cheek {
        uint256 amount;
        uint256 offset; // sum of amount * time tucked, within `breath`
        uint256 breath;
        uint256 owed;
        uint256 crewBreath; // the last breath in which they moved the clock
        uint256 crewBurned; // and what they burned in it
    }

    struct Crew {
        uint256 burned;
        uint256 reward;
    }

    mapping(uint256 => Sneeze) public sneezes;
    mapping(uint256 => Crew) public crews;
    mapping(address => Cheek) private cheeks;

    uint256 private lock = 1;

    // ------------------------------------------------------------------ events and errors

    event Bound(address token);
    event Tucked(address indexed who, uint256 amount);
    event Untucked(address indexed who, uint256 amount);
    event Swallowed(uint256 toPot, uint256 toMarketing);
    event Itch(uint256 indexed breath, uint256 pot, uint256 endsAt);
    event Held(address indexed who, uint256 burned, uint256 endsAt);
    event Tickled(address indexed who, uint256 burned, uint256 endsAt);
    event Achoo(uint256 indexed breath, uint256 pot, uint256 nextCapacity);
    event Collected(address indexed who, address to, uint256 amount);
    event MarketingPaid(address to, uint256 amount);
    event MarketingMoved(address to);

    error MouthFull(); // the nose itches: no more PIMU goes in until after the sneeze
    error AlreadyBound();
    error NotBound();
    error NotYours();
    error WrongLaunch();
    error Zero();
    error TooMuch();
    error TooExpensive();
    error CannotMoveFurther();
    error TransferFailed();
    error Reentered();

    modifier guarded() {
        if (lock != 1) revert Reentered();
        lock = 2;
        _;
        lock = 1;
    }

    constructor(address escrow_, address factory_, address marketing_, uint256 marketingBps_) {
        if (escrow_ == address(0) || factory_ == address(0) || marketing_ == address(0)) revert Zero();
        if (marketingBps_ > MAX_MARKETING_BPS) revert TooMuch();
        escrow = IPonsFeeEscrow(escrow_);
        factory = IPonsLaunchFactory(factory_);
        marketing = marketing_;
        marketingBps = marketingBps_;
        deployer = msg.sender;
    }

    /// Fees arrive from the escrow, or by hand from the deployer. ETH from anyone is treated like a fee.
    receive() external payable {}

    /// Joins the contract to its token. Once only, and only to a Pons launch that pays its fees either here or
    /// to the deployer, who then has to claim them from Pons and send them here by hand. Pons lets that wallet
    /// point the fees straight at this contract later; nothing here has to change for that.
    function bind(address token_) external {
        if (msg.sender != deployer) revert NotYours();
        if (address(token) != address(0)) revert AlreadyBound();
        IPonsLaunchFactory.LaunchedToken memory launch = factory.getLaunchedToken(token_);
        if (
            !launch.exists || launch.token != token_ || launch.pairToken != address(0)
                || (launch.creatorFeeRecipient != address(this) && launch.creatorFeeRecipient != deployer)
        ) revert WrongLaunch();
        token = IERC20(token_);
        lastSneeze = block.timestamp;
        emit Bound(token_);
    }

    // ------------------------------------------------------------------ holders

    function tuck(uint256 amount) external guarded {
        if (address(token) == address(0)) revert NotBound();
        if (amount == 0) revert Zero();
        _tick();
        if (itchEnd != 0) revert MouthFull();
        Cheek storage c = _settle(msg.sender);
        c.amount += amount;
        c.offset += amount * block.timestamp;
        tucked += amount;
        offsets += amount * block.timestamp;
        emit Tucked(msg.sender, amount);
        _pull(address(this), amount);
    }

    /// Always open, no fee. Gives up only the time those tokens had gathered since the last sneeze.
    function untuck(uint256 amount) external guarded {
        if (amount == 0) revert Zero();
        _tick();
        Cheek storage c = _settle(msg.sender);
        if (amount > c.amount) revert TooMuch();
        uint256 cut = (c.offset * amount) / c.amount; // rounds down; exact when everything leaves
        c.amount -= amount;
        c.offset -= cut;
        tucked -= amount;
        offsets -= cut;
        emit Untucked(msg.sender, amount);
        if (!token.transfer(msg.sender, amount)) revert TransferFailed();
    }

    function collect(address to) external guarded returns (uint256 amount) {
        if (to == address(0)) revert Zero();
        _tick();
        Cheek storage c = _settle(msg.sender);
        amount = c.owed;
        if (amount == 0) return 0;
        c.owed = 0;
        reserved -= amount;
        emit Collected(msg.sender, to, amount);
        _send(to, amount);
    }

    // ------------------------------------------------------------------ the itch

    /// Burn PIMU to push the sneeze back. If the sneeze was already due it happens instead, at no cost.
    function holdItIn(uint256 maxCost) external guarded returns (bool moved) {
        _tick();
        if (itchEnd == 0) return false;
        uint256 end = _min(_min(itchEnd + STEP, block.timestamp + WINDOW), itchLimit);
        if (end <= itchEnd) revert CannotMoveFurther();
        itchEnd = end;
        emit Held(msg.sender, _pay(maxCost), end);
        return true;
    }

    /// Burn PIMU to bring the sneeze closer.
    function tickle(uint256 maxCost) external guarded returns (bool moved) {
        _tick();
        if (itchEnd == 0) return false;
        uint256 floor = block.timestamp + LAST_CALL;
        uint256 end = itchEnd - STEP;
        if (end < floor) end = floor;
        if (end >= itchEnd) revert CannotMoveFurther();
        itchEnd = end;
        emit Tickled(msg.sender, _pay(maxCost), end);
        return true;
    }

    /// Anyone may call: brings in waiting fees, starts an itch or lets out a sneeze that is due.
    function poke() external guarded {
        _tick();
    }

    // ------------------------------------------------------------------ marketing

    function payMarketing() external guarded {
        _swallow();
        uint256 amount = marketingOwed;
        if (amount == 0) return;
        marketingOwed = 0;
        emit MarketingPaid(marketing, amount);
        _send(marketing, amount);
    }

    /// The marketing wallet can hand its own share to another wallet. It has no other power.
    function moveMarketing(address to) external {
        if (msg.sender != marketing) revert NotYours();
        if (to == address(0)) revert Zero();
        marketing = to;
        emit MarketingMoved(to);
    }

    // ------------------------------------------------------------------ reading

    /// ETH `who` could collect now, not counting the pot.
    function owedTo(address who) external view returns (uint256) {
        Cheek memory c = cheeks[who];
        return c.owed + _earned(c) + _crewShare(c);
    }

    function tuckedBy(address who) external view returns (uint256) {
        return cheeks[who].amount;
    }

    /// What `who` has burned in this breath. Compare with crews(breath).burned for their part of the tenth.
    function crewBurnedBy(address who) external view returns (uint256) {
        Cheek memory c = cheeks[who];
        return c.crewBreath == breath ? c.crewBurned : 0;
    }

    /// Share of the pot `who` would get if Pimu sneezed this second, in 1e18ths.
    function shareOf(address who) external view returns (uint256) {
        Cheek memory c = cheeks[who];
        uint256 w = _weight();
        if (w == 0 || c.amount == 0) return 0;
        uint256 offset = c.breath == breath ? c.offset : c.amount * lastSneeze;
        return ((c.amount * block.timestamp - offset) * 1e18) / w;
    }

    /// Fees credited by Pons that the next call here will bring in.
    function waiting() external view returns (uint256) {
        return escrow.balanceOf(address(this)) + address(this).balance - pot - reserved - marketingOwed;
    }

    // ------------------------------------------------------------------ insides

    function _tick() private {
        _swallow();
        if (itchEnd == 0) {
            if (_ready()) {
                itchEnd = block.timestamp + WINDOW;
                itchLimit = block.timestamp + MAX_ITCH;
                moveCost = FIRST_COST;
                emit Itch(breath, pot, itchEnd);
            }
        } else if (block.timestamp >= itchEnd) {
            itchEnd = 0;
            if (_weight() >= MIN_WEIGHT) _sneeze();
        }
    }

    function _ready() private view returns (bool) {
        if (address(token) == address(0) || block.timestamp < lastSneeze + MIN_BREATH) return false;
        if (_weight() < MIN_WEIGHT) return false;
        return pot >= capacity || (pot >= MIN_POT && block.timestamp >= lastSneeze + MAX_BREATH);
    }

    function _sneeze() private {
        uint256 amount = pot;
        uint256 took = block.timestamp - lastSneeze;
        Crew storage crew = crews[breath];
        if (crew.burned != 0) crew.reward = (amount * CREW_BPS) / 10_000;
        uint256 rate = ((amount - crew.reward) * Q) / _weight();
        perToken += rate * took;
        sneezes[breath] = Sneeze(block.timestamp, rate, perToken);

        if (took < FAST) capacity = _min((capacity * 3) / 2, MAX_CAPACITY);
        else if (took > SLOW) capacity = _max((capacity * 2) / 3, MIN_CAPACITY);

        emit Achoo(breath, amount, capacity);
        pot = 0;
        reserved += amount;
        breath += 1;
        lastSneeze = block.timestamp;
        offsets = tucked * block.timestamp;
    }

    /// A failing escrow must never stop anyone from leaving, so its errors are ignored here.
    function _swallow() private {
        try escrow.balanceOf(address(this)) returns (uint256 credited) {
            if (credited != 0) try escrow.claim() {} catch {}
        } catch {}
        uint256 income = address(this).balance - pot - reserved - marketingOwed;
        if (income == 0) return;
        uint256 toMarketing = (income * marketingBps) / 10_000;
        marketingOwed += toMarketing;
        pot += income - toMarketing;
        emit Swallowed(income - toMarketing, toMarketing);
    }

    function _weight() private view returns (uint256) {
        return tucked * block.timestamp - offsets;
    }

    /// Everything earned in sneezes since `c` was last touched. No loop, however many there were.
    function _earned(Cheek memory c) private view returns (uint256) {
        if (c.amount == 0 || c.breath == breath) return 0;
        Sneeze memory first = sneezes[c.breath];
        return ((c.amount * first.at - c.offset) * first.rate) / Q + (c.amount * (perToken - first.perToken)) / Q;
    }

    function _crewShare(Cheek memory c) private view returns (uint256) {
        if (c.crewBurned == 0 || c.crewBreath == breath) return 0;
        Crew memory crew = crews[c.crewBreath];
        return (crew.reward * c.crewBurned) / crew.burned;
    }

    function _settle(address who) private returns (Cheek storage c) {
        c = cheeks[who];
        if (c.crewBurned != 0 && c.crewBreath != breath) {
            c.owed += _crewShare(c);
            c.crewBurned = 0;
        }
        if (c.breath != breath) {
            c.owed += _earned(c);
            c.offset = c.amount * lastSneeze;
            c.breath = breath;
        }
    }

    function _pay(uint256 maxCost) private returns (uint256 cost) {
        cost = moveCost;
        if (cost > maxCost) revert TooExpensive();
        moveCost = (cost * 23) / 20; // each move costs 15% more than the one before
        Cheek storage c = _settle(msg.sender);
        c.crewBreath = breath;
        c.crewBurned += cost;
        crews[breath].burned += cost;
        _pull(BURN, cost);
    }

    function _pull(address to, uint256 amount) private {
        if (!token.transferFrom(msg.sender, to, amount)) revert TransferFailed();
    }

    function _send(address to, uint256 amount) private {
        (bool ok,) = to.call{value: amount}("");
        if (!ok) revert TransferFailed();
    }

    function _min(uint256 a, uint256 b) private pure returns (uint256) {
        return a < b ? a : b;
    }

    function _max(uint256 a, uint256 b) private pure returns (uint256) {
        return a > b ? a : b;
    }
}
