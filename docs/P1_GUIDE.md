# P1 Guide: Muhammad Bin Barkaat

Deadline: **Sunday 29 Nov 2026, 23:59 PKT**. The contracts, tests and scripts are written. **They have not been compiled or run yet**, so start with step 1.

## Steps

**1. Install and test**
Install Node.js 22 LTS, open this folder in VS Code, then in the terminal:

```bash
npm install
npm test
```

All tests should pass. Screenshot the output into `screenshots/`.

**2. Prepare a wallet**
- Create a new MetaMask account used only for testing.
- Get Sepolia ETH. Try the Google Cloud, QuickNode or pk910 PoW faucet. (Alchemy's asks for mainnet ETH.)
- Get a free API key at etherscan.io.
- Copy `.env.example` to `.env`. Fill `PRIVATE_KEY` and `ETHERSCAN_API_KEY`. Never share or commit `.env`.

**3. Deploy, verify, check**

```bash
npm run deploy:sepolia
npm run verify:sepolia      # wait about 1 minute after deploy
npm run smoke:sepolia       # claim, transfer, approve, mint, list
```

Screenshot the verified contract page and one transaction.

**4. Hand off**
- Paste both addresses into `INTERFACE.md` and `docs/README_P1.md`.
- Push to GitHub, including `deployments.json`, `frontend/contracts-config.js` and `frontend/abis/`.
- P2: gets `frontend/contracts-config.js` (can start now with the placeholder).
- P3: gets `docs/README_P1.md` and the screenshots, and sends you the metadata URL.

**5. Set the metadata URL** (when P3 sends it)
Etherscan > HeroNFT > Contract > Write Contract > connect the deployer wallet > `setBaseURI` with a URL ending in `/`. Then open `tokenURI(1)` under Read Contract and check the link loads.

**6. Final check**
- [ ] `npm test` passes
- [ ] Both contracts verified
- [ ] Website works on Sepolia with a second wallet
- [ ] No `.env` or `node_modules` in the ZIP or on GitHub
- [ ] Submission text has the GitHub link and **both** addresses

## Backup: deploy with Remix (if npm fails)

1. At remix.ethereum.org, add both files from `contracts/`.
2. Compiler `0.8.28`, EVM version `cancun`, optimizer on (200). Compile both.
3. Deploy tab: environment = MetaMask (Sepolia). Deploy `StarkToken`.
4. Deploy `HeroNFT` with: token address, your wallet address, `""`.
5. Verify with Remix's contract verification plugin.
6. In `frontend/contracts-config.js`, replace the two zero addresses.

## Likely demo questions

| Question | Answer |
|---|---|
| Why approve before mint? | A contract cannot take your tokens without permission. `approve` sets a limit, then `mintHero` uses `transferFrom`. |
| Why a cooldown? | To stop one wallet draining unlimited STARK. It is checked with `block.timestamp`. |
| Why Sepolia? | It is a free, current Ethereum testnet. Mumbai is deprecated. |
| What if gas is too low? | The transaction runs out of gas and reverts. State does not change, but gas used is still paid. |
| What if payment fails? | The whole mint reverts, so no card is created. |
| Why OpenZeppelin? | Widely used, reviewed implementations of ERC-20 and ERC-721. |
| ERC-20 vs ERC-721? | STARK units are identical. Each Hero Card has a unique ID and owner. |
| What can the owner do? | Change faucet amount, prices and metadata URL. Cannot take users' cards or tokens. |
| Any weakness? | Someone can use many wallets to claim more STARK. Acceptable on a testnet. |

## Cross-check: plan vs assignment

All 9 assignment tasks and all listed deliverables have a step and an owner in the plan. Things to fix:

| Gap in the plan | Fix | Owner |
|---|---|---|
| S1.1 install command now pulls Hardhat 3, which does not fit these steps | Use the `hh2` versions (already in `package.json`) | P1, done |
| Contract waits for P3's metadata URL, with no way to change it later | Added `setBaseURI` | P1, done |
| S5.4 ZIP check omits `scripts/`, `test/`, `package.json` | Include them, plus `frontend/contracts-config.js` | P3 |
| Plan aimed to submit by 28 Nov | Real deadline is 29 Nov 23:59, so submit as early as possible | All |

Still needed from teammates: `index.html`, `script.js`, `style.css` (P2, P3), images and metadata, full README, screenshots or video, demo.
