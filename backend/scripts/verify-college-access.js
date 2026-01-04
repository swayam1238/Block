const ethers = require('ethers');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function main() {
    console.log('🎓 Verifying College Rep Access...');

    // 1. Setup Provider
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

    // 2. Load Contract
    const contractAddress = process.env.QUESTION_PAPER_SYSTEM_ADDRESS;
    if (!contractAddress) {
        throw new Error('QUESTION_PAPER_SYSTEM_ADDRESS not found in .env');
    }
    console.log(`📄 Contract Address: ${contractAddress}`);

    // ABI for getQuestionPaper
    const abi = [
        "function getQuestionPaper(uint256 paperId) external view returns (tuple(string title, uint256 subjectId, uint256 totalMarks, uint256 duration, uint256[] questionIds, string answerKeyIpfsHash, string encryptedAnswerKeyHash, string encryptionKeyHash, bool isAnswerKeyEncrypted, uint256 releaseDate, bool isReleased, address[] assignedColleges, string ipfsHash, address createdBy, uint256 createdAt, uint256 updatedAt))"
    ];

    const contract = new ethers.Contract(contractAddress, abi, provider);

    // 3. Target College Rep Address
    // From user logs: 0x90F79bf6EB2c4f870365E785982E1f101E93b906
    const targetCollegeRep = '0x90F79bf6EB2c4f870365E785982E1f101E93b906';
    console.log(`🎯 Target College Rep: ${targetCollegeRep}`);

    try {
        // 4. Fetch Paper ID 1
        console.log('📥 Fetching Paper ID 1...');
        const paper = await contract.getQuestionPaper(1);

        console.log('📝 Paper Details:');
        console.log(`   Title: ${paper.title}`);
        console.log(`   Assigned Colleges: ${paper.assignedColleges}`);

        // 5. Verify Access
        const isAssigned = paper.assignedColleges.includes(targetCollegeRep);
        console.log(`\n🔐 Access Check:`);
        if (isAssigned) {
            console.log(`✅ SUCCESS: College Rep ${targetCollegeRep} IS assigned to this paper.`);
        } else {
            console.error(`❌ FAILURE: College Rep ${targetCollegeRep} is NOT assigned.`);
        }

        // 6. Check Schedule
        const currentTimestamp = Math.floor(Date.now() / 1000);
        // Note: scheduledTimestamp is in IPFS metadata, not directly on chain struct in this ABI version
        // But releaseDate is on chain.
        console.log(`   Release Date: ${new Date(paper.releaseDate * 1000).toISOString()}`);

    } catch (error) {
        console.error('❌ Verification failed:', error);
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
