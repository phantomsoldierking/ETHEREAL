const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DealManager", function () {
  it("reads user and provider deal ids from market", async function () {
    const [deployer, user, provider] = await ethers.getSigners();

    const Registry = await ethers.getContractFactory("ProviderRegistry");
    const registry = await Registry.deploy();

    const Market = await ethers.getContractFactory("StorageMarket");
    const market = await Market.deploy(await registry.getAddress(), deployer.address);

    await registry.setMarket(await market.getAddress());

    await registry.connect(provider).register(1000, 1_000_000_000, {
      value: ethers.parseEther("0.05")
    });

    const DealManager = await ethers.getContractFactory("DealManager");
    const dealManager = await DealManager.deploy(await market.getAddress());

    const fileHash = ethers.keccak256(ethers.toUtf8Bytes("abc"));
    await market.connect(user).createDeal(fileHash, 1000, 60, {
      value: ethers.parseEther("0.01")
    });

    await market.connect(provider).acceptDeal(1);

    const userDeals = await dealManager.getDealsForUser(user.address);
    const providerDeals = await dealManager.getDealsForProvider(provider.address);

    expect(userDeals.map(Number)).to.deep.equal([1]);
    expect(providerDeals.map(Number)).to.deep.equal([1]);
  });
});
