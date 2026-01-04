const http = require('http');

const collegeAddress = '0x90F79bf6EB2c4f870365E785982E1f101E93b906';
const paperId = 1;
const url = `http://localhost:5000/api/papers/download/${paperId}?collegeAddress=${collegeAddress}`;

console.log(`📥 Simulating Download: ${url}`);

http.get(url, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log('✅ Response Status:', res.statusCode);
        try {
            const json = JSON.parse(data);
            if (json.success) {
                console.log('📦 Paper Data:');
                console.log(`   Title: ${json.data.paper.title}`);

                const questions = json.data.paper.questions;
                if (questions && questions.length > 0) {
                    console.log(`✅ Questions Found: ${questions.length}`);
                    console.log(`   First Question: ${JSON.stringify(questions[0])}`);
                } else {
                    console.log('❌ Questions Array is EMPTY or MISSING in response!');
                    console.log('   Paper Content Keys:', Object.keys(json.data.paper));
                    if (json.data.paper.questionIds) {
                        console.log(`   Question IDs present: ${json.data.paper.questionIds}`);
                    }
                }
            } else {
                console.log('❌ Request Failed:', json.message);
            }
        } catch (e) {
            console.error('❌ Failed to parse JSON:', e.message);
            console.log('Raw Data:', data.substring(0, 200));
        }
    });

}).on('error', (err) => {
    console.error('❌ Request Failed:', err.message);
});
