import { ethers } from "hardhat";

async function main() {
  console.log("🔗 Integrating Authentication contract with UserManagement...");

  // Get contract addresses from deployment-info.json
  const deploymentInfo = require('../deployment-info.json');
  const USER_MANAGEMENT_ADDRESS = deploymentInfo.contracts.UserManagement;
  const AUTHENTICATION_ADDRESS = deploymentInfo.contracts.Authentication;

  // Get contract instances
  const UserManagement = await ethers.getContractFactory("UserManagement");
  const userManagement = UserManagement.attach(USER_MANAGEMENT_ADDRESS);

  console.log("📋 UserManagement contract address:", USER_MANAGEMENT_ADDRESS);
  console.log("🔐 Authentication contract address:", AUTHENTICATION_ADDRESS);

  try {
    // Set the Authentication contract address in UserManagement
    console.log("🔧 Setting Authentication contract address...");
    const tx = await userManagement.setAuthenticationContract(AUTHENTICATION_ADDRESS);
    
    console.log("⏳ Waiting for transaction confirmation...");
    await tx.wait();
    
    console.log("✅ Successfully integrated Authentication contract!");
    console.log("📝 Transaction hash:", tx.hash);
    
    // Verify the integration
    const authContractAddress = await userManagement.authenticationContract();
    console.log("🔍 Verification - Authentication contract address:", authContractAddress);
    
    if (authContractAddress.toLowerCase() === AUTHENTICATION_ADDRESS.toLowerCase()) {
      console.log("✅ Integration verified successfully!");
    } else {
      console.log("❌ Integration verification failed!");
    }
    
  } catch (error) {
    console.error("❌ Integration failed:", error);
    process.exitCode = 1;
  }
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error("❌ Script failed:", error);
  process.exitCode = 1;
});
