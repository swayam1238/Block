import { ethers } from "hardhat";

async function main() {
  console.log("🔧 Granting CONTRIBUTOR_ROLE to user...");

  // Get contract addresses from deployment-info.json
  const deploymentInfo = require('../deployment-info.json');
  const QUESTION_MANAGEMENT_ADDRESS = deploymentInfo.contracts.QuestionManagement;
  const QUESTION_PAPER_SYSTEM_ADDRESS = deploymentInfo.contracts.QuestionPaperSystem;
  const USER_ADDRESS = "0x70997970c51812dc3a010c7d01b50e0d17dc79c8"; // Your MetaMask address

  // Get signer (admin account)
  const [deployer] = await ethers.getSigners();
  console.log("👤 Admin account:", deployer.address);
  console.log("👤 User address:", USER_ADDRESS);

  const CONTRIBUTOR_ROLE = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("CONTRIBUTOR_ROLE"));

  try {
    // Grant CONTRIBUTOR_ROLE in QuestionManagement contract
    console.log("🔧 Granting CONTRIBUTOR_ROLE in QuestionManagement contract...");
    const QuestionManagement = await ethers.getContractFactory("QuestionManagement");
    const questionManagement = QuestionManagement.attach(QUESTION_MANAGEMENT_ADDRESS);
    
    const tx1 = await questionManagement.grantRole(CONTRIBUTOR_ROLE, USER_ADDRESS);
    console.log("⏳ Waiting for QuestionManagement transaction confirmation...");
    await tx1.wait();
    
    console.log("✅ Successfully granted CONTRIBUTOR_ROLE in QuestionManagement!");
    console.log("📝 Transaction hash:", tx1.hash);
    
    // Grant CONTRIBUTOR_ROLE in QuestionPaperSystem contract
    console.log("🔧 Granting CONTRIBUTOR_ROLE in QuestionPaperSystem contract...");
    const QuestionPaperSystem = await ethers.getContractFactory("QuestionPaperSystem");
    const questionPaperSystem = QuestionPaperSystem.attach(QUESTION_PAPER_SYSTEM_ADDRESS);
    
    const tx2 = await questionPaperSystem.grantRole(CONTRIBUTOR_ROLE, USER_ADDRESS);
    console.log("⏳ Waiting for QuestionPaperSystem transaction confirmation...");
    await tx2.wait();
    
    console.log("✅ Successfully granted CONTRIBUTOR_ROLE in QuestionPaperSystem!");
    console.log("📝 Transaction hash:", tx2.hash);
    
    // Verify the roles were granted
    const hasRoleQM = await questionManagement.hasRole(CONTRIBUTOR_ROLE, USER_ADDRESS);
    const hasRoleQPS = await questionPaperSystem.hasRole(CONTRIBUTOR_ROLE, USER_ADDRESS);
    console.log("🔍 User has CONTRIBUTOR_ROLE in QuestionManagement:", hasRoleQM);
    console.log("🔍 User has CONTRIBUTOR_ROLE in QuestionPaperSystem:", hasRoleQPS);
    
  } catch (error) {
    console.error("❌ Error granting role:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
