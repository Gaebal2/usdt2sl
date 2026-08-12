// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transferFrom(address from, address to, uint256 value) external returns (bool);
    function transfer(address to, uint256 value) external returns (bool);
}

/// @notice Minimal single-asset HTLC reference implementation. Not audited; do not deploy with real funds.
contract SlUsdtHtlc {
    IERC20 public immutable usdt;
    struct Lock { address sender; address recipient; uint256 amount; uint64 refundTime; bytes32 hashlock; bool spent; }
    mapping(bytes32 => Lock) public locks;
    event Locked(bytes32 indexed id, address indexed sender, address indexed recipient, uint256 amount, bytes32 hashlock, uint64 refundTime);
    event Claimed(bytes32 indexed id, bytes32 secret);
    event Refunded(bytes32 indexed id);

    constructor(address usdtAddress) { require(usdtAddress != address(0), "zero token"); usdt = IERC20(usdtAddress); }

    function lock(bytes32 id, address recipient, uint256 amount, bytes32 hashlock, uint64 refundTime) external {
        require(locks[id].sender == address(0) && recipient != address(0), "invalid lock");
        require(amount > 0 && refundTime > block.timestamp, "invalid terms");
        locks[id] = Lock(msg.sender, recipient, amount, refundTime, hashlock, false);
        require(usdt.transferFrom(msg.sender, address(this), amount), "transfer failed");
        emit Locked(id, msg.sender, recipient, amount, hashlock, refundTime);
    }

    function claim(bytes32 id, bytes32 secret) external {
        Lock storage item = locks[id];
        require(msg.sender == item.recipient && !item.spent, "not claimable");
        require(sha256(abi.encodePacked(secret)) == item.hashlock, "bad secret");
        item.spent = true;
        require(usdt.transfer(item.recipient, item.amount), "transfer failed");
        emit Claimed(id, secret);
    }

    function refund(bytes32 id) external {
        Lock storage item = locks[id];
        require(msg.sender == item.sender && !item.spent && block.timestamp >= item.refundTime, "not refundable");
        item.spent = true;
        require(usdt.transfer(item.sender, item.amount), "transfer failed");
        emit Refunded(id);
    }
}
