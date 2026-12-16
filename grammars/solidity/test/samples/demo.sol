// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "./interfaces/IERC20.sol";

/// @title A simple vault for one token
/// @notice Holds deposits and pays them back with a fee
contract Vault is Ownable(msg.sender) {
    using SafeTransfer for IERC20;

    error InsufficientBalance(uint256 available, uint256 requested);
    event Deposited(address indexed user, uint256 amount);

    IERC20 public immutable token;
    uint16 public constant FEE_BPS = 30;
    mapping(address user => uint256 balance) private balances;

    constructor(IERC20 token_) payable {
        token = token_;
    }

    /// @param amount The number of tokens to deposit
    function deposit(uint256 amount) external {
        token.safeTransferFrom(msg.sender, address(this), amount);
        balances[msg.sender] += amount;
        emit Deposited(msg.sender, amount);
    }

    function withdraw(uint256 amount) external returns (uint256 paid) {
        uint256 balance = balances[msg.sender];
        if (balance < amount) revert InsufficientBalance(balance, amount);
        unchecked {
            balances[msg.sender] = balance - amount;
        }
        paid = amount - (amount * FEE_BPS) / 10_000;
        token.safeTransfer(msg.sender, paid);
    }

    function slotOf(address user) public pure returns (bytes32 slot) {
        assembly ("memory-safe") {
            mstore(0x00, user)
            mstore(0x20, balances.slot)
            slot := keccak256(0x00, 0x40)
        }
    }
}
