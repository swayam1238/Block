const ethers = require('ethers');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function main() {
    console.log('🧪 Starting Manual Question Submission...');

    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

    const privateKey = process.env.ADMIN_PRIVATE_KEY;
    const wallet = new ethers.Wallet(privateKey, provider);
    console.log(`🔑 Submitting as: ${wallet.address}`);

    const contractAddress = process.env.QUESTION_PAPER_SYSTEM_ADDRESS;
    const abi = [
        "function submitQuestion(string content, uint8 questionType, uint8 difficulty, uint256 marks, uint256 subjectId, uint256 moduleId, uint256 topicId, string ipfsHash, string encryptedContentHash, string encryptionKeyHash, bool isEncrypted) external"
    ];

    const contract = new ethers.Contract(contractAddress, abi, wallet);

    try {
        console.log('⏳ Sending transaction...');

        // Parameters matching the failed request
        const tx = await contract.submitQuestion(
            "Test Question Content", // content
            2, // questionType (LONG_ANSWER)
            2, // difficulty (HARD)
            5, // marks
            1, // subjectId
            1, // moduleId
            1, // topicId
            "QmTestHash", // ipfsHash
            "", // encryptedContentHash
            "", // encryptionKeyHash
            false // isEncrypted
        );

        console.log(`✅ Transaction sent: ${tx.hash}`);
        await tx.wait();
        console.log('🎉 Transaction confirmed!');

    } catch (error) {
        console.error('❌ Submission failed:', error);
        if (error.transaction) {
            console.log('Transaction data:', error.transaction.data);
        }
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
