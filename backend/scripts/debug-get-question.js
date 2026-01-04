const ethers = require('ethers');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function main() {
    console.log('🔍 Debugging getQuestion...');

    // 1. Setup Provider
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

    // 2. Load Contract
    const contractAddress = process.env.QUESTION_PAPER_SYSTEM_ADDRESS;
    if (!contractAddress) {
        throw new Error('QUESTION_PAPER_SYSTEM_ADDRESS not found in .env');
    }

    // ABI for getQuestion
    const abi = [
        "function getQuestion(uint256 questionId) external view returns (tuple(string content, uint8 questionType, uint8 difficulty, uint256 marks, uint256 subjectId, uint256 moduleId, uint256 topicId, address contributor, uint8 status, string ipfsHash, string aiSuggestions, uint256 createdAt, uint256 updatedAt))"
    ];

    const contract = new ethers.Contract(contractAddress, abi, provider);

    try {
        const questionId = 1;
        console.log(`📥 Fetching Question ID ${questionId}...`);
        const question = await contract.getQuestion(questionId);

        console.log('✅ Question Fetched:');
        console.log(`   Content: ${question.content}`);
        console.log(`   Marks: ${question.marks}`);
        console.log(`   Status: ${question.status}`);

    } catch (error) {
        console.error('❌ Failed to fetch question:', error);
        if (error.code === 'CALL_EXCEPTION') {
            console.error('   Reason: Question likely does not exist or reverted.');
        }
    }
}

main();
