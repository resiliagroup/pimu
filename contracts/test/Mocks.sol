// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;
import {IPonsLaunchFactory} from "../src/PimuCheeks.sol";
contract Token {
    mapping(address => uint256) public balanceOf; mapping(address => mapping(address => uint256)) public allowance; uint256 public totalSupply;
    constructor() { balanceOf[msg.sender] = totalSupply = 1e27; }
    function approve(address s, uint256 v) external returns (bool) { allowance[msg.sender][s] = v; return true; }
    function transfer(address to, uint256 v) external returns (bool) { balanceOf[msg.sender] -= v; balanceOf[to] += v; return true; }
    function transferFrom(address f, address to, uint256 v) external returns (bool) { if (allowance[f][msg.sender] != type(uint256).max) allowance[f][msg.sender] -= v; balanceOf[f] -= v; balanceOf[to] += v; return true; }
}
/// Same surface as the documented escrow: credits per recipient, claim() pays the caller with a plain call.
contract Escrow {
    mapping(address => uint256) public balanceOf; bool public broken;
    function credit(address to) external payable { balanceOf[to] += msg.value; }
    function setBroken(bool b) external { broken = b; }
    function claim() external { require(!broken, "broken"); uint256 v = balanceOf[msg.sender]; require(v > 0, "nothing"); balanceOf[msg.sender] = 0; (bool ok,) = msg.sender.call{value: v}(""); require(ok, "rejected"); }
}
contract Factory {
    mapping(address => IPonsLaunchFactory.LaunchedToken) internal l;
    function set(address t, address r, address pair) external { l[t].token = t; l[t].creatorFeeRecipient = r; l[t].pairToken = pair; l[t].exists = true; }
    function getLaunchedToken(address t) external view returns (IPonsLaunchFactory.LaunchedToken memory) { return l[t]; }
}
