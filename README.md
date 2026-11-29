# Marvel Multiverse Vault

A Marvel-themed blockchain dApp where you earn STARK tokens and spend them on collectible Hero Card NFTs.

*MG3012 Blockchain Technology for Business, Final Project (Fall 2026)*

## Problem / Use Case
This project shows how a token and NFTs can work together in one app. Users claim a free in-app currency (STARK), send it to other users, and spend it to mint unique Hero Card NFTs that they own on the blockchain.

## Features
- Connect Wallet (MetaMask) with a check for the Sepolia network
- Claim free STARK from the Stark Industries Faucet (24-hour cooldown)
- Transfer STARK to another address
- Mint a Hero Card NFT by paying STARK
- View your STARK balance and your NFT collection
- Clear loading and error messages, plus Etherscan links for transactions
- Responsive dark Marvel theme with animations

## How the Token and NFT Work
- **StarkToken (ERC-20, symbol STARK):** the currency of the app. Each wallet can claim from the faucet once every 24 hours.
- **HeroNFT (ERC-721):** the Hero Cards (Iron Man, Thor, Hulk, Spider-Man). Each hero has a price in STARK.
- **Minting uses two steps:** first the user *approves* the HeroNFT contract to spend their STARK, then calls *mintHero*. That is why MetaMask opens twice.

## Tech Stack
Solidity, OpenZeppelin, Hardhat, ethers.js v6, MetaMask, HTML / CSS / JavaScript, Alchemy or Infura, Etherscan, GitHub

## Folder Structure
```
marvel-multiverse-vault/
├── contracts/        (StarkToken.sol, HeroNFT.sol)
├── frontend/         (index.html, script.js, style.css, assets)
├── scripts/          (deploy script)
├── test/             (Hardhat tests)
├── screenshots/
├── docs/
├── deployments.json
├── INTERFACE.md
├── hardhat.config.js
├── package.json
└── README.md
```

## Deployment
- **Network:** Sepolia testnet (chain ID 11155111)
- **StarkToken (ERC-20):** [0x1E3c33b1BAb6345EbbA059B711DF0e0C2eDeaf68](https://sepolia.etherscan.io/address/0x1E3c33b1BAb6345EbbA059B711DF0e0C2eDeaf68)
- **HeroNFT (ERC-721):** [0x2f17c8779e7063a18d416F6a67D40f13EB36cd57](https://sepolia.etherscan.io/address/0x2f17c8779e7063a18d416F6a67D40f13EB36cd57)
- **Deployed on:** 28 Nov 2026
- Both contracts are verified on Etherscan.

## Setup and Run Instructions
1. Clone the repo: `git clone https://github.com/barkuut/marvel-multiverse-vault`
2. Install packages: `npm install`
3. Copy `.env.example` to `.env` and fill in your values (RPC URL, private key of a test wallet, Etherscan key)
4. Run the tests: `npx hardhat test`
5. Deploy (optional): `npx hardhat run scripts/deploy.js --network sepolia`
6. Start the website: `npx serve frontend`, then open the link it shows
7. In MetaMask, switch to the Sepolia network

## Screenshots
![StarkToken verified on Etherscan](screenshots/etherscan-verified-starktoken.png)
![HeroNFT verified on Etherscan](screenshots/etherscan-verified-heronft.png)

## Demo Video
PASTE YOUR GOOGLE DRIVE VIDEO LINK HERE

## Team
| Member | Role |
|---|---|
| Muhammad Bin Barkat | Smart Contracts and Deployment |
| Sibgha Sheraz | Frontend and Web3 |
| Eshal Fahad | Theme, UI/UX, Documentation and Presentation |

## Credits
- Hero card artwork: original SVG illustrations created for this project.
- Marvel characters and names belong to Marvel / Disney and are used for educational purposes only.
- Fonts: Bebas Neue and Inter (Google Fonts).
