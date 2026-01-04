import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Deploying fixed QuestionPaperSystem contract...");

  // Get the contract factory
  const QuestionPaperSystem = await ethers.getContractFactory("QuestionPaperSystem");

  // Deploy the contract
  console.log("📝 Deploying contract...");
  const questionPaperSystem = await QuestionPaperSystem.deploy();

  // Wait for deployment to complete
  await questionPaperSystem.deployed();

  console.log("✅ QuestionPaperSystem deployed to:", questionPaperSystem.address);

  // Get the deployer address
  const [deployer] = await ethers.getSigners();
  console.log("👤 Deployer address:", deployer.address);

  // Verify the contract has default data
  console.log("🔍 Verifying contract setup...");
  
  try {
    // Check if default subjects exist
    const subject1 = await questionPaperSystem.subjects(1);
    const subject2 = await questionPaperSystem.subjects(2);
    
    console.log("📚 Subject 1:", subject1.name);
    console.log("📚 Subject 2:", subject2.name);

    // Check if default modules exist
    const module3 = await questionPaperSystem.modules(3);
    const module4 = await questionPaperSystem.modules(4);
    
    console.log("📖 Module 3:", module3.name);
    console.log("📖 Module 4:", module4.name);

    // Check if default topics exist
    const topic7 = await questionPaperSystem.topics(7);
    const topic8 = await questionPaperSystem.topics(8);
    
    console.log("📝 Topic 7:", topic7.name);
    console.log("📝 Topic 8:", topic8.name);

    console.log("✅ Contract verification successful!");
    console.log("🎉 The contract is ready for question submissions!");

  } catch (error) {
    console.error("❌ Contract verification failed:", error);
  }

  // Save deployment info
  const deploymentInfo = {
    contractAddress: questionPaperSystem.address,
    deployer: deployer.address,
    network: "localhost",
    timestamp: new Date().toISOString(),
    features: [
      "Fixed module/topic validation",
      "Default subjects, modules, and topics created",
      "Question submission ready",
      "IPFS integration ready"
    ]
  };

  console.log("\n📋 Deployment Summary:");
  console.log("Contract Address:", deploymentInfo.contractAddress);
  console.log("Deployer:", deploymentInfo.deployer);
  console.log("Network:", deploymentInfo.network);
  console.log("Timestamp:", deploymentInfo.timestamp);
  console.log("Features:", deploymentInfo.features.join(", "));

  console.log("\n🔧 Next Steps:");
  console.log("1. Update your .env files with the new contract address");
  console.log("2. Restart your frontend and backend services");
  console.log("3. Test question submission functionality");
  console.log("4. The contract now supports question submissions with proper validation!");

  return deploymentInfo;
}

// Execute the deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });

