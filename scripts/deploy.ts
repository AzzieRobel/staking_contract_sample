import ethers from "ethers"

async function main() {
    const MyToken = await ethers.getContractFactory("StakingContract");
    const token = await MyToken.deploy(ethers.utils.parseEther('1000000'));
    await token.deployed();
    console.log("Token deployed to:", token.address);

    const StakingContract = await ethers.getContractFactory("StakingContract");
    const stakingContract = await StakingContract.deploy(token.address);
    await stakingContract.deployed();
    console.log("Staking contract deployed to:", stakingContract.address);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
