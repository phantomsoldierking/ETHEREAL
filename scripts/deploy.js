const hre = require("hardhat");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const Registry = await hre.ethers.getContractFactory("ProviderRegistry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();
  const registryAddr = await registry.getAddress();
  console.log("ProviderRegistry:", registryAddr);

  const Market = await hre.ethers.getContractFactory("StorageMarket");
  const market = await Market.deploy(registryAddr, deployer.address);
  await market.waitForDeployment();
  const marketAddr = await market.getAddress();
  console.log("StorageMarket:", marketAddr);

  const DealManager = await hre.ethers.getContractFactory("DealManager");
  const dealManager = await DealManager.deploy(marketAddr);
  await dealManager.waitForDeployment();
  const dealManagerAddr = await dealManager.getAddress();
  console.log("DealManager:", dealManagerAddr);

  await registry.setMarket(marketAddr);
  console.log("Registry authorized market.");

  const addresses = {
    registry: registryAddr,
    market: marketAddr,
    dealManager: dealManagerAddr,
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString()
  };

  const outPath = path.join(__dirname, "../frontend/src/contracts/addresses.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(addresses, null, 2));
  console.log("Addresses saved to frontend/src/contracts/addresses.json");

  // Keep frontend ABI files synchronized with current contract artifacts.
  execSync("node scripts/export-abis.js", { stdio: "inherit" });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
