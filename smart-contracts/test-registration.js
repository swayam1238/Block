const { ethers } = require('hardhat');

async function main() {
  const QuestionPaperSystem = await ethers.getContractFactory('QuestionPaperSystem');
  const contract = QuestionPaperSystem.attach('0x68B1D87F95878fE05B998F19b66F4baba5De1aed'); // Updated with latest deployment
  
  // Get accounts
  const accounts = await ethers.getSigners();
  const account2 = accounts[2]; // Account 2
  
  console.log('Testing registration with Account 2:', account2.address);
  
  try {
    // Test registration parameters
    const name = "Test User";
    const email = "test@example.com";
    const college = "Test College";
    const role = 2; // COLLEGE_REP
    
    console.log('Registration parameters:');
    console.log('- Name:', name);
    console.log('- Email:', email);
    console.log('- College:', college);
    console.log('- Role:', role, '(COLLEGE_REP)');
    
    // Check if user is already registered
    const existingUser = await contract.getUser(account2.address);
    console.log('Existing user createdAt:', existingUser.createdAt.toString());
    
    if (existingUser.createdAt.gt(0)) {
      console.log('❌ User is already registered!');
      return;
    }
    
    // Try to estimate gas
    console.log('\nEstimating gas...');
    const gasEstimate = await contract.estimateGas.registerUser(name, email, college, role);
    console.log('✅ Gas estimate:', gasEstimate.toString());
    
    // Try to register
    console.log('\nRegistering user...');
    const tx = await contract.connect(account2).registerUser(name, email, college, role);
    console.log('✅ Transaction sent:', tx.hash);
    
    // Wait for confirmation
    const receipt = await tx.wait();
    console.log('✅ Transaction confirmed in block:', receipt.blockNumber);
    
    // Verify registration
    const newUser = await contract.getUser(account2.address);
    console.log('\n✅ Registration successful!');
    console.log('New user data:', {
      name: newUser.name,
      email: newUser.email,
      college: newUser.college,
      role: newUser.role.toString(),
      isActive: newUser.isActive,
      createdAt: newUser.createdAt.toString()
    });
    
  } catch (error) {
    console.log('❌ Error:', error.message);
    
    // Try to decode the error if it's a revert
    if (error.data) {
      try {
        const decodedError = contract.interface.parseError(error.data);
        console.log('Decoded error:', decodedError);
      } catch (decodeError) {
        console.log('Could not decode error data');
      }
    }
  }
}

main().catch(console.error);
