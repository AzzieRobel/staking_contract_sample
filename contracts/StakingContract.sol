// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IERC20 {
    function transferFrom(
        address sender,
        address recipient,
        uint256 amount
    ) external returns (bool);

    function transfer(
        address recipient,
        uint256 amount
    ) external returns (bool);
}

contract SimpleStaking {
    IERC20 public stakingToken;
    uint256 public constant rewardRatePerYear = 10;

    struct Staker {
        uint256 amount;
        uint256 startTime;
    }

    mapping(address => Staker) public stakes;

    constructor(address _tokenAddress) {
        stakingToken = IERC20(_tokenAddress);
    }

    function stake(uint256 _amount) external {
        require(_amount > 0, "Cannot stake 0");

        stakingToken.transferFrom(msg.sender, address(this), _amount);

        Staker storage userStake = stakes[msg.sender];

        userStake.amount += _amount;
        userStake.startTime = block.timestamp;
    }

    function calculateReward(address _user) public view returns (uint256) {
        Staker memory userStake = stakes[_user];
        if (userStake.amount == 0) return 0;

        uint256 timeStaked = block.timestamp - userStake.startTime;
        uint256 reward = (userStake.amount * rewardRatePerYear * timeStaked) /
            (365 days * 100);
        return reward;
    }

    function getReward(address _user) external returns (uint256) {
        Staker storage userStake = stakes[_user];

        uint256 reward = calculateReward(msg.sender);
        userStake.startTime = block.timestamp;
        return reward;
    }

    function unStake() external {
        Staker storage userStake = stakes[msg.sender];
        require(userStake.amount == 0, "Nothing staked");

        uint256 reward = calculateReward(msg.sender);
        uint256 totalAmount = userStake.amount + reward;

        userStake.amount = 0;
        userStake.startTime = 0;

        stakingToken.transfer(msg.sender, totalAmount);
    }
}
