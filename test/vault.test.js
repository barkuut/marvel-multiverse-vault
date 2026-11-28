const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture, time } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

const stark = (amount) => ethers.parseEther(String(amount));
const DAY = 24 * 60 * 60;
const HULK = 2;
const SPIDER_MAN = 3;
const BASE_URI = "https://example.com/metadata/";

async function deployVault() {
  const [owner, alice, bob, treasury] = await ethers.getSigners();
  const token = await ethers.deployContract("StarkToken");
  const nft = await ethers.deployContract("HeroNFT", [token.target, treasury.address, BASE_URI]);
  return { token, nft, owner, alice, bob, treasury };
}

// Alice has claimed 100 STARK and approved the NFT contract to spend it.
async function readyToMint() {
  const vault = await deployVault();
  await vault.token.connect(vault.alice).claimFaucet();
  await vault.token.connect(vault.alice).approve(vault.nft.target, stark(100));
  return vault;
}

describe("StarkToken", function () {
  it("has the right name, symbol and initial supply", async function () {
    const { token, owner } = await loadFixture(deployVault);
    expect(await token.name()).to.equal("StarkToken");
    expect(await token.symbol()).to.equal("STARK");
    expect(await token.balanceOf(owner.address)).to.equal(stark(1_000_000));
  });

  it("gives 100 STARK on the first claim", async function () {
    const { token, alice } = await loadFixture(deployVault);
    await expect(token.connect(alice).claimFaucet())
      .to.emit(token, "FaucetClaimed")
      .withArgs(alice.address, stark(100));
    expect(await token.balanceOf(alice.address)).to.equal(stark(100));
  });

  it("rejects a second claim within 24 hours", async function () {
    const { token, alice } = await loadFixture(deployVault);
    await token.connect(alice).claimFaucet();
    expect(await token.timeUntilNextClaim(alice.address)).to.be.closeTo(BigInt(DAY), 2n);
    await expect(token.connect(alice).claimFaucet()).to.be.revertedWith("Faucet cooldown active");
  });

  it("allows a claim again after 24 hours", async function () {
    const { token, alice } = await loadFixture(deployVault);
    await token.connect(alice).claimFaucet();
    await time.increase(DAY);
    expect(await token.timeUntilNextClaim(alice.address)).to.equal(0);
    await token.connect(alice).claimFaucet();
    expect(await token.balanceOf(alice.address)).to.equal(stark(200));
  });

  it("transfers between two accounts", async function () {
    const { token, alice, bob } = await loadFixture(deployVault);
    await token.connect(alice).claimFaucet();
    await token.connect(alice).transfer(bob.address, stark(25));
    expect(await token.balanceOf(alice.address)).to.equal(stark(75));
    expect(await token.balanceOf(bob.address)).to.equal(stark(25));
  });

  it("rejects a transfer larger than the balance", async function () {
    const { token, alice, bob } = await loadFixture(deployVault);
    await expect(
      token.connect(alice).transfer(bob.address, stark(1))
    ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
  });

  it("lets only the owner change the faucet amount", async function () {
    const { token, alice } = await loadFixture(deployVault);
    await expect(
      token.connect(alice).setFaucetAmount(stark(500))
    ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    await expect(token.setFaucetAmount(0)).to.be.revertedWith("Amount must be above zero");
    await token.setFaucetAmount(stark(250));
    await token.connect(alice).claimFaucet();
    expect(await token.balanceOf(alice.address)).to.equal(stark(250));
  });
});

describe("HeroNFT", function () {
  it("rejects a mint without approval", async function () {
    const { token, nft, alice } = await loadFixture(deployVault);
    await token.connect(alice).claimFaucet();
    await expect(
      nft.connect(alice).mintHero(SPIDER_MAN)
    ).to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
  });

  it("rejects a mint without enough STARK", async function () {
    const { token, nft, bob } = await loadFixture(deployVault);
    await token.connect(bob).approve(nft.target, stark(100));
    await expect(
      nft.connect(bob).mintHero(SPIDER_MAN)
    ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    expect(await nft.totalSupply()).to.equal(0);
  });

  it("mints a card, charges the price and pays the treasury", async function () {
    const { token, nft, alice, treasury } = await loadFixture(readyToMint);
    await expect(nft.connect(alice).mintHero(SPIDER_MAN))
      .to.emit(nft, "HeroMinted")
      .withArgs(alice.address, 1, SPIDER_MAN);
    expect(await nft.ownerOf(1)).to.equal(alice.address);
    expect(await nft.getHeroType(1)).to.equal(SPIDER_MAN);
    expect(await token.balanceOf(alice.address)).to.equal(stark(60));
    expect(await token.balanceOf(treasury.address)).to.equal(stark(40));
  });

  it("rejects an unknown hero type", async function () {
    const { nft, alice } = await loadFixture(readyToMint);
    await expect(nft.connect(alice).mintHero(4)).to.be.revertedWith("Invalid hero type");
  });

  it("lists the right token IDs, also after a card is transferred", async function () {
    const { nft, alice, bob } = await loadFixture(readyToMint);
    expect([...(await nft.tokensOfOwner(alice.address))]).to.deep.equal([]);
    await nft.connect(alice).mintHero(SPIDER_MAN);
    await nft.connect(alice).mintHero(HULK);
    expect([...(await nft.tokensOfOwner(alice.address))]).to.deep.equal([1n, 2n]);

    await nft.connect(alice).transferFrom(alice.address, bob.address, 1);
    expect([...(await nft.tokensOfOwner(alice.address))]).to.deep.equal([2n]);
    expect([...(await nft.tokensOfOwner(bob.address))]).to.deep.equal([1n]);
  });

  it("lets only the owner change a price", async function () {
    const { nft, alice } = await loadFixture(deployVault);
    await expect(
      nft.connect(alice).setPrice(HULK, stark(1))
    ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    await expect(nft.setPrice(HULK, 0)).to.be.revertedWith("Price must be above zero");
    await expect(nft.setPrice(4, stark(1))).to.be.revertedWith("Invalid hero type");
    await nft.setPrice(HULK, stark(75));
    expect(await nft.heroPrice(HULK)).to.equal(stark(75));
  });

  it("builds tokenURI from the hero type and lets only the owner change it", async function () {
    const { nft, alice } = await loadFixture(readyToMint);
    await nft.connect(alice).mintHero(SPIDER_MAN);
    expect(await nft.tokenURI(1)).to.equal(BASE_URI + "3.json");

    await expect(
      nft.connect(alice).setBaseURI("ipfs://x/")
    ).to.be.revertedWithCustomError(nft, "OwnableUnauthorizedAccount");
    await nft.setBaseURI("ipfs://new/");
    expect(await nft.tokenURI(1)).to.equal("ipfs://new/3.json");
  });

  it("rejects queries for a card that does not exist", async function () {
    const { nft } = await loadFixture(deployVault);
    await expect(nft.getHeroType(99)).to.be.revertedWithCustomError(nft, "ERC721NonexistentToken");
    await expect(nft.tokenURI(99)).to.be.revertedWithCustomError(nft, "ERC721NonexistentToken");
  });
});
