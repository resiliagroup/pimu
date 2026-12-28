// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;
import {Test} from "forge-std/Test.sol";
import {PimuCheeks} from "../src/PimuCheeks.sol";
import {Token, Escrow, Factory} from "./Mocks.sol";

contract Base is Test {
    Token token; Escrow escrow; Factory factory; PimuCheeks c;
    address mkt = address(0xA11CE); address dead = 0x000000000000000000000000000000000000dEaD;
    address a = address(0x1001); address b = address(0x1002); address d = address(0x1003);
    uint256 constant M = 1e24;
    function setUp() public virtual {
        vm.warp(1_800_000_000); vm.deal(address(this), 1e6 ether);
        token = new Token(); escrow = new Escrow(); factory = new Factory();
        c = new PimuCheeks(address(escrow), address(factory), mkt, 3000);
        factory.set(address(token), address(c), address(0)); c.bind(address(token));
        address[3] memory u = [a, b, d];
        for (uint256 i; i < 3; i++) { token.transfer(u[i], 200 * M); vm.prank(u[i]); token.approve(address(c), type(uint256).max); }
    }
    function fees(uint256 v) internal { escrow.credit{value: v}(address(c)); }
    function tuck(address w, uint256 x) internal { vm.prank(w); c.tuck(x); }
    function collect(address w) internal returns (uint256) { vm.prank(w); return c.collect(w); }
    function fill() internal { fees(c.capacity() * 10 / 7 + 10); c.poke(); }
    function finish() internal { vm.warp(c.itchEnd()); c.poke(); }
}

