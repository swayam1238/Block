const ethers = require('ethers');
const path = require('path');
const http = require('http');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function main() {
    console.log('🔍 Debugging Latest Paper Content...');

    // 1. Setup Provider
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

    // 2. Load Contract
    const contractAddress = process.env.QUESTION_PAPER_SYSTEM_ADDRESS;
    if (!contractAddress) {
        throw new Error('QUESTION_PAPER_SYSTEM_ADDRESS not found in .env');
    }

    // ABI for getPaperCount and getQuestionPaper
    const abi = [
        "function getPaperCount() external view returns (uint256)",
        "function getQuestionPaper(uint256 paperId) external view returns (tuple(string title, uint256 subjectId, uint256 totalMarks, uint256 duration, uint256[] questionIds, string answerKeyIpfsHash, string encryptedAnswerKeyHash, string encryptionKeyHash, bool isAnswerKeyEncrypted, uint256 releaseDate, bool isReleased, address[] assignedColleges, string ipfsHash, address createdBy, uint256 createdAt, uint256 updatedAt))"
    ];

    const contract = new ethers.Contract(contractAddress, abi, provider);

    try {
        // 3. Get Paper Count
        const count = await contract.getPaperCount();
        const paperId = count.toNumber();
        console.log(`📊 Total Papers: ${paperId}`);

        if (paperId === 0) {
            console.log('❌ No papers found on blockchain.');
            return;
        }

        // 4. Fetch Latest Paper
        console.log(`📥 Fetching Paper ID ${paperId}...`);
        const paper = await contract.getQuestionPaper(paperId);
        console.log(`   Title: ${paper.title}`);
        console.log(`   IPFS Hash: ${paper.ipfsHash}`);

        if (!paper.ipfsHash) {
            console.log('❌ No IPFS Hash found for this paper.');
            return;
        }

        // 5. Fetch IPFS Content (via local IPFS gateway or mock)
        // Since we don't have easy access to the IPFS service instance here, 
        // we'll try to fetch via the public gateway or local gateway if running.
        // Or we can try to use the backend API to download it (which uses the service).

        // Let's try the backend download endpoint first as it's easier
        // We need a valid college address assigned to it.
        // If not assigned, we can't download via API.
        // So let's try to fetch from local IPFS gateway directly.

        const ipfsUrl = `http://localhost:8080/ipfs/${paper.ipfsHash}`;
        console.log(`🌐 Fetching from IPFS Gateway: ${ipfsUrl}`);

        http.get(ipfsUrl, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    console.log('\n📄 IPFS Content Preview:');
                    console.log(`   Title: ${json.title}`);
                    console.log(`   Questions Array Exists? ${!!json.questions}`);
                    if (json.questions) {
                        console.log(`   Questions Count: ${json.questions.length}`);
                        if (json.questions.length > 0) {
                            console.log(`   First Question: ${JSON.stringify(json.questions[0]).substring(0, 100)}...`);
                        }
                    } else {
                        console.error('❌ "questions" array is MISSING in IPFS data!');
                    }
                } catch (e) {
                    console.error('❌ Failed to parse IPFS JSON:', e.message);
                    console.log('Raw Data:', data.substring(0, 200));
                }
            });
        }).on('error', (err) => {
            console.error('❌ Failed to fetch from IPFS Gateway:', err.message);
            console.log('⚠️ Note: If you are using Mock IPFS, this script cannot fetch it via gateway.');
        });

    } catch (error) {
        console.error('❌ Debug failed:', error);
    }
}

main();
