// script.js - Web3 logic for Marvel Multiverse Vault (ethers.js v6)
const $ = (id) => document.getElementById(id);
const HEROES = ["Iron Man", "Thor", "Hulk", "Spider-Man"];
let provider, signer, userAddress, stark, hero;
let cooldownTimer;
let wrongNetwork = false;

// ---------- helpers ----------
function showStatus(text, type = "info") {
  const el = $("statusMessage");
  el.textContent = text;
  el.className = type;
}

function setLoading(on, text) {
  $("loader").style.display = on ? "flex" : "none";
  if (on && text) showStatus(text, "info");
  document.querySelectorAll(".mint-btn, #transferBtn").forEach((b) => {
    b.disabled = on || wrongNetwork;
  });
  if (on) $("claimBtn").disabled = true;
  else if (userAddress && stark) updateCooldown();
}

function showTx(hash) {
  const a = $("txLink");
  a.href = `${CONFIG.explorer}/tx/${hash}`;
  a.textContent = "View transaction on Etherscan";
}

function handleError(e) {
  console.error(e);
  const msg = ((e.reason || "") + " " + (e.shortMessage || "") + " " + (e.message || "")).toLowerCase();
  if (e.code === 4001 || e.code === "ACTION_REJECTED")
    return showStatus("You rejected the transaction in MetaMask.", "error");
  if (msg.includes("faucet cooldown"))
    return showStatus("Faucet cooldown active. Come back when the countdown ends.", "error");
  if (msg.includes("erc20insufficientbalance"))
    return showStatus("Not enough STARK.", "error");
  if (msg.includes("erc20insufficientallowance"))
    return showStatus("Approve STARK first, then mint.", "error");
  if (msg.includes("invalid hero type"))
    return showStatus("Unknown hero.", "error");
  if (msg.includes("insufficient funds"))
    return showStatus("Not enough Sepolia ETH for gas fees.", "error");
  showStatus("Something went wrong. Please try again.", "error");
}

// ---------- connect wallet ----------
async function connectWallet() {
  if (!window.ethereum) {
    return showStatus("MetaMask is not installed. Please install it first.", "error");
  }
  try {
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();
    userAddress = await signer.getAddress();
    $("walletAddress").textContent = userAddress.slice(0, 6) + "..." + userAddress.slice(-4);
    $("connectBtn").textContent = "Connected";

    const ok = await checkNetwork();
    if (!ok) return;

    stark = new ethers.Contract(CONFIG.starkAddress, CONFIG.starkAbi, signer);
    hero = new ethers.Contract(CONFIG.heroAddress, CONFIG.heroAbi, signer);
    await refreshAll();
  } catch (e) {
    handleError(e);
  }
}

// ---------- network check ----------
async function checkNetwork() {
  const net = await provider.getNetwork();
  const ok = Number(net.chainId) === CONFIG.chainId;
  wrongNetwork = !ok;
  $("networkBadge").textContent = ok ? "Sepolia" : "Wrong network";
  $("networkBadge").className = ok ? "badge ok" : "badge bad";
  document.querySelectorAll(".mint-btn, #transferBtn, #claimBtn").forEach((b) => (b.disabled = !ok));

  if (!ok) {
    showStatus("Wrong network. Please switch to Sepolia.", "error");
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: CONFIG.chainIdHex }]
      });
    } catch (e) {
      if (e.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: CONFIG.chainIdHex,
            chainName: "Sepolia",
            rpcUrls: [CONFIG.rpcUrl],
            nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
            blockExplorerUrls: [CONFIG.explorer]
          }]
        });
      }
    }
  }
  return ok;
}

// ---------- balance ----------
async function refreshBalance() {
  const bal = await stark.balanceOf(userAddress);
  $("starkBalance").textContent = ethers.formatUnits(bal, 18) + " STARK";
}

// ---------- faucet ----------
async function updateCooldown() {
  clearInterval(cooldownTimer);
  let secs = Number(await stark.timeUntilNextClaim(userAddress));
  const render = () => {
    if (secs <= 0) {
      $("cooldownText").textContent = "Ready to claim!";
      $("claimBtn").disabled = wrongNetwork;
      clearInterval(cooldownTimer);
      return;
    }
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    $("cooldownText").textContent = `Next claim in ${h}h ${m}m ${s}s`;
    $("claimBtn").disabled = true;
    secs--;
  };
  render();
  cooldownTimer = setInterval(render, 1000);
}

async function claimFaucet() {
  if (!stark) return showStatus("Connect your wallet first.", "error");
  try {
    setLoading(true, "Transaction pending...");
    const tx = await stark.claimFaucet();
    showTx(tx.hash);
    await tx.wait();
    showStatus("Claimed free STARK!", "success");
    await refreshBalance();
  } catch (e) {
    handleError(e);
  } finally {
    setLoading(false);
  }
}

