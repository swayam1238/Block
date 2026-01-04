import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Deploying Authentication contract...");

  // Get the contract factory
  const Authentication = await ethers.getContractFactory("Authentication");
  
  // Deploy the contract
  const authentication = await Authentication.deploy();
  
  // Wait for deployment to finish
  await authentication.deployed();

  console.log("✅ Authentication contract deployed to:", authentication.address);
  console.log("📋 Contract address:", authentication.address);
  
  // Get deployer address
  const [deployer] = await ethers.getSigners();
  console.log("👤 Deployed by:", deployer.address);
  
  // Get network info
  const network = await ethers.provider.getNetwork();
  console.log("🌐 Network Chain ID:", network.chainId);
  
  console.log("\n🔗 Next steps:");
  console.log("1. Update frontend/.env with REACT_APP_AUTHENTICATION_CONTRACT=" + authentication.address);
  console.log("2. Call setAuthenticationContract() on UserManagement contract with this address");
  console.log("3. Test the authentication flow");
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});

