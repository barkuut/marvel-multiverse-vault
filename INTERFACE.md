# Interface Contract (P1 side)

Network: **Sepolia**, chain ID `11155111` (`0xaa36a7`). Do not change names below without telling the team.

## Deployed addresses

| Contract | Address |
|---|---|
| StarkToken | `0x1E3c33b1BAb6345EbbA059B711DF0e0C2eDeaf68` |
| HeroNFT | `0x2f17c8779e7063a18d416F6a67D40f13EB36cd57` |

## StarkToken (STARK, ERC-20, 18 decimals)

| Function | Type | Purpose |
|---|---|---|
| `claimFaucet()` | write | 100 STARK, once per 24 hours |
| `timeUntilNextClaim(address)` | view | Seconds left, 0 if ready |
| `faucetAmount()` | view | Current faucet amount |
| `balanceOf(address)` | view | STARK balance |
| `transfer(address, uint256)` | write | Send STARK |
| `approve(address, uint256)` | write | Needed before minting |
| `allowance(address, address)` | view | Approved amount |
| `setFaucetAmount(uint256)` | write, owner | Change faucet amount |

## HeroNFT (HERO, ERC-721)

| Function | Type | Purpose |
|---|---|---|
| `mintHero(uint8)` | write | Charges STARK, mints a card |
| `getHeroType(uint256)` | view | Hero of a token |
| `tokensOfOwner(address)` | view | Token IDs a user owns |
| `heroPrice(uint8)` | view | Current price in wei |
| `tokenURI(uint256)` | view | Metadata URL |
| `setPrice(uint8, uint256)` | write, owner | Change a price |
| `setBaseURI(string)` | write, owner | Set metadata folder URL |

| Type | Hero | Price |
|---|---|---|
| 0 | Iron Man | 80 STARK |
| 1 | Thor | 60 STARK |
| 2 | Hulk | 50 STARK |
| 3 | Spider-Man | 40 STARK |

One faucet claim (100 STARK) is enough for any one card.

## For P2 (frontend)

1. Add `<script src="contracts-config.js"></script>` before `script.js`.
2. Minting: if `allowance < price`, call `approve(heroNFT.address, price)` and wait. Then call `mintHero(type)` and wait.
3. Use `parseUnits(x, 18)` and `formatUnits(x, 18)`.
4. Errors to show nicely:

| Error | Message to show |
|---|---|
| `Faucet cooldown active` | Come back when the countdown ends |
| `ERC20InsufficientBalance` | Not enough STARK |
| `ERC20InsufficientAllowance` | Approve STARK first |
| `Invalid hero type` | Unknown hero |

## For P3 (metadata)

Four files named `0.json` to `3.json` in one folder, plus images. Example `0.json`:

```json
{
  "name": "Iron Man",
  "description": "Hero Card from the Marvel Multiverse Vault.",
  "image": "https://YOUR-HOST/images/iron-man.png",
  "attributes": [
    { "trait_type": "Power", "value": 90 },
    { "trait_type": "Rank", "value": "Legendary" }
  ]
}
```

Send P1 the folder URL ending with `/`. It can be set after deployment with `setBaseURI`.
