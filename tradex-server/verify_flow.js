const axios = require('axios');

async function runVerification() {
  console.log('--- TradeX Phase 1 Verification ---');
  
  try {
    const email = `testuser_${Date.now()}@example.com`;
    const password = 'securepassword123';
    
    console.log(`[1] Registering user: ${email}...`);
    const regRes = await axios.post('http://localhost:5000/api/v1/auth/register', {
      email,
      password,
      fullName: 'Test Automation User',
      panNumber: 'ABCDE1234F'
    });
    console.log('    Success! Registered User ID:', regRes.data.user.id);

    console.log(`[2] Logging in user: ${email}...`);
    const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
      email,
      password
    });
    console.log('    Success!');
    
    console.log(`\n[3] GENERATED JWT:`);
    console.log(`    ${loginRes.data.token}\n`);
    
    console.log(`[4] Fetching /me endpoint...`);
    const meRes = await axios.get('http://localhost:5000/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${loginRes.data.token}` }
    });
    console.log('    Success! Current User DB Cash Balance:', meRes.data.user.cash_balance);
    
    console.log('\n--- Verification Complete ---');
  } catch (err) {
    if (err.response) {
      console.error('Error Response:', err.response.data);
    } else {
      console.error('Connection Error:', err.message);
      console.log('Please ensure the PostgreSQL server is running and the tradex-server is started.');
    }
  }
}

runVerification();
