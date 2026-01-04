const http = require('http');

const collegeAddress = '0x90F79bf6EB2c4f870365E785982E1f101E93b906';
const url = `http://localhost:5000/api/papers/scheduled/${collegeAddress}`;

console.log(`🔍 Querying API: ${url}`);

http.get(url, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log('✅ API Response Status:', res.statusCode);
        try {
            const jsonData = JSON.parse(data);
            console.log('📦 API Response Data:', JSON.stringify(jsonData, null, 2));

            if (jsonData.data && jsonData.data.length > 0) {
                console.log('🎉 SUCCESS: API is returning papers!');
            } else {
                console.log('❌ FAILURE: API returned empty list.');
            }
        } catch (e) {
            console.error('❌ Failed to parse JSON:', e.message);
            console.log('Raw Data:', data);
        }
    });

}).on('error', (err) => {
    console.error('❌ API Request Failed:', err.message);
});
