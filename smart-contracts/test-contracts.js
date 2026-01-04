const { ethers } = require("hardhat");

async function testContracts() {
  console.log("Testing deployed contracts...");
  
  try {
    // Get the signer
    const [deployer] = await ethers.getSigners();
    console.log("Deployer address:", deployer.address);
    
    // Load the QuestionPaperSystem contract (updated with latest deployment)
    const QuestionPaperSystem = await ethers.getContractFactory("QuestionPaperSystem");
    const questionPaperSystem = QuestionPaperSystem.attach("0x68B1D87F95878fE05B998F19b66F4baba5De1aed");
    
    console.log("QuestionPaperSystem contract loaded at:", questionPaperSystem.address);
    
    // Test basic contract functions
    console.log("\nTesting contract functions...");
    
    // Test getting user count or similar
    try {
      const userCount = await questionPaperSystem.getUserCount();
      console.log("User count:", userCount.toString());
    } catch (error) {
      console.log("Error getting user count:", error.message);
    }
    
    // Test getting question count
    try {
      const questionCount = await questionPaperSystem.getQuestionCount();
      console.log("Question count:", questionCount.toString());
    } catch (error) {
      console.log("Error getting question count:", error.message);
    }
    
    // Test if a specific user exists
    try {
      const testAddress = "0x74c0380f2c417a29b1072350bbb68892c38c1c38";
      const user = await questionPaperSystem.users(testAddress);
      console.log("User data for test address:", user);
    } catch (error) {
      console.log("Error getting user data:", error.message);
    }
    
    console.log("\nContract test completed!");
    
  } catch (error) {
    console.error("Error testing contracts:", error);
  }
}

testContracts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

