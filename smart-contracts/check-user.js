const { ethers } = require('hardhat');

async function main() {
  const QuestionPaperSystem = await ethers.getContractFactory('QuestionPaperSystem');
  const contract = QuestionPaperSystem.attach('0x68B1D87F95878fE05B998F19b66F4baba5De1aed'); // Updated with latest deployment
  
  const testAddress = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC';
  console.log('Checking user:', testAddress);
  
  try {
    const user = await contract.getUser(testAddress);
    console.log('User data:', {
      name: user.name,
      email: user.email,
      college: user.college,
      role: user.role.toString(),
      isActive: user.isActive,
      createdAt: user.createdAt.toString()
    });
    
    if (user.createdAt.gt(0)) {
      console.log('USER IS ALREADY REGISTERED!');
    } else {
      console.log('User is not registered');
    }

    // Also check all accounts 0-9
    console.log('\nChecking all accounts:');
    const accounts = await ethers.getSigners();
    for (let i = 0; i < Math.min(accounts.length, 10); i++) {
      const addr = accounts[i].address;
      const userData = await contract.getUser(addr);
      if (userData.createdAt.gt(0)) {
        console.log(`Account ${i} (${addr}): REGISTERED as ${userData.name}`);
      } else {
        console.log(`Account ${i} (${addr}): Not registered`);
      }
    }
    
  } catch (error) {
    console.log('Error:', error.message);
  }
}

main().catch(console.error);

