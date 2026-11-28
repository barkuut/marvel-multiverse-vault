const fs = require("fs");
const path = require("path");

// Returns the saved deployment for one network.
module.exports = function loadDeployment(networkName) {
  const file = path.join(__dirname, "..", "deployments.json");
  const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
  if (!all[networkName]) {
    throw new Error(`No ${networkName} deployment saved. Run the deploy script first.`);
  }
  return all[networkName];
};
