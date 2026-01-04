import { ethers } from "hardhat";
import { config } from "dotenv";
import fs from "fs";
import path from "path";

config();

interface DeploymentInfo {
  network: {
    chainId: string;
    name: string;
  };
  deployer: string;
  contracts: {
    UserManagement: string;
    QuestionManagement: string;
    PaperManagement: string;
    Discussion: string;
    QuestionPaperSystem: string;
    Authentication: string;
  };
  timestamp: string;
}

async function main() {
  console.log("🚀 Starting COMPLETE deployment of Question Paper System...");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);

  const balance = await deployer.getBalance();
  console.log("💰 Account balance:", ethers.utils.formatEther(balance), "ETH");

  if (balance.lt(ethers.utils.parseEther("0.1"))) {
    throw new Error("❌ Insufficient balance for deployment");
  }

  const deploymentInfo: DeploymentInfo = {
    network: {
      chainId: (await ethers.provider.getNetwork()).chainId.toString(),
      name: (await ethers.provider.getNetwork()).name
    },
    deployer: deployer.address,
    contracts: {
      UserManagement: "",
      QuestionManagement: "",
      PaperManagement: "",
      Discussion: "",
      QuestionPaperSystem: "",
      Authentication: ""
    },
    timestamp: new Date().toISOString()
  };

  console.log("\n" + "=".repeat(60));
  console.log("📋 STEP 1: DEPLOYING CORE CONTRACTS");
  console.log("=".repeat(60));

  // Deploy UserManagement
  console.log("\n👥 Deploying UserManagement contract...");
  const UserManagement = await ethers.getContractFactory("UserManagement");
  const userManagement = await UserManagement.deploy();
  await userManagement.deployed();
  deploymentInfo.contracts.UserManagement = userManagement.address;
  console.log("✅ UserManagement deployed to:", userManagement.address);

  // Deploy QuestionManagement (requires UserManagement address)
  console.log("\n❓ Deploying QuestionManagement contract...");
  const QuestionManagement = await ethers.getContractFactory("QuestionManagement");
  const questionManagement = await QuestionManagement.deploy(userManagement.address);
  await questionManagement.deployed();
  deploymentInfo.contracts.QuestionManagement = questionManagement.address;
  console.log("✅ QuestionManagement deployed to:", questionManagement.address);

  // Deploy PaperManagement (requires UserManagement and QuestionManagement addresses)
  console.log("\n📄 Deploying PaperManagement contract...");
  const PaperManagement = await ethers.getContractFactory("PaperManagement");
  const paperManagement = await PaperManagement.deploy(userManagement.address, questionManagement.address);
  await paperManagement.deployed();
  deploymentInfo.contracts.PaperManagement = paperManagement.address;
  console.log("✅ PaperManagement deployed to:", paperManagement.address);

  // Deploy Discussion (requires UserManagement address)
  console.log("\n💬 Deploying Discussion contract...");
  const Discussion = await ethers.getContractFactory("Discussion");
  const discussion = await Discussion.deploy(userManagement.address);
  await discussion.deployed();
  deploymentInfo.contracts.Discussion = discussion.address;
  console.log("✅ Discussion deployed to:", discussion.address);

  // Deploy QuestionPaperSystem (FIXED VERSION with default modules/topics)
  console.log("\n🏗️ Deploying QuestionPaperSystem contract (FIXED VERSION)...");
  const QuestionPaperSystem = await ethers.getContractFactory("QuestionPaperSystem");
  const questionPaperSystem = await QuestionPaperSystem.deploy();
  await questionPaperSystem.deployed();
  deploymentInfo.contracts.QuestionPaperSystem = questionPaperSystem.address;
  console.log("✅ QuestionPaperSystem deployed to:", questionPaperSystem.address);

  console.log("\n" + "=".repeat(60));
  console.log("🔐 STEP 2: DEPLOYING AUTHENTICATION CONTRACT");
  console.log("=".repeat(60));

  // Deploy Authentication
  console.log("\n🔐 Deploying Authentication contract...");
  const Authentication = await ethers.getContractFactory("Authentication");
  const authentication = await Authentication.deploy();
  await authentication.deployed();
  deploymentInfo.contracts.Authentication = authentication.address;
  console.log("✅ Authentication deployed to:", authentication.address);

  console.log("\n" + "=".repeat(60));
  console.log("🔗 STEP 3: SETTING UP ROLES AND PERMISSIONS");
  console.log("=".repeat(60));

  // Grant roles
  console.log("\n🔐 Setting up roles and permissions...");

  // Grant ADMIN_ROLE to deployer
  const adminRole = await userManagement.ADMIN_ROLE();
  await userManagement.grantRole(adminRole, deployer.address);
  console.log("✅ Granted ADMIN_ROLE to", deployer.address);

  // Grant ADMIN_ROLE to QuestionPaperSystem in all contracts
  await userManagement.grantRole(adminRole, questionPaperSystem.address);
  await questionManagement.grantRole(adminRole, questionPaperSystem.address);
  await paperManagement.grantRole(adminRole, questionPaperSystem.address);
  await discussion.grantRole(adminRole, questionPaperSystem.address);
  console.log("✅ Granted ADMIN_ROLE to QuestionPaperSystem in all contracts");

  // Grant CONTRIBUTOR_ROLE to deployer (needed for AI question submission)
  // We need to get the role hash from the contract or compute it
  // In QuestionPaperSystem.sol: bytes32 public constant CONTRIBUTOR_ROLE = keccak256("CONTRIBUTOR_ROLE");
  const contributorRole = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("CONTRIBUTOR_ROLE"));
  await questionPaperSystem.grantRole(contributorRole, deployer.address);
  console.log("✅ Granted CONTRIBUTOR_ROLE to deployer (for AI question submission)");

  console.log("\n" + "=".repeat(60));
  console.log("🔗 STEP 4: INTEGRATING AUTHENTICATION WITH USER MANAGEMENT");
  console.log("=".repeat(60));

  // Integrate Authentication with UserManagement
  console.log("\n🔗 Integrating Authentication contract with UserManagement...");
  try {
    const tx = await userManagement.setAuthenticationContract(authentication.address);
    await tx.wait();
    console.log("✅ Successfully integrated Authentication contract!");

    // Verify integration
    const authContractAddress = await userManagement.authenticationContract();
    console.log("🔍 Verification - Authentication contract address in UserManagement:", authContractAddress);
  } catch (error) {
    console.error("❌ Integration failed:", error);
    throw error;
  }

  console.log("\n" + "=".repeat(60));
  console.log("📚 STEP 5: SETTING UP INITIAL DATA");
  console.log("=".repeat(60));

  // Create initial subjects (these are created automatically in the QuestionPaperSystem constructor)
  console.log("\n📚 Verifying initial subjects and modules...");

  try {
    // Verify subjects exist
    const subject1 = await questionPaperSystem.subjects(1);
    console.log("✅ Subject 1:", subject1.name);

    const subject2 = await questionPaperSystem.subjects(2);
    console.log("✅ Subject 2:", subject2.name);

    // Verify modules exist
    const module3 = await questionPaperSystem.modules(3);
    console.log("✅ Module 3:", module3.name);

    const module4 = await questionPaperSystem.modules(4);
    console.log("✅ Module 4:", module4.name);

    // Verify topics exist
    const topic7 = await questionPaperSystem.topics(7);
    console.log("✅ Topic 7:", topic7.name);

    const topic8 = await questionPaperSystem.topics(8);
    console.log("✅ Topic 8:", topic8.name);

    console.log("✅ All default subjects, modules, and topics are properly set up!");
  } catch (error) {
    console.error("❌ Error verifying initial data:", error);
  }

  console.log("\n" + "=".repeat(60));
  console.log("👤 STEP 6: CREATING INITIAL ADMIN USER");
  console.log("=".repeat(60));

  // Create initial admin user
  console.log("\n👤 Creating initial admin user...");
  try {
    const tx = await questionPaperSystem.registerUser(
      "Admin User",
      "admin@questionpapersystem.com",
      "System Administration",
      1 // ADMIN_ROLE (QuestionPaperSystem.sol: 0=CONTRIBUTOR, 1=ADMIN, 2=COLLEGE_REP)
    );
    await tx.wait();
    console.log("✅ Created initial admin user");
  } catch (error) {
    console.error("❌ Failed to create initial admin user:", error);
  }

  console.log("\n" + "=".repeat(60));
  console.log("🎉 DEPLOYMENT COMPLETED SUCCESSFULLY!");
  console.log("=".repeat(60));

  // Display all contract addresses
  console.log("\n📋 Contract Addresses:");
  console.log("   UserManagement:", deploymentInfo.contracts.UserManagement);
  console.log("   QuestionManagement:", deploymentInfo.contracts.QuestionManagement);
  console.log("   PaperManagement:", deploymentInfo.contracts.PaperManagement);
  console.log("   Discussion:", deploymentInfo.contracts.Discussion);
  console.log("   QuestionPaperSystem:", deploymentInfo.contracts.QuestionPaperSystem);
  console.log("   Authentication:", deploymentInfo.contracts.Authentication);

  // Save deployment info
  const deploymentPath = path.join(__dirname, "..", "deployment-info.json");
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("\n💾 Deployment info saved to deployment-info.json");

  // Generate environment file content
  console.log("\n🔧 Environment Variables for Frontend (.env):");
  console.log("=".repeat(60));
  console.log(`REACT_APP_USER_MANAGEMENT_CONTRACT=${deploymentInfo.contracts.UserManagement}`);
  console.log(`REACT_APP_QUESTION_MANAGEMENT_CONTRACT=${deploymentInfo.contracts.QuestionManagement}`);
  console.log(`REACT_APP_PAPER_MANAGEMENT_CONTRACT=${deploymentInfo.contracts.PaperManagement}`);
  console.log(`REACT_APP_DISCUSSION_CONTRACT=${deploymentInfo.contracts.Discussion}`);
  console.log(`REACT_APP_QUESTION_PAPER_SYSTEM_CONTRACT=${deploymentInfo.contracts.QuestionPaperSystem}`);
  console.log(`REACT_APP_AUTHENTICATION_CONTRACT=${deploymentInfo.contracts.Authentication}`);
  console.log("=".repeat(60));

  console.log("\n🔧 Environment Variables for Backend (.env):");
  console.log("=".repeat(60));
  console.log(`USER_MANAGEMENT_CONTRACT_ADDRESS=${deploymentInfo.contracts.UserManagement}`);
  console.log(`QUESTION_MANAGEMENT_CONTRACT_ADDRESS=${deploymentInfo.contracts.QuestionManagement}`);
  console.log(`PAPER_MANAGEMENT_CONTRACT_ADDRESS=${deploymentInfo.contracts.PaperManagement}`);
  console.log(`DISCUSSION_CONTRACT_ADDRESS=${deploymentInfo.contracts.Discussion}`);
  console.log(`QUESTION_PAPER_SYSTEM_ADDRESS=${deploymentInfo.contracts.QuestionPaperSystem}`);
  console.log(`AUTHENTICATION_CONTRACT_ADDRESS=${deploymentInfo.contracts.Authentication}`);
  console.log("=".repeat(60));

  console.log("\n🔗 Next steps:");
  console.log("   1. Copy the environment variables above to your .env files");
  console.log("   2. Restart your frontend and backend services");
  console.log("   3. Test the complete system");
  console.log("\n🎉 The system is now ready for use!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
