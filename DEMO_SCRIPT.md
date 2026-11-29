# Demo Script (2 to 3 minutes)

Before starting: MetaMask on Sepolia, a wallet with Sepolia ETH, and a **fresh wallet** (or one that has not claimed today). Site open at localhost. Backup video ready.

| Time | Who | What to do and say |
|---|---|---|
| 0:00 (15 s) | P3 speaks | Introduce the team and the theme: "Marvel Multiverse Vault, a dApp where STARK is the currency and Hero Cards are NFTs." |
| 0:15 (20 s) | P2 clicks, P2 speaks | Click **Connect Wallet**. Point out the Sepolia badge and the address. |
| 0:35 (30 s) | P2 clicks | Click **Claim Free STARK**, confirm in MetaMask. Show the balance becoming 100 STARK and the 24-hour countdown. |
| 1:05 (20 s) | P2 clicks, P1 speaks | Transfer 1 STARK to a teammate. P1 explains it is a standard ERC-20 transfer. |
| 1:25 (40 s) | P2 clicks, P1 speaks | Mint Spider-Man. Explain the two pop-ups: **approve** then **mint**. Show the reveal animation. |
| 2:05 (20 s) | P2 clicks | Show My Collection, then click the Etherscan link for the transaction, or show the verified contract. |
| 2:25 (15 s) | P3 speaks | Wrap up: Solidity, OpenZeppelin, Hardhat, ethers.js v6, MetaMask, Sepolia. |

## Likely questions
- **Why approve before mint?** An ERC-20 contract cannot move tokens without the owner's permission, so HeroNFT needs an allowance to charge STARK.
- **Why a 24-hour cooldown?** It stops one wallet from draining the faucet.
- **Why Sepolia?** It is a free test network, so no real money is at risk.
- **What if gas is too low or ETH is 0?** The transaction fails and the page shows "Not enough Sepolia ETH for gas fees."
- **What if the user rejects the transaction?** The page shows a friendly message and recovers.
- **Where do the NFT images come from?** Original SVG art and metadata files in the repo, linked through `tokenURI`.