contract CheeksTest is Base {
    function test_fullStory() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 1 hours); tuck(b, 10 * M); vm.warp(block.timestamp + 1 hours);
        fill(); assertGt(c.itchEnd(), 0); uint256 pot = c.pot(); assertApproxEqAbs(c.marketingOwed(), pot * 3 / 7, 10);
        finish(); assertEq(c.breath(), 1); assertEq(c.pot(), 0);
        // a: 130 min, b: 70 min
        assertApproxEqAbs(collect(a), pot * 13 / 20, 1e6); assertApproxEqAbs(collect(b), pot * 7 / 20, 1e6);
        assertEq(collect(a), 0);
        vm.warp(block.timestamp + 1 hours); assertApproxEqAbs(c.shareOf(a), 0.5e18, 1e3); // everyone equal again
    }
    function test_mouthFull_blocksLateEntryButNotExit() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 2 hours); fill();
        vm.prank(b); vm.expectRevert(PimuCheeks.MouthFull.selector); c.tuck(M);
        vm.prank(a); c.untuck(4 * M); assertEq(c.tuckedBy(a), 6 * M);
    }
    function test_noItchTooSoon_orWithoutHolders() public {
        fees(5 ether); c.poke(); assertEq(c.itchEnd(), 0); vm.warp(block.timestamp + 30 days); c.poke(); assertEq(c.itchEnd(), 0);
        tuck(a, 10 * M); c.poke(); assertEq(c.itchEnd(), 0); // 1 second of holding cannot take the pot
        vm.warp(block.timestamp + 30 minutes); c.poke(); assertGt(c.itchEnd(), 0);
    }
    /// The live schedule: with money and holders ready, the second sneeze is at least 40 minutes after the first.
    function test_atLeastFortyMinutesApart() public {
        tuck(a, 50 * M); vm.warp(block.timestamp + 2 hours); fill(); finish(); uint256 first = c.lastSneeze();
        fees(1 ether); vm.warp(first + 30 minutes - 1); c.poke(); assertEq(c.itchEnd(), 0);
        vm.warp(first + 30 minutes); c.poke(); assertEq(c.itchEnd(), first + 40 minutes); finish(); assertEq(c.breath(), 2);
    }
    /// Nobody may walk into forgotten fees with a big bag, close the door and take them.
    function test_lateBagWaitsForWeight() public {
        fees(1 ether); vm.warp(block.timestamp + 3 days); tuck(a, 100 * M);
        vm.warp(block.timestamp + 3 minutes - 1); c.poke(); assertEq(c.itchEnd(), 0);
        vm.warp(block.timestamp + 1); c.poke(); assertGt(c.itchEnd(), 0);
    }
    function test_aDayIsEnough() public {
        tuck(a, 10 * M); fees(0.01 ether); vm.warp(block.timestamp + 1 days - 1); c.poke(); assertEq(c.itchEnd(), 0);
        vm.warp(block.timestamp + 1); c.poke(); assertGt(c.itchEnd(), 0); finish(); assertEq(c.breath(), 1);
        assertEq(c.capacity(), uint256(0.05 ether) * 2 / 3);
    }
    function test_holdAndTickle_burnAndMoveTheClock() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 2 hours); fill(); uint256 t = block.timestamp; uint256 e = c.itchEnd();
        assertEq(e, t + 10 minutes);
        vm.prank(b); vm.expectRevert(PimuCheeks.CannotMoveFurther.selector); c.holdItIn(type(uint256).max);
        vm.prank(b); c.tickle(2e21); assertEq(c.itchEnd(), e - 2 minutes); assertEq(token.balanceOf(dead), 2e21);
        vm.prank(b); vm.expectRevert(PimuCheeks.TooExpensive.selector); c.holdItIn(2e21);
        vm.prank(a); c.holdItIn(2.3e21); assertEq(c.itchEnd(), e); assertEq(token.balanceOf(dead), 4.3e21);
        for (uint256 i; i < 5; i++) { vm.prank(b); c.tickle(type(uint256).max); }
        assertEq(c.itchEnd(), t + 1 minutes); vm.prank(b); vm.expectRevert(PimuCheeks.CannotMoveFurther.selector); c.tickle(type(uint256).max);
    }
    function test_crewSharesATenthByWhatTheyBurned() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 2 hours); fill(); uint256 pot = c.pot();
        vm.prank(b); c.tickle(type(uint256).max); vm.prank(d); c.tickle(type(uint256).max); assertEq(c.crewBurnedBy(b), 2e21); assertEq(c.crewBurnedBy(d), 2.3e21);
        finish(); assertEq(c.crewBurnedBy(b), 0); uint256 x = pot / 10;
        assertApproxEqAbs(c.owedTo(b), x * 20 / 43, 10); assertApproxEqAbs(c.owedTo(a), pot - x, 1e6);
        vm.warp(block.timestamp + 2 hours); fill(); uint256 pot2 = c.pot(); vm.prank(b); c.tickle(type(uint256).max); finish(); // b never collected the first
        assertApproxEqAbs(collect(b), x * 20 / 43 + pot2 / 10, 10); assertEq(collect(b), 0); assertApproxEqAbs(collect(d), x * 23 / 43, 10);
        assertApproxEqAbs(collect(a), pot - x + pot2 - pot2 / 10, 1e6);
    }
    function test_itCannotBeHeldForever() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 2 hours); fill(); uint256 limit = block.timestamp + 1 hours; uint256 n;
        while (true) {
            vm.warp(c.itchEnd() - 1); vm.prank(b); try c.holdItIn(type(uint256).max) { n++; } catch { break; }
        }
        assertEq(c.itchEnd(), limit); assertGt(n, 20); finish(); assertEq(c.breath(), 1);
    }
    function test_lateMoveSneezesInsteadAndCostsNothing() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 2 hours); fill(); vm.warp(c.itchEnd() + 1);
        vm.prank(b); assertFalse(c.holdItIn(type(uint256).max)); assertEq(c.breath(), 1); assertEq(token.balanceOf(dead), 0);
    }
    function test_cheeksGrowAndShrink() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 45 minutes); fill(); finish(); assertEq(c.capacity(), 0.075 ether);
        vm.warp(block.timestamp + 6 hours); fill(); finish(); assertEq(c.capacity(), 0.075 ether);
        vm.warp(block.timestamp + 13 hours); fill(); finish(); assertEq(c.capacity(), 0.05 ether);
        for (uint256 i; i < 5; i++) { vm.warp(block.timestamp + 13 hours); fill(); finish(); } assertEq(c.capacity(), 0.02 ether);
    }
    function test_splittingWalletsGainsNothing() public {
        tuck(a, 50 * M); for (uint160 i = 1; i <= 50; i++) { address w = address(0x9000 + i); vm.prank(b); token.transfer(w, M); vm.startPrank(w); token.approve(address(c), M); c.tuck(M); vm.stopPrank(); }
        vm.warp(block.timestamp + 2 hours); fill(); finish(); uint256 s; for (uint160 i = 1; i <= 50; i++) s += c.owedTo(address(0x9000 + i));
        assertApproxEqAbs(s, c.owedTo(a), 1e6);
    }
    function test_brokenEscrowNeverTrapsAnyone() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 2 hours); fill(); finish(); fees(1 ether); escrow.setBroken(true);
        assertGt(collect(a), 0); vm.prank(a); c.untuck(10 * M); assertEq(token.balanceOf(a), 200 * M);
        escrow.setBroken(false); c.poke(); assertEq(c.pot(), 0.7 ether);
    }
    function test_everyoneLeavingCancelsTheItch() public {
        tuck(a, 10 * M); vm.warp(block.timestamp + 2 hours); fill(); uint256 pot = c.pot(); vm.prank(a); c.untuck(10 * M);
        finish(); assertEq(c.breath(), 0); assertEq(c.itchEnd(), 0); assertEq(c.pot(), pot); tuck(b, M);
    }
    function test_skippedSneezesStillPay() public {
        tuck(a, 10 * M); tuck(b, 30 * M); uint256 total;
        for (uint256 i; i < 25; i++) { vm.warp(block.timestamp + 5 hours); fill(); total += c.pot(); finish(); }
        assertApproxEqAbs(c.owedTo(a), total / 4, 1e9); assertApproxEqAbs(collect(b), total * 3 / 4, 1e9); assertApproxEqAbs(collect(a), total / 4, 1e9);
    }
    function test_marketingGetsOnlyItsPart() public {
        fees(10 ether); c.payMarketing(); assertEq(mkt.balance, 3 ether); assertEq(c.pot(), 7 ether); c.payMarketing(); assertEq(mkt.balance, 3 ether);
        vm.expectRevert(PimuCheeks.NotYours.selector); c.moveMarketing(address(this));
        vm.prank(mkt); c.moveMarketing(d); fees(1 ether); uint256 x = d.balance; c.payMarketing(); assertEq(d.balance - x, 0.3 ether);
    }
    function test_marketingThatRejectsEthHurtsNobody() public {
        vm.prank(mkt); c.moveMarketing(address(token)); tuck(a, 10 * M); vm.warp(block.timestamp + 2 hours); fill(); finish(); assertGt(collect(a), 0);
        vm.expectRevert(PimuCheeks.TransferFailed.selector); c.payMarketing();
    }
    function test_bindRules() public {
        PimuCheeks x = new PimuCheeks(address(escrow), address(factory), mkt, 0);
        vm.prank(a); vm.expectRevert(PimuCheeks.NotBound.selector); x.tuck(1);
        vm.prank(a); vm.expectRevert(PimuCheeks.NotYours.selector); x.bind(address(token));
        vm.expectRevert(PimuCheeks.WrongLaunch.selector); x.bind(address(token)); // pays somebody else
        Token t = new Token(); vm.expectRevert(PimuCheeks.WrongLaunch.selector); x.bind(address(t));
        factory.set(address(t), address(x), address(token)); vm.expectRevert(PimuCheeks.WrongLaunch.selector); x.bind(address(t)); // not an ETH pair
        factory.set(address(t), address(x), address(0)); x.bind(address(t));
        vm.expectRevert(PimuCheeks.AlreadyBound.selector); x.bind(address(t));
        vm.expectRevert(PimuCheeks.TooMuch.selector); new PimuCheeks(address(escrow), address(factory), mkt, 4001);
    }
    function test_feesPaidInByHand() public {
        PimuCheeks x = new PimuCheeks(address(escrow), address(factory), mkt, 3000);
        Token t = new Token();
        factory.set(address(t), a, address(0)); vm.expectRevert(PimuCheeks.WrongLaunch.selector); x.bind(address(t)); // a stranger's wallet
        factory.set(address(t), address(this), address(0)); x.bind(address(t)); // the deployer's wallet
        t.transfer(a, 10 * M); vm.startPrank(a); t.approve(address(x), type(uint256).max); x.tuck(10 * M); vm.stopPrank();
        skip(1 hours);
        (bool ok,) = address(x).call{value: 0.1 ether}(""); assertTrue(ok);
        x.poke(); assertEq(x.pot(), 0.07 ether); assertEq(x.marketingOwed(), 0.03 ether); assertGt(x.itchEnd(), 0);
        skip(10 minutes); x.poke(); assertEq(x.pot(), 0);
        uint256 before = a.balance; vm.prank(a); x.collect(a); assertApproxEqAbs(a.balance - before, 0.07 ether, 2);
        uint256 m = mkt.balance; x.payMarketing(); assertEq(mkt.balance - m, 0.03 ether);
        // later the same launch may pay the contract itself
        vm.deal(address(this), 1 ether); escrow.credit{value: 0.1 ether}(address(x)); x.poke(); assertEq(x.pot(), 0.07 ether);
    }
    function test_cannotTakeMoreThanTucked() public {
        tuck(a, M); vm.prank(a); vm.expectRevert(PimuCheeks.TooMuch.selector); c.untuck(M + 1); vm.prank(b); vm.expectRevert(PimuCheeks.TooMuch.selector); c.untuck(1);
    }
    function test_reentrancy() public {
        Thief t = new Thief(c, token); token.transfer(address(t), 20 * M); t.go(20 * M); vm.warp(block.timestamp + 2 hours); fill(); finish();
        uint256 owed = c.owedTo(address(t)); t.steal(); assertTrue(t.tried()); assertFalse(t.worked()); assertEq(address(t).balance, owed);
    }
    function testFuzz_splitIsFair(uint96 x, uint96 y, uint32 wait1, uint32 wait2, uint96 income) public {
        uint256 A = bound(x, 5 * M, 200 * M); uint256 B = bound(y, 1, 200 * M); uint256 w1 = bound(wait1, 0, 30 days); uint256 w2 = bound(wait2, 1 hours, 6 days);
        tuck(a, A); vm.warp(block.timestamp + w1); tuck(b, B); vm.warp(block.timestamp + w2);
        fees(bound(income, 0.5 ether, 1e5 ether)); c.poke(); uint256 pot = c.pot(); finish(); uint256 t2 = w2 + 10 minutes;
        uint256 W = A * (w1 + t2) + B * t2; uint256 ga = collect(a); uint256 gb = collect(b);
        assertLe(ga + gb, pot); assertApproxEqRel(ga, pot * (A * (w1 + t2)) / W, 1e9); assertApproxEqAbs(gb, pot * (B * t2) / W, 1e12);
    }
}
contract Thief {
    PimuCheeks c; Token t; bool public tried; bool public worked;
    constructor(PimuCheeks c_, Token t_) { c = c_; t = t_; }
    function go(uint256 x) external { t.approve(address(c), x); c.tuck(x); }
    function steal() external { c.collect(address(this)); }
    receive() external payable { if (!tried) { tried = true; try c.collect(address(this)) { worked = true; } catch {} try c.untuck(1) { worked = true; } catch {} } }
}

