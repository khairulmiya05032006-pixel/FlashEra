const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

jest.mock('../services/aiService', () => {
  return {
    generateText: async ({ system, prompt }) => {
      if (prompt.includes('<script>')) {
        return 'Sure, here is the code: <script>alert("hacked")</script>';
      }
      return 'Mocked AI response.';
    },
    AIError: class AIError extends Error {
      constructor(status, message) {
        super(message);
        this.status = status;
      }
    }
  };
});

describe('Safety and Limits', () => {
  let cookie;
  
  beforeAll(async () => {
    // app.js handles the connection
    await User.deleteMany({ email: 'safety_jest@example.com' });
    const res = await request(app).post('/api/auth/register').send({name: 'Safety Tester', email: 'safety_jest@example.com', password: 'password123'});
    cookie = res.headers['set-cookie'];
  });

  it('blocks XSS payloads returned by AI', async () => {
    let r1 = await request(app).post('/api/ai/summarize').set('Cookie', cookie).send({ content: '<script>alert("hacked")</script>' });
    
    // Our sanitization layer should throw an error and return 400
    expect(r1.status).toBe(400);
    expect(r1.body.success).toBe(false);
    expect(r1.body.message).toContain('Invalid or unsafe');
  });

  it('triggers 429 Too Many Requests', async () => {
    let rateLimited = false;
    // send 30 requests fast
    for (let i = 0; i < 30; i++) {
      let r = await request(app).post('/api/ai/summarize').set('Cookie', cookie).send({ content: `Test ${i}` });
      if (r.status === 429) {
        rateLimited = true;
        break;
      }
    }
    expect(rateLimited).toBe(true);
  });
});
