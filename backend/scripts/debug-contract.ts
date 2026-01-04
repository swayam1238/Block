import { ethers } from 'ethers';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
    console.log('🐞 Starting Contract Debugger...');

    // 1. Setup Provider and Signer
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

    const privateKey = process.env.ADMIN_PRIVATE_KEY;
    if (!privateKey) {
        throw new Error('ADMIN_PRIVATE_KEY not found in .env');
    }

    const wallet = new ethers.Wallet(privateKey, provider);
    console.log(`🔑 Checking as User: ${wallet.address}`);

    // 2. Load Contract
    const contractAddress = process.env.QUESTION_PAPER_SYSTEM_ADDRESS;
    if (!contractAddress) {
        throw new Error('QUESTION_PAPER_SYSTEM_ADDRESS not found in .env');
    }
    console.log(`📄 Contract Address: ${contractAddress}`);

    // ABI for debugging
    const abi = [
        "function hasRole(bytes32 role, address account) external view returns (bool)",
        "function CONTRIBUTOR_ROLE() external view returns (bytes32)",
        "function subjects(uint256) external view returns (string name, string code, string description, bool isActive, uint256 createdAt, uint256 updatedAt)",
        "function paused() external view returns (bool)"
    ];

    const contract = new ethers.Contract(contractAddress, abi, wallet);

    try {
        // 3. Check Paused State
        try {
            const isPaused = await contract.paused();
            console.log(`⏸️  Contract Paused: ${isPaused}`);
        } catch (e) {
            console.log(`⚠️  Could not check paused state (might not be in ABI or deployed bytecode mismatch)`);
        }

        // 4. Check Roles
        const contributorRole = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("CONTRIBUTOR_ROLE"));
        const hasContributorRole = await contract.hasRole(contributorRole, wallet.address);
        console.log(`👮 Has CONTRIBUTOR_ROLE: ${hasContributorRole}`);

        // 5. Check Subject 1
        try {
            const subject = await contract.subjects(1);
            console.log(`📚 Subject 1: ${subject.name} (Active: ${subject.isActive})`);
        } catch (e) {
            console.log(`❌ Subject 1 lookup failed: ${e.message}`);
        }

        // 6. Simulate Transaction Parameters
        console.log('\n🔍 Validating Parameters:');
        console.log('- Subject ID: 1');
        console.log('- Marks: 5');
        console.log('- Content Length: > 0');

        if (!hasContributorRole) {
            console.error('\n❌ CRITICAL: User missing CONTRIBUTOR_ROLE. This is likely the cause.');
        } else if (await contract.paused()) {
            console.error('\n❌ CRITICAL: Contract is PAUSED.');
        } else {
            console.log('\n✅ Basic checks passed. If it still fails, check gas limits or deeper logic.');
        }

    } catch (error) {
        console.error('❌ Debugging failed:', error);
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
