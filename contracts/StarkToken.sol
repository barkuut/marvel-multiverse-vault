// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title StarkToken (STARK): currency of the Marvel Multiverse Vault
/// @notice ERC-20 token with a once-a-day faucet. 18 decimals, so `1 ether` = 1 STARK.
contract StarkToken is ERC20, Ownable {
    uint256 public constant COOLDOWN = 24 hours;
    uint256 public constant INITIAL_SUPPLY = 1_000_000 ether;

    uint256 public faucetAmount = 100 ether;
    mapping(address user => uint256 timestamp) public lastClaim;

    event FaucetClaimed(address indexed user, uint256 amount);
    event FaucetAmountUpdated(uint256 amount);

    constructor() ERC20("StarkToken", "STARK") Ownable(msg.sender) {
        _mint(msg.sender, INITIAL_SUPPLY);
    }

    /// @notice Mint free STARK to the caller, once every 24 hours.
    function claimFaucet() external {
        require(timeUntilNextClaim(msg.sender) == 0, "Faucet cooldown active");
        lastClaim[msg.sender] = block.timestamp;
        _mint(msg.sender, faucetAmount);
        emit FaucetClaimed(msg.sender, faucetAmount);
    }

    /// @notice Seconds until `user` can claim again. 0 means ready now.
    function timeUntilNextClaim(address user) public view returns (uint256) {
        if (lastClaim[user] == 0) return 0;
        uint256 readyAt = lastClaim[user] + COOLDOWN;
        return block.timestamp >= readyAt ? 0 : readyAt - block.timestamp;
    }

    /// @notice Owner changes how much STARK one faucet claim gives.
    function setFaucetAmount(uint256 amount) external onlyOwner {
        require(amount > 0, "Amount must be above zero");
        faucetAmount = amount;
        emit FaucetAmountUpdated(amount);
    }
}
