const hre = require("hardhat");
const loadDeployment = require("./load-deployment");

// Runs every user action once against the live contracts and prints the tx links.
async function main() {
  const { ethers, network } = hre;
  const deployment = loadDeployment(network.name);
  const [me] = await ethers.getSigners();
  const token = await ethers.getContractAt("StarkToken", deployment.starkToken.address);
  const nft = await ethers.getContractAt("HeroNFT", deployment.heroNFT.address);

  async function send(label, request) {
    const tx = await request;
    await tx.wait();
    console.log(`PASS ${label}: https://sepolia.etherscan.io/tx/${tx.hash}`);
  }

  if ((await token.timeUntilNextClaim(me.address)) === 0n) {
    await send("claimFaucet", token.claimFaucet());
  } else {
    console.log("SKIP claimFaucet: cooldown active");
  }

  const friend = ethers.Wallet.createRandom().address;
  await send("transfer 1 STARK", token.transfer(friend, ethers.parseEther("1")));

  const price = await nft.heroPrice(3);
  await send("approve", token.approve(nft.target, price));
  await send("mintHero(3)", nft.mintHero(3));

  const ids = [...(await nft.tokensOfOwner(me.address))];
  console.log(`PASS tokensOfOwner: ${ids.join(", ")}`);
  console.log(`tokenURI: ${(await nft.tokenURI(ids[ids.length - 1])) || "(base URI not set yet)"}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