// ---------- transfer ----------
async function transferStark() {
  if (!stark) return showStatus("Connect your wallet first.", "error");
  try {
    const to = $("transferTo").value.trim();
    const amtStr = $("transferAmount").value;
    if (!ethers.isAddress(to)) return showStatus("Invalid recipient address.", "error");
    if (!(parseFloat(amtStr) > 0)) return showStatus("Enter an amount greater than 0.", "error");
    const amt = ethers.parseUnits(amtStr, 18);
    const bal = await stark.balanceOf(userAddress);
    if (amt > bal) return showStatus("Insufficient STARK balance.", "error");

    setLoading(true, "Sending STARK...");
    const tx = await stark.transfer(to, amt);
    showTx(tx.hash);
    await tx.wait();
    showStatus("Transfer complete!", "success");
    await refreshBalance();
  } catch (e) {
    handleError(e);
  } finally {
    setLoading(false);
  }
}

// ---------- mint (approve, then mint) ----------
async function mintHero(type) {
  if (!stark || !hero) return showStatus("Connect your wallet first.", "error");
  try {
    const price = await hero.heroPrice(type);
    const bal = await stark.balanceOf(userAddress);
    if (bal < price) return showStatus("Not enough STARK. Claim from the faucet first.", "error");

    setLoading(true, "Step 1 of 2: Approving STARK...");
    const allowance = await stark.allowance(userAddress, CONFIG.heroAddress);
    if (allowance < price) {
      const tx1 = await stark.approve(CONFIG.heroAddress, price);
      await tx1.wait();
    }

    setLoading(true, "Step 2 of 2: Minting your Hero Card...");
    const tx2 = await hero.mintHero(type);
    showTx(tx2.hash);
    await tx2.wait();

    showStatus("Hero Card minted!", "success");
    await refreshBalance();
    await loadCollection();
  } catch (e) {
    handleError(e);
  } finally {
    setLoading(false);
  }
}

// ---------- collection ----------
let seenTokens = null; // used to animate only newly minted cards

function heroImg(type) {
  return `<img src="assets/hero${type}.png" alt="${HEROES[type]}" onerror="this.onerror=null;this.src='assets/hero${type}.svg'">`;
}

async function loadCollection() {
  const box = $("collection");
  box.innerHTML = "";
  const ids = await hero.tokensOfOwner(userAddress);
  if (ids.length === 0) {
    box.innerHTML = "<p>No heroes yet. Mint your first card!</p>";
    seenTokens = new Set();
    return;
  }
  for (const id of ids) {
    const type = Number(await hero.getHeroType(id));
    const isNew = seenTokens && !seenTokens.has(id.toString());
    const div = document.createElement("div");
    div.className = `hero-card hero-${type} owned` + (isNew ? " revealed" : "");
    div.innerHTML = `${heroImg(type)}
      <div class="hero-body"><h3>${HEROES[type]}</h3><p>Token #${id}</p></div>`;
    box.appendChild(div);
  }
  seenTokens = new Set(ids.map((i) => i.toString()));
}

// ---------- prices on the shop cards ----------
async function loadPrices() {
  const cards = document.querySelectorAll("#shop .hero-card");
  for (let i = 0; i < cards.length; i++) {
    try {
      const p = await hero.heroPrice(i);
      cards[i].querySelector(".price").textContent = "Price: " + ethers.formatUnits(p, 18) + " STARK";
    } catch (e) { /* ignore */ }
  }
}

// ---------- footer ----------
function loadFooter() {
  $("footer").innerHTML =
    `StarkToken: <a href="${CONFIG.explorer}/address/${CONFIG.starkAddress}" target="_blank" rel="noopener">${CONFIG.starkAddress}</a><br>
     HeroNFT: <a href="${CONFIG.explorer}/address/${CONFIG.heroAddress}" target="_blank" rel="noopener">${CONFIG.heroAddress}</a>`;
}

async function refreshAll() {
  await refreshBalance();
  await updateCooldown();
  await loadPrices();
  await loadCollection();
}

// ---------- wire up buttons ----------
$("connectBtn").onclick = connectWallet;
$("claimBtn").onclick = claimFaucet;
$("transferBtn").onclick = transferStark;
document.querySelectorAll(".mint-btn").forEach((btn) => {
  btn.onclick = () => mintHero(Number(btn.dataset.herotype));
});

if (window.ethereum) {
  window.ethereum.on("accountsChanged", () => location.reload());
  window.ethereum.on("chainChanged", () => location.reload());
}
loadFooter();
