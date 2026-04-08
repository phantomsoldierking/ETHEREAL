const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ProviderRegistry", function () {
  let registry;
  let owner;
  let provider;
  let other;

  beforeEach(async function () {
    [owner, provider, other] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("ProviderRegistry");
    registry = await Registry.deploy();
  });

  it("registers provider with stake", async function () {
    await expect(
      registry.connect(provider).register(1000, 1_000_000, {
        value: ethers.parseEther("0.05")
      })
    ).to.emit(registry, "ProviderRegistered");

    const p = await registry.providers(provider.address);
    expect(p.active).to.equal(true);
    expect(p.stakeAmount).to.equal(ethers.parseEther("0.05"));
  });

  it("only owner can set market once", async function () {
    await expect(registry.connect(other).setMarket(other.address)).to.be.reverted;
    await registry.setMarket(other.address);
    await expect(registry.setMarket(provider.address)).to.be.revertedWith("Already set");
  });

  it("only market can slash", async function () {
    await registry.connect(provider).register(1000, 1_000_000, {
      value: ethers.parseEther("0.05")
    });

    await registry.setMarket(owner.address);

    await expect(
      registry.connect(provider).slash(provider.address, ethers.parseEther("0.01"))
    ).to.be.revertedWith("Not authorized");

    await registry.slash(provider.address, ethers.parseEther("0.01"));
    const p = await registry.providers(provider.address);
    expect(p.stakeAmount).to.equal(ethers.parseEther("0.04"));
  });
});
