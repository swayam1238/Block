import { ethers } from "hardhat";
import { config } from "dotenv";
import { writeFileSync } from "fs";

config();

async function main() {
  console.log("🚀 Starting deployment of Question Paper System...");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log(`📝 Deploying contracts with account: ${deployer.address}`);

  const provider = deployer.provider;
  if (!provider) {
    throw new Error("No provider available");
  }

  console.log(
    `💰 Account balance: ${ethers.utils.formatEther(
      await provider.getBalance(deployer.address)
    )} ETH`
  );

  // Deploy UserManagement contract
  console.log("\n👥 Deploying UserManagement contract...");
  const UserManagement = await ethers.getContractFactory("UserManagement");
  const userManagement = await UserManagement.deploy();
  await userManagement.deployed();
  const userManagementAddress = userManagement.address;
  console.log(`✅ UserManagement deployed to: ${userManagementAddress}`);

  // Deploy QuestionManagement contract
  console.log("\n❓ Deploying QuestionManagement contract...");
  const QuestionManagement = await ethers.getContractFactory(
    "QuestionManagement"
  );
  const questionManagement = await QuestionManagement.deploy(
    userManagementAddress
  );
  await questionManagement.deployed();
  const questionManagementAddress = questionManagement.address;
  console.log(`✅ QuestionManagement deployed to: ${questionManagementAddress}`);

  // Deploy PaperManagement contract
  console.log("\n📄 Deploying PaperManagement contract...");
  const PaperManagement = await ethers.getContractFactory("PaperManagement");
  const paperManagement = await PaperManagement.deploy(
    userManagementAddress,
    questionManagementAddress
  );
  await paperManagement.deployed();
  const paperManagementAddress = paperManagement.address;
  console.log(`✅ PaperManagement deployed to: ${paperManagementAddress}`);

  // Deploy Discussion contract
  console.log("\n💬 Deploying Discussion contract...");
  const Discussion = await ethers.getContractFactory("Discussion");
  const discussion = await Discussion.deploy(userManagementAddress);
  await discussion.deployed();
  const discussionAddress = discussion.address;
  console.log(`✅ Discussion deployed to: ${discussionAddress}`);

  // Deploy main QuestionPaperSystem contract
  console.log("\n🏗️ Deploying QuestionPaperSystem contract...");
  const QuestionPaperSystem = await ethers.getContractFactory(
    "QuestionPaperSystem"
  );
  const questionPaperSystem = await QuestionPaperSystem.deploy();
  await questionPaperSystem.deployed();
  const questionPaperSystemAddress = questionPaperSystem.address;
  console.log(`✅ QuestionPaperSystem deployed to: ${questionPaperSystemAddress}`);

  // Set up roles and permissions
  console.log("\n🔐 Setting up roles and permissions...");
  await questionPaperSystem.grantRole(
    await questionPaperSystem.ADMIN_ROLE(),
    deployer.address
  );
  console.log(`✅ Granted ADMIN_ROLE to ${deployer.address}`);

  await userManagement.grantRole(
    await userManagement.ADMIN_ROLE(),
    questionPaperSystemAddress
  );
  await questionManagement.grantRole(
    await questionManagement.ADMIN_ROLE(),
    questionPaperSystemAddress
  );
  await paperManagement.grantRole(
    await paperManagement.ADMIN_ROLE(),
    questionPaperSystemAddress
  );
  await discussion.grantRole(
    await discussion.ADMIN_ROLE(),
    questionPaperSystemAddress
  );
  console.log("✅ Granted ADMIN_ROLE to QuestionPaperSystem in all contracts");

  // Initial subjects
  console.log("\n📚 Setting up initial subjects...");
  const subjects = [
    {
      name: "Mathematics",
      code: "MATH",
      description:
        "Advanced mathematics including calculus, algebra, and geometry",
    },
    {
      name: "Physics",
      code: "PHYS",
      description: "Classical and modern physics principles",
    },
    {
      name: "Chemistry",
      code: "CHEM",
      description: "Organic and inorganic chemistry",
    },
    {
      name: "Computer Science",
      code: "CS",
      description: "Programming, algorithms, and data structures",
    },
    {
      name: "English",
      code: "ENG",
      description: "Literature, grammar, and composition",
    },
  ];

  for (const subject of subjects) {
    await questionPaperSystem.createSubject(
      subject.name,
      subject.code,
      subject.description
    );
    console.log(`✅ Created subject: ${subject.name}`);
  }

  // Initial admin user
  console.log("\n👤 Creating initial admin user...");
  await questionPaperSystem.registerUser(
    "System Administrator",
    "admin@questionpaper.com",
    "System",
    1 // role = ADMIN
  );
  console.log("✅ Created initial admin user");

  console.log("\n🎉 Deployment completed successfully!");
  console.log("\n📋 Contract Addresses:");
  console.log(`   UserManagement: ${userManagementAddress}`);
  console.log(`   QuestionManagement: ${questionManagementAddress}`);
  console.log(`   PaperManagement: ${paperManagementAddress}`);
  console.log(`   Discussion: ${discussionAddress}`);
  console.log(`   QuestionPaperSystem: ${questionPaperSystemAddress}`);

  console.log("\n🔗 Next steps:");
  console.log("   1. Update .env files with contract addresses");
  console.log("   2. Start backend and AI services");
  console.log("   3. Test frontend integration");

  // Save deployment info
  const network = await provider.getNetwork();
  const deploymentInfo = {
    network: {
      chainId: network.chainId.toString(),
      name: network.name,
    },
    deployer: deployer.address,
    contracts: {
      UserManagement: userManagementAddress,
      QuestionManagement: questionManagementAddress,
      PaperManagement: paperManagementAddress,
      Discussion: discussionAddress,
      QuestionPaperSystem: questionPaperSystemAddress,
    },
    timestamp: new Date().toISOString(),
  };

  writeFileSync("deployment-info.json", JSON.stringify(deploymentInfo, null, 2));
  console.log("\n💾 Deployment info saved to deployment-info.json");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exit(1);
});
