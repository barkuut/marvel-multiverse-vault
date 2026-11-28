const hre = require("hardhat");
const loadDeployment = require("./load-deployment");

// Publishes the source code of both contracts on Etherscan.
async function main() {
  const deployment = loadDeployment(hre.network.name);

  for (const name of ["starkToken", "heroNFT"]) {
    const { address, args } = deployment[name];
    try {
      await hre.run("verify:verify", { address, constructorArguments: args });
    } catch (error) {
      if (!/already.*verified/i.test(error.message)) throw error;
      console.log(`${name} is already verified`);
    }
    console.log(`https://sepolia.etherscan.io/address/${address}#code`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
