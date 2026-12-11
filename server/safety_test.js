const axios = require('axios');
const http = require('http');

(async () => {
  try {
    const api = axios.create({ baseURL: 'http://localhost:5000/api', withCredentials: true });
    
    console.log("--- STARTING SAFETY & LIMITS VERIFICATION ---");
    
    // 1. Register/Login
    let cookie = '';
    try {
      const res = await api.post('/auth/register', { name: 'Safety Tester', email: 'safety@example.com', password: 'password123' });
      cookie = res.headers['set-cookie'][0];
    } catch (e) {
      const res = await api.post('/auth/login', { email: 'safety@example.com', password: 'password123' });
      cookie = res.headers['set-cookie'][0];
    }
    api.defaults.headers.Cookie = cookie;

    // 2. Test Input Validation / XSS Protection
    console.log("\n[TEST 1] Testing XSS / Malicious Input Rejection");
    try {
      const res = await api.post('/ai/summarize', { content: '<script>alert("hacked")</script> and normal text' });
      console.log("RESULT:", JSON.stringify(res.data));
    } catch (err) {
      console.log("BLOCKED SUCCESSFULLY. Status:", err.response?.status, "Message:", err.response?.data?.message);
    }

    // 3. Test Rate Limiter (20 requests per minute per user)
    console.log("\n[TEST 2] Spamming API to trigger 429 Too Many Requests limit...");
    let successCount = 0;
    let rateLimitTriggered = false;
    
    for (let i = 1; i <= 25; i++) {
      try {
        await api.post('/ai/summarize', { content: `Test message ${i}` });
        successCount++;
        process.stdout.write('.');
      } catch (err) {
        if (err.response?.status === 429) {
          console.log(`\nRATE LIMIT HIT on request #${i}!`);
          console.log("Message:", err.response?.data?.message);
          rateLimitTriggered = true;
          break;
        } else if (err.response?.status === 400 && err.response?.data?.message.includes('Invalid or unsafe')) {
           // wait, AI might see "Test message i" as empty/invalid and trigger the refusal instruction!
           process.stdout.write('x');
        } else {
           console.log("Unexpected error on request", i, ":", err.message);
        }
      }
    }
    
    console.log(`\nSuccessfully completed ${successCount} requests before blocking.`);
    
    console.log("\n--- SAFETY & LIMITS VERIFICATION COMPLETE ---");

  } catch (err) {
    console.error('ERROR:', err.message);
  }
})();
