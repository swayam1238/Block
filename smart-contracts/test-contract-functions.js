const { ethers } = require("hardhat");

async function main() {
  console.log("🔍 Testing contract functions...");
  
  // Get the deployed contract addresses from deployment-info.json
  const deploymentInfo = require('./deployment-info.json');
  const USER_MANAGEMENT_ADDRESS = deploymentInfo.contracts.UserManagement;
  const AUTHENTICATION_ADDRESS = deploymentInfo.contracts.Authentication;
  
  // Get signer
  const [deployer] = await ethers.getSigners();
  console.log("👤 Testing with account:", deployer.address);
  
  // Test UserManagement contract
  console.log("\n📋 Testing UserManagement contract...");
  const UserManagement = await ethers.getContractFactory("UserManagement");
  const userManagement = UserManagement.attach(USER_MANAGEMENT_ADDRESS);
  
  try {
    // Test isUserRegistered function
    console.log("🔍 Testing isUserRegistered function...");
    const isRegistered = await userManagement.isUserRegistered(deployer.address);
    console.log("✅ isUserRegistered result:", isRegistered);
    
    // Test getUser function
    console.log("🔍 Testing getUser function...");
    try {
      const user = await userManagement.getUser(deployer.address);
      console.log("✅ getUser result:", user);
    } catch (error) {
      console.log("⚠️ getUser failed (user might not be registered):", error.message);
    }
    
  } catch (error) {
    console.error("❌ UserManagement contract test failed:", error.message);
  }
  
  // Test Authentication contract
  console.log("\n🔐 Testing Authentication contract...");
  const Authentication = await ethers.getContractFactory("Authentication");
  const authentication = Authentication.attach(AUTHENTICATION_ADDRESS);
  
  try {
    // Test isUserAuthenticated function
    console.log("🔍 Testing isUserAuthenticated function...");
    const isAuthenticated = await authentication.isUserAuthenticated(deployer.address);
    console.log("✅ isUserAuthenticated result:", isAuthenticated);
    
  } catch (error) {
    console.error("❌ Authentication contract test failed:", error.message);
  }
  
  console.log("\n🎉 Contract function tests completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Test failed:", error);
    process.exit(1);
  });

