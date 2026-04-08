const hre = require("hardhat");
const { keccak256, toUtf8Bytes } = require("ethers");

async function main() {
  const [, user1, provider1] = await hre.ethers.getSigners();
  const addresses = require("../frontend/src/contracts/addresses.json");

  const registry = await hre.ethers.getContractAt("ProviderRegistry", addresses.registry);
  const market = await hre.ethers.getContractAt("StorageMarket", addresses.market);

  await registry.connect(provider1).register(
    1000,
    10_000_000_000,
    { value: hre.ethers.parseEther("0.05") }
  );
  console.log("Provider registered:", provider1.address);

  const fileHash = keccak256(toUtf8Bytes("test-file-content"));
  await market.connect(user1).createDeal(fileHash, 1_000_000, 60, {
    value: hre.ethers.parseEther("0.01")
  });

  console.log("Deal #1 created by:", user1.address);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
