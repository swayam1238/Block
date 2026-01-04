const axios = require('axios');

async function main() {
    const collegeAddress = '0x90F79bf6EB2c4f870365E785982E1f101E93b906';
    const url = `http://localhost:5000/api/papers/scheduled/${collegeAddress}`;

    console.log(`🔍 Querying API: ${url}`);

    try {
        const response = await axios.get(url);
        console.log('✅ API Response Status:', response.status);
        console.log('📦 API Response Data:', JSON.stringify(response.data, null, 2));

        if (response.data.data && response.data.data.length > 0) {
            console.log('🎉 SUCCESS: API is returning papers!');
        } else {
            console.log('❌ FAILURE: API returned empty list.');
        }

    } catch (error) {
        console.error('❌ API Request Failed:', error.message);
        if (error.response) {
            console.error('   Status:', error.response.status);
            console.error('   Data:', error.response.data);
        }
    }
}

main();
