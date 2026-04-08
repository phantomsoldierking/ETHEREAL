const fs = require("fs");
const path = require("path");

const contracts = [
  "ProviderRegistry",
  "StorageMarket",
  "DealManager"
];

function main() {
  const outDir = path.join(__dirname, "../frontend/src/abis");
  fs.mkdirSync(outDir, { recursive: true });

  for (const name of contracts) {
    const artifactPath = path.join(
      __dirname,
      `../artifacts/contracts/${name}.sol/${name}.json`
    );

    if (!fs.existsSync(artifactPath)) {
      throw new Error(
        `Artifact not found for ${name}. Compile contracts first: ${artifactPath}`
      );
    }

    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    const abiOutPath = path.join(outDir, `${name}.json`);
    fs.writeFileSync(abiOutPath, JSON.stringify(artifact.abi, null, 2));
    console.log(`ABI exported: ${abiOutPath}`);
  }
}

main();
