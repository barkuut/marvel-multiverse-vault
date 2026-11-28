## Smart Contracts

The dApp uses two contracts built on OpenZeppelin 5.4.0, compiled with Solidity 0.8.28.

### StarkToken.sol (ERC-20)

STARK is the currency of the vault. 1,000,000 STARK is minted to the deployer, and users get more from the faucet.

| Custom function | Parameters | What it does |
|---|---|---|
| `claimFaucet` | none | Mints 100 STARK to the caller, once per 24 hours |
| `timeUntilNextClaim` | `user` | Returns seconds left until the next claim |
| `setFaucetAmount` | `amount` | Owner changes the faucet amount |

Events: `FaucetClaimed(user, amount)`, `FaucetAmountUpdated(amount)`.

### HeroNFT.sol (ERC-721)

Each Hero Card is an NFT bought with STARK: Iron Man (80), Thor (60), Hulk (50), Spider-Man (40).

| Custom function | Parameters | What it does |
|---|---|---|
| `mintHero` | `heroType` (0 to 3) | Takes the price in STARK and mints a card |
| `getHeroType` | `tokenId` | Returns which hero the card is |
| `tokensOfOwner` | `user` | Returns all card IDs of a user |
| `setPrice` | `heroType`, `price` | Owner changes a price |
| `setBaseURI` | `newBaseURI` | Owner sets the metadata location |
| `tokenURI` | `tokenId` | Returns the metadata URL of the card |

Events: `HeroMinted(to, tokenId, heroType)`, `PriceUpdated(heroType, price)`, `BaseURIUpdated(newBaseURI)`.

### Design choices

- **Faucet cooldown:** stops one wallet from claiming unlimited STARK.
- **Approve, then mint:** the NFT contract can only take STARK the user has allowed.
- **Treasury:** mint payments go to a treasury wallet (the deployer by default).
- **ERC721Enumerable:** lets the website list a user's cards directly from the chain.
- **Safety:** only the owner can change settings, invalid input is rejected, and `_safeMint` runs after all state updates and payment.

## Deployment

| Item | Value |
|---|---|
| Network | Sepolia testnet (chain ID 11155111) |
| StarkToken | `0x1E3c33b1BAb6345EbbA059B711DF0e0C2eDeaf68` |
| HeroNFT | `0x2f17c8779e7063a18d416F6a67D40f13EB36cd57` |
| StarkToken on Etherscan | https://sepolia.etherscan.io/address/0x1E3c33b1BAb6345EbbA059B711DF0e0C2eDeaf68 |
| HeroNFT on Etherscan | https://sepolia.etherscan.io/address/0x2f17c8779e7063a18d416F6a67D40f13EB36cd57 |

## Run tests and deploy

Needs Node.js 22 LTS.

```bash
npm install
npm test
cp .env.example .env     # then fill in PRIVATE_KEY and ETHERSCAN_API_KEY
npm run deploy:sepolia
npm run verify:sepolia
npm run smoke:sepolia
```
