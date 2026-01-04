import { ethers } from 'ethers';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
    console.log('🔧 Starting Role Granting Script...');

    // 1. Setup Provider and Signer
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

    const privateKey = process.env.ADMIN_PRIVATE_KEY;
    if (!privateKey) {
        throw new Error('ADMIN_PRIVATE_KEY not found in .env');
    }

    const wallet = new ethers.Wallet(privateKey, provider);
    console.log(`🔑 Connected as Admin: ${wallet.address}`);

    // 2. Load Contract ABI and Address
    const contractAddress = process.env.QUESTION_PAPER_SYSTEM_ADDRESS;
    if (!contractAddress) {
        throw new Error('QUESTION_PAPER_SYSTEM_ADDRESS not found in .env');
    }

    // Minimal ABI to grant roles
    const abi = [
        "function grantRole(bytes32 role, address account) external",
        "function hasRole(bytes32 role, address account) external view returns (bool)",
        "function CONTRIBUTOR_ROLE() external view returns (bytes32)"
    ];

    const contract = new ethers.Contract(contractAddress, abi, wallet);
    console.log(`📄 Contract Address: ${contractAddress}`);

    try {
        // 3. Get CONTRIBUTOR_ROLE hash
        // We can fetch it from contract or compute it
        // const contributorRole = await contract.CONTRIBUTOR_ROLE(); 
        // Or compute it manually to be safe if getter fails
        const contributorRole = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("CONTRIBUTOR_ROLE"));
        console.log(`🏷️  CONTRIBUTOR_ROLE Hash: ${contributorRole}`);

        // 4. Check if Admin already has the role
        const hasRole = await contract.hasRole(contributorRole, wallet.address);
        console.log(`❓ Admin has CONTRIBUTOR_ROLE: ${hasRole}`);

        if (!hasRole) {
            console.log('⚠️ Admin missing CONTRIBUTOR_ROLE. Granting now...');

            const tx = await contract.grantRole(contributorRole, wallet.address);
            console.log(`⏳ Transaction sent: ${tx.hash}`);

            await tx.wait();
            console.log('✅ Role granted successfully!');
        } else {
            console.log('✅ Admin already has the required role. No action needed.');
        }

    } catch (error) {
        console.error('❌ Error granting role:', error);
    }
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