/// Random crowds, checked against a slow reference that loops over everyone.
contract Handler is Test {
    PimuCheeks public c; Token token; Escrow escrow; uint256 constant N = 6;
    uint256[N] public held; uint256[N] off; uint256[N] public due; uint256[N] public got; uint256 public income; uint256 seen; uint256 public last; uint256 public sneezed;
    constructor(PimuCheeks c_, Token t, Escrow e) { c = c_; token = t; escrow = e; last = block.timestamp; for (uint256 i; i < N; i++) { vm.prank(w(i)); t.approve(address(c_), type(uint256).max); } }
    function w(uint256 i) public pure returns (address) { return address(uint160(0x5000 + i)); }
    modifier mirror() { uint256 k = c.breath(); uint256 potBefore = c.pot(); uint256 r = c.reserved(); _; if (c.breath() > k) _mirror(potBefore, r); }
    mapping(uint256 => mapping(uint256 => uint256)) public burned; mapping(uint256 => uint256) public burnedAll; uint256 public fights;
    function _mirror(uint256, uint256 r) private {
        uint256 paid = c.reserved() - r; uint256 k = c.breath() - 1; if (burnedAll[k] > 0) { fights++; uint256 x = paid / 10; paid -= x; for (uint256 i; i < N; i++) due[i] += x * burned[k][i] / burnedAll[k]; } uint256 W; for (uint256 i; i < N; i++) W += held[i] * block.timestamp - off[i];
        for (uint256 i; i < N; i++) { due[i] += paid * (held[i] * block.timestamp - off[i]) / W; off[i] = held[i] * block.timestamp; }
        last = block.timestamp; sneezed++;
    }
    function minutesPass(uint256 s) public { vm.warp(block.timestamp + bound(s, 1, 4 minutes)); }
    function wait(uint256 s) public { vm.warp(block.timestamp + bound(s, 1, 2 hours)); }
    function longWait(uint256 s) public { vm.warp(block.timestamp + bound(s, 6 hours, 2 days)); }
    function trade(uint256 v) public { v = bound(v, 0, 2 ether); vm.deal(address(this), v); escrow.credit{value: v}(address(c)); income += v; }
    function gift(uint256 v) public { v = bound(v, 0, 0.1 ether); vm.deal(address(this), v); (bool ok,) = address(c).call{value: v}(""); require(ok); income += v; }
    function poke() public mirror { c.poke(); }
    function tuck(uint256 i, uint256 x) public { i %= N; poke(); uint256 bal = token.balanceOf(w(i)); if (bal == 0 || c.itchEnd() != 0) return; x = bound(x, 1, bal); vm.prank(w(i)); c.tuck(x); held[i] += x; off[i] += x * block.timestamp; }
    function untuck(uint256 i, uint256 x) public { i %= N; poke(); if (held[i] == 0) return; x = bound(x, 1, held[i]); vm.prank(w(i)); c.untuck(x); off[i] -= off[i] * x / held[i]; held[i] -= x; }
    function collect(uint256 i) public { i %= N; poke(); vm.prank(w(i)); got[i] += c.collect(w(i)); }
    function hold(uint256 i) public { i %= N; poke(); uint256 k = c.breath(); uint256 z = token.balanceOf(w(i)); vm.prank(w(i)); try c.holdItIn(type(uint256).max) { z -= token.balanceOf(w(i)); burned[k][i] += z; burnedAll[k] += z; } catch {} }
    function tickle(uint256 i) public { i %= N; poke(); uint256 k = c.breath(); uint256 z = token.balanceOf(w(i)); vm.prank(w(i)); try c.tickle(type(uint256).max) { z -= token.balanceOf(w(i)); burned[k][i] += z; burnedAll[k] += z; } catch {} }
    function marketing() public { c.payMarketing(); }
    function breakEscrow(bool b) public { escrow.setBroken(b); }
}
contract Invariants is Base {
    Handler h;
    function setUp() public override { super.setUp(); h = new Handler(c, token, escrow); for (uint256 i; i < 6; i++) token.transfer(h.w(i), 50 * M); targetContract(address(h)); }
    /// Every wei and every token is accounted for, always.
    function invariant_solvent() public view {
        assertGe(address(c).balance, c.pot() + c.reserved() + c.marketingOwed()); uint256 t; uint256 o;
        for (uint256 i; i < 6; i++) { t += h.held(i); o += c.owedTo(h.w(i)); assertEq(c.tuckedBy(h.w(i)), h.held(i)); }
        assertEq(token.balanceOf(address(c)), t); assertEq(c.tucked(), t); assertLe(o, c.reserved());
        assertEq(address(c).balance + address(escrow).balance + mkt.balance + _got(), h.income());
    }
    function _got() private view returns (uint256 g) { for (uint256 i; i < 6; i++) g += h.got(i); }
    function invariant_sameAsSlowReference() public view { for (uint256 i; i < 6; i++) assertApproxEqAbs(h.got(i) + c.owedTo(h.w(i)), h.due(i), 1e9); }
    function invariant_clockWithinLimits() public view { if (c.itchEnd() != 0) { assertLe(c.itchEnd(), c.itchLimit()); } assertLe(c.capacity(), 50 ether); assertGe(c.capacity(), 0.02 ether); }
    /// Anyone can always leave with everything.
    function afterInvariant() public { escrow.setBroken(true); for (uint256 i; i < 6; i++) { uint256 x = h.held(i); address u = h.w(i); uint256 before = token.balanceOf(u); vm.startPrank(u); if (x > 0) c.untuck(x); c.collect(u); vm.stopPrank(); assertEq(token.balanceOf(u), before + x); } assertEq(token.balanceOf(address(c)), 0); }
}
