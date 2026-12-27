// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;
import {Test} from "forge-std/Test.sol";
import {PimuPacks} from "../src/PimuPacks.sol";
import {Token} from "./Mocks.sol";

/// Takes any 32 bytes as a signature, to play many draws.
contract Loose is PimuPacks {
    constructor(address t, address s) PimuPacks(t, s) {}
    function _valid(uint64, bytes calldata) internal pure override returns (bool) { return true; }
}

contract PacksTest is Test {
    uint256 constant K = 1e21; address a = address(0xA11); address b = address(0xB22); address dead = 0x000000000000000000000000000000000000dEaD;
    Token t; PimuPacks p; Loose l;
    // Published by drand's evmnet chain (04f1e906…c8c3).
    uint64 constant R = 10_000_000;
    bytes constant SIG = hex"2c7b65b5acfe55256910ca71cf0a0fa71ac34c2a1167f86a22930a03e70ebec00f7a530796e7ee38600b06da0390634a9b154e3eebc3b323dde2111e1c8ebdf3";
    bytes constant NEXT = hex"0d23588d3b2457cf1e7a823d0781c3cf67216f7e2500e0048dd82d88b5dbe6c5227d5ed98879a9abd1dda134cb4cc8240284429913029ce22de1a6aa9d548ea9";
    bytes constant LATE = hex"18d9288f127476217130bf5eea0b13792702f8ddf4fd536d7436aaaf8c62d39103dede31d786d4f7b7ce8bb281efad8f54aa0f252d5569cd1ba7148f32cff3aa";

    function setUp() public {
        t = new Token(); p = new PimuPacks(address(t), address(this)); l = new Loose(address(t), address(this));
        vm.warp(p.timeOf(R) - 15);
        PimuPacks[2] memory both = [p, PimuPacks(l)];
        for (uint256 i; i < 2; i++) { t.approve(address(both[i]), type(uint256).max); both[i].fund(100_000 * K); both[i].setSelling(true);
            vm.prank(a); t.approve(address(both[i]), type(uint256).max); }
        t.transfer(a, 100_000 * K);
    }
    function test_realDrandSignatures() public {
        p.prove(R, SIG); assertEq(p.randomness(R), 0x8b8535f192275f32bc8532d19f0465f25abc4cb762697236a29665bc5248aa6c);
        p.prove(R + 1, NEXT); assertEq(p.randomness(R + 1), 0x6dfeabe1216ebf621d2b04b3a42b4a6606caefaefd246dd494fe5280ad2ef1c9);
        p.prove(23602830, LATE); assertEq(p.randomness(23602830), 0x173122872c14f606c08f23147eb490effb60b6aec7880666bc411e13b9dbc24d);
        assertEq(p.latestProven(), 23602830);
    }
    function test_wrongSignatures() public {
        vm.expectRevert(PimuPacks.BadSignature.selector); p.prove(R, NEXT);
        vm.expectRevert(PimuPacks.BadSignature.selector); p.prove(R, hex"00");
        vm.expectRevert(PimuPacks.BadSignature.selector); p.prove(R, abi.encodePacked(SIG, hex"00"));
        vm.expectRevert(PimuPacks.BadSignature.selector); p.prove(R, new bytes(64));
        bytes memory bent = SIG; bent[63] = 0xf4; vm.expectRevert(PimuPacks.BadSignature.selector); p.prove(R, bent);
        // the same point written with a larger number must not give a second randomness
        uint256 N = 21888242871839275222246405745257275088696311157297823662689037894645226208583;
        (uint256 x, uint256 y) = abi.decode(SIG, (uint256, uint256));
        (bool ok,) = address(p).call(abi.encodeCall(p.prove, (R, abi.encode(x + N, y)))); assertFalse(ok);
        (ok,) = address(p).call(abi.encodeCall(p.prove, (R, abi.encode(x, y + N)))); assertFalse(ok);
        (ok,) = address(p).call(abi.encodeCall(p.prove, (R, abi.encode(x, N - y)))); assertFalse(ok);
    }
    function test_wholeStoryWithRealBeacon() public {
        vm.prank(a); uint256 id = p.buy(100 * K); (, uint64 beacon,,) = p.packs(id); assertEq(beacon, R);
        vm.expectRevert(PimuPacks.NotProven.selector); p.open(id);
        uint256 before = t.balanceOf(a); uint256 stock = p.stock(); vm.prank(b); uint256 prize = p.proveAndOpen(id, SIG);
        assertEq(t.balanceOf(a), before + prize); assertEq(t.balanceOf(b), K); assertEq(t.balanceOf(dead), 9 * K);
        assertEq(p.stock(), stock - prize - 10 * K); assertEq(p.reserved(), 0); assertEq(t.balanceOf(address(p)), p.stock());
        vm.expectRevert(PimuPacks.AlreadyDone.selector); p.open(id);
    }
    function test_oddsAddUpTo896() public view {
        (uint256[4] memory so, uint256[4] memory sm) = p.smallOdds(); (uint256[5] memory bo, uint256[5] memory bm) = p.bigOdds();
        uint256 s; uint256 e; for (uint256 i; i < 4; i++) { s += so[i]; e += so[i] * sm[i]; } assertEq(s, 1e6);
        uint256 q; uint256 f; for (uint256 i; i < 5; i++) { q += bo[i]; f += bo[i] * bm[i]; } assertEq(q, 1e6);
        assertEq((4 * e + f) * 1000 / (5 * 100 * 1e6), 896); assertEq((4 * sm[3] + bm[4]) * 10_000 / 500, p.BEST_PRIZE_BPS());
    }
    function test_drawFollowsTheOdds() public view {
        uint256 sum; uint256 up; uint256[5] memory big; uint256 n = 20_000;
        for (uint256 i; i < n; i++) { uint256[5] memory m = p.draw(keccak256(abi.encode(i)), i); uint256 x = m[0] + m[1] + m[2] + m[3] + m[4]; sum += x; if (x >= 500) up++;
            big[m[4] == 150 ? 0 : m[4] == 200 ? 1 : m[4] == 400 ? 2 : m[4] == 1000 ? 3 : 4]++; }
        assertApproxEqRel(sum, n * 448, 0.03e18); assertApproxEqRel(big[0], n * 68 / 100, 0.02e18); assertApproxEqRel(big[2], n * 8 / 100, 0.08e18); assertGt(big[3], 0);
        assertLt(up, n / 3);
    }
    function test_beaconIsAlwaysInTheFuture(uint32 dt) public view {
        uint256 now_ = 1_800_000_000 + uint256(dt); uint64 r = p.beaconAfter(now_ + 15); assertGe(p.timeOf(r), now_ + 15); assertLt(p.timeOf(r), now_ + 18);
    }
    function test_cannotSellMoreThanItCanPay() public {
        uint256 max = p.maxPrice(); vm.startPrank(a); vm.expectRevert(PimuPacks.NotEnoughStock.selector); p.buy(max + 1e18); p.buy(max); assertLe(p.reserved(), p.stock());
        vm.expectRevert(PimuPacks.NotEnoughStock.selector); p.buy(10 * K); vm.expectRevert(PimuPacks.TooSmall.selector); p.buy(1);
    }
    function test_sellerCanOnlyStopAndBurn() public {
        vm.prank(a); uint256 id = p.buy(100 * K); vm.prank(a); vm.expectRevert(PimuPacks.NotYours.selector); p.setSelling(false);
        vm.expectRevert(PimuPacks.StillSelling.selector); p.burnFreeStock(); p.setSelling(false);
        vm.prank(a); vm.expectRevert(PimuPacks.NotSelling.selector); p.buy(100 * K); uint256 mine = t.balanceOf(address(this));
        vm.prank(a); vm.expectRevert(PimuPacks.NotYours.selector); p.burnFreeStock();
        p.burnFreeStock(); assertEq(t.balanceOf(address(this)), mine); assertEq(p.stock(), p.reserved()); p.proveAndOpen(id, SIG); // still pays
    }
    function test_refundOnlyWhenDrandIsDead() public {
        vm.prank(a); uint256 id = p.buy(100 * K); vm.expectRevert(PimuPacks.TooEarly.selector); p.refund(id);
        vm.warp(block.timestamp + 31 days); uint256 snap = vm.snapshotState(); uint256 before = t.balanceOf(a); p.refund(id); assertEq(t.balanceOf(a), before + 100 * K); assertEq(p.reserved(), 0);
        vm.expectRevert(PimuPacks.AlreadyDone.selector); p.refund(id); p.prove(R, SIG); vm.expectRevert(PimuPacks.AlreadyDone.selector); p.open(id);
        vm.revertToState(snap); p.prove(R + 1, NEXT); vm.expectRevert(PimuPacks.DrandIsAlive.selector); p.refund(id); p.proveAndOpen(id, SIG); // a loser cannot wait for a refund
    }
    function testFuzz_alwaysSolvent(uint256 seed) public {
        uint256[] memory ids = new uint256[](40); uint256 n; uint256 supply = t.balanceOf(address(l));
        for (uint256 i; i < 40; i++) {
            uint256 r = uint256(keccak256(abi.encode(seed, i))); vm.warp(block.timestamp + r % 60); uint256 max = l.maxPrice();
            if (max >= 10 * K && t.balanceOf(a) >= max) { vm.prank(a); ids[n++] = l.buy(10 * K + r % (max - 10 * K + 1)); }
            if (r % 3 != 0 && n > 0) { uint256 id = ids[--n]; (, uint64 beacon,,) = l.packs(id); l.prove(beacon, abi.encode(r)); l.open(id); }
            assertEq(t.balanceOf(address(l)), l.stock()); assertLe(l.reserved(), l.stock());
        }
        while (n > 0) { uint256 id = ids[--n]; (, uint64 beacon,,) = l.packs(id); l.prove(beacon, abi.encode(seed, n)); l.open(id); }
        assertEq(l.reserved(), 0); assertEq(t.balanceOf(address(l)), l.stock()); supply;
    }
}
