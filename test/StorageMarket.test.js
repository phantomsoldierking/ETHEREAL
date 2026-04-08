const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("StorageMarket", function () {
  let market;
  let registry;
  let dealManager;
  let deployer;
  let user;
  let provider;

  beforeEach(async function () {
    [deployer, user, provider] = await ethers.getSigners();

    const Registry = await ethers.getContractFactory("ProviderRegistry");
    registry = await Registry.deploy();

    const Market = await ethers.getContractFactory("StorageMarket");
    market = await Market.deploy(await registry.getAddress(), deployer.address);

    const DealManager = await ethers.getContractFactory("DealManager");
    dealManager = await DealManager.deploy(await market.getAddress());

    await registry.setMarket(await market.getAddress());

    await registry.connect(provider).register(1000, 1_000_000_000, {
      value: ethers.parseEther("0.05")
    });
  });

  it("user creates deal and emits DealCreated", async function () {
    const fileHash = ethers.keccak256(ethers.toUtf8Bytes("hello"));

    await expect(
      market.connect(user).createDeal(fileHash, 1000, 60, {
        value: ethers.parseEther("0.01")
      })
    ).to.emit(market, "DealCreated");

    const deal = await market.deals(1);
    expect(deal.user).to.equal(user.address);
    expect(deal.status).to.equal(0);
  });

  it("full lifecycle: create -> accept -> proof -> complete", async function () {
    const fileHash = ethers.keccak256(ethers.toUtf8Bytes("storage content"));

    await market.connect(user).createDeal(fileHash, 1000, 60, {
      value: ethers.parseEther("0.05")
    });

    await market.connect(provider).acceptDeal(1);

    await ethers.provider.send("evm_increaseTime", [61]);
    await ethers.provider.send("evm_mine");

    await expect(market.connect(provider).submitProof(1, fileHash)).to.emit(market, "DealCompleted");

    const deal = await market.deals(1);
    expect(deal.status).to.equal(2);

    const p = await registry.providers(provider.address);
    expect(p.reputation).to.equal(1);
  });

  it("user cancels open deal", async function () {
    const fileHash = ethers.keccak256(ethers.toUtf8Bytes("cancel me"));

    await market.connect(user).createDeal(fileHash, 1000, 60, {
      value: ethers.parseEther("0.01")
    });

    await expect(market.connect(user).cancelDeal(1)).to.emit(market, "DealCancelled");

    const deal = await market.deals(1);
    expect(deal.status).to.equal(4);
  });

  it("proof with wrong hash reverts", async function () {
    const fileHash = ethers.keccak256(ethers.toUtf8Bytes("real content"));
    const fakeHash = ethers.keccak256(ethers.toUtf8Bytes("fake content"));

    await market.connect(user).createDeal(fileHash, 1000, 60, {
      value: ethers.parseEther("0.01")
    });

    await market.connect(provider).acceptDeal(1);

    await ethers.provider.send("evm_increaseTime", [61]);
    await ethers.provider.send("evm_mine");

    await expect(market.connect(provider).submitProof(1, fakeHash)).to.be.revertedWith(
      "Hash mismatch: proof invalid"
    );
  });

  it("provider gets slashed on reported failure", async function () {
    const fileHash = ethers.keccak256(ethers.toUtf8Bytes("stored"));

    await market.connect(user).createDeal(fileHash, 1000, 10, {
      value: ethers.parseEther("0.01")
    });

    await market.connect(provider).acceptDeal(1);

    await ethers.provider.send("evm_increaseTime", [10 + 86400 + 1]);
    await ethers.provider.send("evm_mine");

    const stakeBefore = (await registry.providers(provider.address)).stakeAmount;
    await expect(market.connect(user).reportFailure(1)).to.emit(market, "DealFailed");
    const stakeAfter = (await registry.providers(provider.address)).stakeAmount;

    expect(stakeAfter).to.be.lt(stakeBefore);
  });

  it("deal manager returns open deals", async function () {
    const hash1 = ethers.keccak256(ethers.toUtf8Bytes("one"));
    const hash2 = ethers.keccak256(ethers.toUtf8Bytes("two"));

    await market.connect(user).createDeal(hash1, 1000, 60, {
      value: ethers.parseEther("0.01")
    });
    await market.connect(user).createDeal(hash2, 1000, 60, {
      value: ethers.parseEther("0.01")
    });

    await market.connect(provider).acceptDeal(1);

    const openDeals = await dealManager.getOpenDealIds();
    expect(openDeals.map(Number)).to.deep.equal([2]);
  });
});
