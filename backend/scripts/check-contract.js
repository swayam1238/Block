const { ethers } = require('ethers');
require('dotenv').config();

async function main() {
    const rpcUrl = process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545';
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

    const address = process.env.QUESTION_PAPER_SYSTEM_ADDRESS;
    console.log(`Checking address: ${address} on ${rpcUrl}`);

    try {
        const code = await provider.getCode(address);
        if (code === '0x') {
            console.log('❌ No contract code found at this address!');
        } else {
            console.log('✅ Contract code found! Length:', code.length);
        }
    } catch (error) {
        console.error('Error checking contract:', error);
    }
}

main();
