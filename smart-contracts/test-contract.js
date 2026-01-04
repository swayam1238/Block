const { ethers } = require('hardhat');

async function main() {
  const provider = ethers.provider;
  
  // Check if contract has code (updated with latest deployment)
  const contractAddress = '0x68B1D87F95878fE05B998F19b66F4baba5De1aed';
  const code = await provider.getCode(contractAddress);
  console.log('Contract address:', contractAddress);
  console.log('Contract code length:', code.length);
  console.log('Has code:', code !== '0x');
  
  if (code !== '0x') {
    // Try to interact with the contract
    const QuestionPaperSystem = await ethers.getContractFactory('QuestionPaperSystem');
    const contract = QuestionPaperSystem.attach(contractAddress);
    
    try {
      const paused = await contract.paused();
      console.log('Contract paused status:', paused);
    } catch (error) {
      console.log('Error calling paused():', error.message);
    }
    
    try {
      const count = await contract.getQuestionCount();
      console.log('Question count:', count.toString());
    } catch (error) {
      console.log('Error calling getQuestionCount():', error.message);
    }
    
    // Try to check a user that we know was registered
    try {
      const testAddress = '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc';
      const user = await contract.getUser(testAddress);
      console.log('User data for', testAddress, ':', user);
    } catch (error) {
      console.log('Error calling getUser():', error.message);
    }
  }
}

main().catch(console.error);

