# Marvel Multiverse Vault

**MG3012 Blockchain Technology for Business, Final Project (Fall 2026)**
A themed dApp on the Sepolia testnet. Users claim **StarkToken (STARK)** from the Stark Industries Faucet, send it to friends, and spend it to mint **Hero Card NFTs** (Iron Man, Thor, Hulk, Spider-Man).

## Team
| Member | Role |
|---|---|
|  Muhammad Bin Barkaat | Smart Contract and Deployment Lead |
| Sibgha Sheraz | Frontend and Web3 Lead |
| Eshal Fahad | Theme, UI/UX, Documentation and Presentation Lead |

## Theme and Use Case
Marvel Universe. STARK is the in-world currency, and Hero Cards are collectible NFTs bought with it. The project shows a complete token economy: a free faucet to onboard users, peer-to-peer transfers, and an NFT shop that spends the token.

## Features
- **Connect Wallet:** connects MetaMask and shows the shortened address.
- **Network check:** detects the wrong network and asks MetaMask to switch to Sepolia (adds it if missing).
- **STARK balance:** reads the balance and refreshes after every transaction.
- **Faucet:** claim 100 STARK once every 24 hours, with a live countdown and a disabled button during the cooldown.
- **Transfer:** send STARK to any address, with address and amount validation.
- **Mint Hero Cards:** two-step flow. The user approves STARK for the HeroNFT contract, then mints. The page shows "Step 1 of 2" and "Step 2 of 2".
- **My Collection:** lists the user's Hero Cards, with a reveal animation for new mints.
- **Error handling:** friendly messages for rejected transactions, active cooldown, not enough STARK, not enough Sepolia ETH, wrong network and missing MetaMask.
- **Etherscan links:** every transaction links to Sepolia Etherscan, and both contracts are linked in the footer.

## How the Token and NFT Work
1. **StarkToken (ERC-20, 18 decimals).** `claimFaucet()` mints 100 STARK to the caller, once per 24 hours (`timeUntilNextClaim` returns the seconds left). Standard `transfer`, `approve` and `allowance` are available.
2. **HeroNFT (ERC-721 Enumerable).** `mintHero(heroType)` charges the hero's price in STARK (sent to a treasury address) and mints a card. It uses the ERC-20 **approve pattern**: the user first calls `approve(HeroNFT, price)` on StarkToken, then `mintHero`, so the frontend sends two transactions.
3. **Why a cooldown:** it stops one wallet from draining the faucet. **Why approve first:** an ERC-20 contract cannot take tokens from a user without permission.

| Hero type | Hero | Price |
|---|---|---|
| 0 | Iron Man | 80 STARK |
| 1 | Thor | 60 STARK |
| 2 | Hulk | 50 STARK |
| 3 | Spider-Man | 40 STARK |

### Contract functions
**StarkToken:** `claimFaucet()`, `timeUntilNextClaim(address)`, `faucetAmount()`, `setFaucetAmount(uint256)` (owner), plus standard ERC-20 functions. Event: `FaucetClaimed`.
**HeroNFT:** `mintHero(uint8)`, `getHeroType(uint256)`, `tokensOfOwner(address)`, `heroPrice(uint8)`, `setPrice(uint8,uint256)` (owner), `setBaseURI(string)` (owner), `tokenURI(uint256)`. Event: `HeroMinted`.

## Tech Stack
Solidity, OpenZeppelin, Hardhat, ethers.js v6, MetaMask, HTML/CSS/JavaScript, Sepolia testnet, Alchemy or Infura RPC, Etherscan, GitHub.

## Folder Structure
```
marvel-multiverse-vault/
├── contracts/        StarkToken.sol, HeroNFT.sol
├── frontend/         index.html, script.js, style.css, vault-config.js, assets/, metadata/
├── scripts/          deploy.js and helper scripts
├── test/             Hardhat tests
├── screenshots/
├── hardhat.config.js
├── deployments.json
├── INTERFACE.md
└── README.md
```

## Setup and Run
**Run the website**
1. Install Node.js (LTS) and the MetaMask browser extension, and switch MetaMask to Sepolia.
2. Get free Sepolia ETH from a faucet (needed for gas).
3. From the project folder run `npx serve frontend` (or use the VS Code Live Server extension) and open the printed `http://localhost` address.
4. Click **Connect Wallet**.

**Run the contract tests and deploy**
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `SEPOLIA_RPC_URL`, `PRIVATE_KEY` (a throwaway test wallet only) and `ETHERSCAN_API_KEY`. Never commit `.env`.
3. `npx hardhat test`
4. `npx hardhat run scripts/deploy.js --network sepolia`

## Deployment (Sepolia, chain ID 11155111)
| Contract | Address | Etherscan |
|---|---|---|
| StarkToken | `0x1E3c33b1BAb6345EbbA059B711DF0e0C2eDeaf68` | https://sepolia.etherscan.io/address/0x1E3c33b1BAb6345EbbA059B711DF0e0C2eDeaf68#code |
| HeroNFT | `0x2f17c8779e7063a18d416F6a67D40f13EB36cd57` | https://sepolia.etherscan.io/address/0x2f17c8779e7063a18d416F6a67D40f13EB36cd57#code |

Deployer: `0x16c4fc8C3Dd58191AB9Ec4A82205905C2DB9D323`

## Screenshots
Located in the `screenshots/` folder: wallet not connected, wallet connected, faucet claim, transfer, and Spider-Man minted. _(Add more as they are taken.)_

## Demo Video
https://drive.google.com/file/d/1ahg2aPOa1kmQhFsp7Oynpj1RCnpWCiPS/view?usp=sharing

## Image Credits
Hero card images, the STARK logo and the favicon are original stylized SVG artwork made for this project. _(If official Marvel artwork is used, list each source here. It is copyrighted and used for a class project only.)_
