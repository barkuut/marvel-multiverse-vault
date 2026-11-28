// vault-config.js - the ONLY file you edit if contract addresses change.
const CONFIG = {
  chainId: 11155111,
  chainIdHex: "0xaa36a7",
  explorer: "https://sepolia.etherscan.io",
  rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",

  starkAddress: "0x1E3c33b1BAb6345EbbA059B711DF0e0C2eDeaf68",
  heroAddress: "0x2f17c8779e7063a18d416F6a67D40f13EB36cd57",

  starkAbi: [
    "function balanceOf(address) view returns (uint256)",
    "function transfer(address,uint256) returns (bool)",
    "function approve(address,uint256) returns (bool)",
    "function allowance(address,address) view returns (uint256)",
    "function claimFaucet()",
    "function timeUntilNextClaim(address) view returns (uint256)"
  ],
  heroAbi: [
    "function mintHero(uint8)",
    "function heroPrice(uint8) view returns (uint256)",
    "function getHeroType(uint256) view returns (uint8)",
    "function tokensOfOwner(address) view returns (uint256[])",
    "function tokenURI(uint256) view returns (string)"
  ]
};
