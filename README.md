# ETHEREAL

Decentralized storage marketplace built on Ethereum.

ETHEREAL lets users pay for storage deals in ETH, providers stake and accept deals, and smart contracts enforce escrow and settlement with proof checks.

## Table of Contents

1. [Project Goals](#project-goals)
2. [Architecture](#architecture)
3. [Core Smart Contracts](#core-smart-contracts)
4. [Frontend Architecture](#frontend-architecture)
5. [Encrypted File Workflow](#encrypted-file-workflow)
6. [Deal Lifecycle](#deal-lifecycle)
7. [Repository Structure](#repository-structure)
8. [Local Development](#local-development)
9. [Deployment](#deployment)
10. [Environment Variables](#environment-variables)
11. [Scripts Reference](#scripts-reference)
12. [Testing](#testing)
13. [Security Notes](#security-notes)
14. [Troubleshooting](#troubleshooting)
15. [Future Improvements](#future-improvements)

## Architecture

![alt text](image.png)

## Project Goals

ETHEREAL is designed to provide:

- On-chain escrow for storage payments.
- Provider staking and slashing incentives.
- Hash-based proof submission for payout.
- Wallet-native web interface for users and providers.
- Encrypted client-side uploads for privacy.

## Architecture

### High-level

- **Frontend**: React + Vite + Wagmi + Viem + RainbowKit
- **Contracts**: Solidity + Hardhat
- **Storage**: Pinata/IPFS (encrypted file bytes)
- **Settlement**: Ethereum smart contracts as source of truth

### Layers

1. **User layer**: create/cancel deals, upload encrypted file, track deals.
2. **Provider layer**: register stake/capacity, accept deals, submit proof hash.
3. **Contract layer**: escrow, lifecycle transitions, payouts, slashing.
4. **IPFS layer**: encrypted blob storage referenced by CID.

## Core Smart Contracts

### 1) ProviderRegistry

File: `contracts/ProviderRegistry.sol`

Responsibilities:

- Provider registration with minimum ETH stake.
- Capacity and pricing updates.
- Track active status and reputation.
- Slash provider stake when instructed by market.

Key fields:

- `stakeAmount`
- `pricePerBytePerSec`
- `availableBytes`
- `active`
- `reputation`

### 2) StorageMarket

File: `contracts/StorageMarket.sol`

Responsibilities:

- Create deal and lock ETH escrow.
- Allow provider acceptance.
- Verify post-duration proof hash.
- Release payout + platform fee on success.
- Allow user cancellation while open.
- Allow user failure report after grace period and slash provider.

Core concepts:

- `DealStatus`: `Open`, `Active`, `Completed`, `Failed`, `Cancelled`
- `PLATFORM_FEE_BPS`
- `GRACE_PERIOD`

### 3) DealManager

File: `contracts/DealManager.sol`

Read-focused helper contract:

- Retrieve deal details.
- Retrieve deal ids for user/provider.
- Compute open deal ids.

### Interfaces

- `contracts/interfaces/IProviderRegistry.sol`
- `contracts/interfaces/IStorageMarket.sol`

Used to keep integrations explicit and safer.

## Frontend Architecture

Frontend root: `frontend/`

### App shell and UI

- `src/App.jsx`: main page flow, landing sections, portal area.
- `src/components/Layout.jsx`: ambient background layers + shell.
- `src/styles/cyberpunk.css`: complete visual system (theme, components, responsive).

### Wallet and role UX

- `src/components/WalletConnect.jsx`

Features:

- RainbowKit connect button
- wallet summary HUD
- role switch (User/Provider)

### User views

- `src/components/UserDashboard.jsx`
- `src/components/NewDealModal.jsx`
- `src/components/UploadedFilesVault.jsx`

Capabilities:

- Create deal
- Encrypt + upload file to IPFS
- View personal deals
- View uploaded encrypted files list and decrypt/download

### Provider views

- `src/components/ProviderDashboard.jsx`

Capabilities:

- Register provider with stake
- View open deals
- Accept deals
- Submit proof hash

### Deal presentation

- `src/components/DealCard.jsx`

Shows:

- status, size, duration, price
- contextual actions by role and status
- progress bar for active deals

### Error containment

- `src/components/AppErrorBoundary.jsx`

Prevents blank-page failure by showing runtime fallback panel if connected portal rendering throws.

### Blockchain hooks

- `src/hooks/useStorageMarket.js`
- `src/hooks/useProviderRegistry.js`
- `src/hooks/useDealManager.js`

These encapsulate contract reads/writes through Wagmi.

## Encrypted File Workflow

### Why encryption is done client-side

Files are encrypted in browser before upload, so raw bytes are not sent to IPFS.

### Crypto implementation

File: `frontend/src/utils/crypto.js`

Algorithm details:

- Symmetric cipher: `AES-GCM` (256-bit)
- Key derivation: `PBKDF2-SHA256`
- Per-file random values:
  - `salt` (16 bytes)
  - `iv` (12 bytes)
- Iterations: `250000`

### Upload implementation

File: `frontend/src/utils/ipfs.js`

Order of upload strategies:

1. `VITE_PINATA_SIGNED_URL` (if set)
2. Pinata v3 uploads endpoint
3. Legacy pin endpoint fallback

Also includes IPFS fetch helper for encrypted bytes retrieval.

### Metadata tracking

File: `frontend/src/utils/uploadedFilesStore.js`

Stores per-upload metadata in localStorage for demo UX:

- CID
- owner wallet
- timestamp
- encryption metadata (salt/iv/iterations/original filename/type/size)

Note: this is local-browser persistence, not global indexing.

## Deal Lifecycle

1. User selects file.
2. Frontend encrypts file with passphrase.
3. Encrypted file uploads to IPFS; CID returned.
4. User creates deal on-chain (hash from encrypted file bytes).
5. Provider accepts deal.
6. After duration, provider submits hash proof.
7. On match, contract pays provider and fee receiver.
8. If provider fails and grace expires, user can report failure and trigger slash/refund.

## Repository Structure

```text
.
├── contracts/
│   ├── ProviderRegistry.sol
│   ├── StorageMarket.sol
│   ├── DealManager.sol
│   └── interfaces/
├── scripts/
│   ├── deploy.js
│   ├── seed.js
│   └── export-abis.js
├── test/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── abis/
│   │   └── contracts/addresses.json
│   └── ...
├── hardhat.config.js
├── .env.example
├── DEMO.md
└── README.md
```

## Local Development

### Prerequisites

- Node.js 18+
- npm
- MetaMask

### 1) Install dependencies

```bash
npm install
cd frontend && npm install
```

### 2) Compile and test contracts

```bash
npm run compile
npm test
```

### 3) Run local chain

```bash
npm run node
```

### 4) Deploy + seed

In another terminal:

```bash
npm run deploy:local
npm run seed:local
```

### 5) Run frontend

```bash
cd frontend
npm run dev
```

Open: `http://localhost:5173`

### 6) MetaMask local chain

- RPC: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency: `ETH`

Import test accounts from Hardhat node output.

## Deployment

### Sepolia deployment

1. Configure root `.env`.
2. Compile and deploy:

```bash
npm run compile
npm run abis:sync
npm run deploy:sepolia
```

3. Verify contracts with Hardhat verify.

See also `DEMO.md` for step-by-step command flow.

## Environment Variables

Example file: `.env.example`

- `SEPOLIA_RPC_URL`
- `DEPLOYER_PRIVATE_KEY`
- `ETHERSCAN_API_KEY`
- `VITE_WALLETCONNECT_PROJECT_ID`
- `VITE_PINATA_JWT`
- `VITE_PINATA_SIGNED_URL` (recommended for safer frontend uploads)
- Optional: `VITE_PINATA_GATEWAY` (frontend)

Important:

- Vite variables must exist in `frontend/.env` at runtime for frontend access.

## Scripts Reference

Root scripts (`package.json`):

- `npm run compile` – compile contracts
- `npm test` – run test suite
- `npm run node` – run local Hardhat node
- `npm run abis:sync` – export ABIs to frontend
- `npm run deploy:local` – deploy contracts to localhost
- `npm run seed:local` – seed localhost data
- `npm run deploy:sepolia` – deploy to Sepolia

## Testing

Contract tests in `test/` cover:

- Provider registration and authorization
- Full deal lifecycle (create/accept/proof/complete)
- Cancellation path
- Invalid proof reverts
- Failure reporting + slashing
- Deal manager query behavior

## Security Notes

Current protections:

- `ReentrancyGuard` in market contract for fund-moving paths
- Escrow-only settlement by status transition
- Proof hash equality check
- Stake slashing on timed failure report
- Provider minimum stake requirement

Current limitations (known):

- Proof is hash matching, not full storage attestation protocol
- Local vault metadata is browser-local (not decentralized index)
- Passphrase management is user responsibility
- No backend key recovery (by design)

## Troubleshooting

### Blank UI after wallet connect

- Hard refresh browser.
- Restart `npm run dev`.
- Check if `AppErrorBoundary` shows a UI error panel.
- If needed, clear uploaded-files local store key:

```js
localStorage.removeItem("ethereal_uploaded_files_v1")
```

### Pinata upload fails

- Ensure one of:
  - `VITE_PINATA_JWT`
  - `VITE_PINATA_SIGNED_URL`
- Confirm env is in `frontend/.env`.
- Check browser console/network for exact API response.

### Wrong contract addresses

- Re-run local deployment:

```bash
npm run deploy:local
```

This rewrites `frontend/src/contracts/addresses.json`.

## Future Improvements

- Global file indexer (backend or event index) replacing local-only vault list
- Signed-upload URL backend endpoint by default
- Deal-CID on-chain or indexed event mapping
- Advanced proof protocol (challenge-response / periodic proofs)
- Access control for shared decryption workflows
- Better bundle splitting for wallet packages to reduce initial chunk size

---

Built for decentralized storage demos with real escrow logic and encrypted upload UX.
