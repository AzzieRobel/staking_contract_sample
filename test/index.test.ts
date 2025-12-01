import { expect } from "chai";
import { ethers } from "hardhat";
import { Contract } from "ethers";

describe("SimpleStaking", () => {
    let staking: Contract;
    let token: Contract;
    let owner: any;
    let user: any;

    beforeEach(async () => {
        [owner, user] = await ethers.getSigners();

        const Token = await ethers.getContractFactory("MockERC20");
        token = await Token.deploy("Test Token", "TTK", 18, ethers.parseEther("1000000"));
        await token.deployed();

        const Staking = await ethers.getContractFactory("SimpleStaking");
        staking = await Staking.deploy(token.address);
        await staking.deployed();

        // Send tokens to user and approve
        await token.transfer(user.address, ethers.parseEther("1000"));
        await token.connect(user).approve(staking.address, ethers.parseEther("1000"));
    });

    it("should stake tokens", async () => {
        await staking.connect(user).stake(ethers.parseEther("100"));

        const stake = await staking.stakes(user.address);
        expect(stake.amount).to.equal(ethers.parseEther("100"));
    });

    it("should not allow double staking", async () => {
        await staking.connect(user).stake(ethers.parseEther("100"));
        await expect(
            staking.connect(user).stake(ethers.parseEther("100"))
        ).to.be.revertedWith("Already staked. Withdraw first.");
    });

    it("should calculate rewards correctly", async () => {
        const stakeAmount = ethers.parseEther("100");
        await staking.connect(user).stake(stakeAmount);

        // Simulate time passing
        const SECONDS_IN_YEAR = 365 * 24 * 60 * 60;
        await ethers.provider.send("evm_increaseTime", [SECONDS_IN_YEAR]);
        await ethers.provider.send("evm_mine", []);

        const reward = await staking.calculateReward(user.address);
        // 10% of 100 = 10 tokens
        expect(reward).to.equal(ethers.parseEther("10"));
    });

    it("should withdraw staked tokens with reward", async () => {
        const stakeAmount = ethers.parseEther("100");
        await staking.connect(user).stake(stakeAmount);

        await ethers.provider.send("evm_increaseTime", [365 * 24 * 60 * 60]);
        await ethers.provider.send("evm_mine", []);

        await staking.connect(user).withdraw();

        const userBalance = await token.balanceOf(user.address);
        // 1000 initial - 100 staked + 110 after withdrawal
        expect(userBalance).to.be.closeTo(ethers.parseEther("1010"), ethers.parseEther("0.001"));

        const stake = await staking.stakes(user.address);
        expect(stake.amount).to.equal(0);
    });
});
