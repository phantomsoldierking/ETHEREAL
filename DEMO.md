# ETHEREAL Demo Guide

This guide gets you from zero to a working demo, locally and on Sepolia.

## 1) Local Demo (recommended first)

Open 3 terminals in the project root.

### Terminal A: local chain

```bash
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm run node
```

Keep this running.

### Terminal B: deploy and seed contracts

```bash
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm install
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm run compile
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm run abis:sync
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm run deploy:local
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm run seed:local
```

This writes deployed addresses to:

- `frontend/src/contracts/addresses.json`

### Terminal C: start frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## 2) MetaMask for local demo

- Add network:
  - RPC URL: `http://127.0.0.1:8545`
  - Chain ID: `31337`
  - Currency: `ETH`
- Import one test account from hardhat node output.
- Use another imported account for provider actions.

## 3) Demo Script (what to show)

1. Connect wallet as `USER`.
2. Create a deal with a small file, short duration, and small ETH amount.
3. Switch/import provider wallet.
4. Switch role to `PROVIDER`, register provider, accept open deal.
5. After duration, submit proof hash.
6. Show completed status and provider payout path.

## 4) Sepolia Deployment

Create `.env` at repo root:

```bash
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
DEPLOYER_PRIVATE_KEY=0x_your_private_key
ETHERSCAN_API_KEY=your_etherscan_key
VITE_WALLETCONNECT_PROJECT_ID=your_walletconnect_id
VITE_PINATA_JWT=your_pinata_jwt
VITE_PINATA_SIGNED_URL=optional_presigned_upload_url
```

For frontend runtime variables, also copy the VITE keys into `frontend/.env` (Vite reads env from the frontend directory).

Then run:

```bash
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm run compile
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm run abis:sync
XDG_CONFIG_HOME=/tmp XDG_DATA_HOME=/tmp XDG_CACHE_HOME=/tmp HARDHAT_DISABLE_TELEMETRY=true npm run deploy:sepolia
```

Verify contracts:

```bash
npx hardhat verify --network sepolia <REGISTRY_ADDRESS>
npx hardhat verify --network sepolia <MARKET_ADDRESS> <REGISTRY_ADDRESS> <DEPLOYER_ADDRESS>
npx hardhat verify --network sepolia <DEAL_MANAGER_ADDRESS> <MARKET_ADDRESS>
```

## 5) Build frontend for demo host

```bash
cd frontend
npm run build
```

Use `frontend/dist` with your hosting provider.
