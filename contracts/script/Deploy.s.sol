// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;
import {Script, console} from "forge-std/Script.sol";
import {PimuCheeks} from "../src/PimuCheeks.sol";

/// Pons v3 on Robinhood Chain (4663). Check both addresses against the Pons docs on the day.
contract Deploy is Script {
    address constant ESCROW = 0xBb7CfC31ce0f041D8C63C6A21d8C1076e29EE95C;
    address constant FACTORY = 0x134216dE473810945cD63d6c874e7a5c42E64ced;

    function run() external returns (PimuCheeks cheeks) {
        require(block.chainid == 4663, "wrong chain");
        require(ESCROW.code.length != 0 && FACTORY.code.length != 0, "Pons not found");
        vm.startBroadcast();
        cheeks = new PimuCheeks(ESCROW, FACTORY, vm.envAddress("MARKETING"), vm.envUint("MARKETING_BPS"));
        vm.stopBroadcast();
        console.log("Set this as the creator fee wallet on Pons:", address(cheeks));
    }
}
