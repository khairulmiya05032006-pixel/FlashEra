const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const ChatMessage = require('../models/ChatMessage');
const mongoose = require('mongoose');

jest.mock('../services/aiService', () => {
  return {
    streamText: async function* ({ system, messages, temperature }) {
      for (let i = 0; i < 10; i++) {
         yield `Chunk${i}`;
         await new Promise(r => setTimeout(r, 50));
      }
    },
    AIError: class AIError extends Error {
      constructor(status, message) {
        super(message);
        this.status = status;
      }
    }
  };
});

describe('Chat API Streaming Abort', () => {
  let cookie;
  let user;
  let conversationId;

  beforeAll(async () => {
    await User.deleteMany({ email: 'streamabort@example.com' });
    const res1 = await request(app).post('/api/auth/register').send({name: 'Stream', email: 'streamabort@example.com', password: 'password123'});
    cookie = res1.headers['set-cookie'];
    const me1 = await request(app).get('/api/auth/me').set('Cookie', cookie);
    user = me1.body.data;
    
    const convRes = await request(app).post('/api/chat/conversations').set('Cookie', cookie).send({ title: 'Stream test' });
    conversationId = convRes.body.data.conversation._id;
  });

  afterAll(async () => {
    await User.deleteMany({ email: 'streamabort@example.com' });
    await Conversation.deleteMany({ userId: user._id });
    await ChatMessage.deleteMany({ userId: user._id });
    await mongoose.connection.close();
  });

  it('abort mid-stream persists partial text', async () => {
    await new Promise((resolve, reject) => {
      const req = request(app)
        .post(`/api/chat/conversations/${conversationId}/messages`)
        .set('Cookie', cookie)
        .set('Accept', 'text/event-stream')
        .send({ content: 'Say hello' })
        .buffer(false);

      const httpRequest = req.end();
      
      let gotChunk = false;
      httpRequest.on('response', (res) => {
        res.on('data', (chunk) => {
          const str = chunk.toString();
          if (str.includes('Chunk0')) {
             if (!gotChunk) {
               gotChunk = true;
               setTimeout(() => {
                 httpRequest.abort();
                 resolve();
               }, 100);
             }
          }
        });
      });
    });

    await new Promise(r => setTimeout(r, 200));

    const msgs = await ChatMessage.find({ conversationId }).sort({ createdAt: 1 });
    expect(msgs.length).toBe(2); 
    expect(msgs[1].content).toContain('Chunk0');
    expect(msgs[1].content).not.toContain('Chunk9');
    expect(msgs[1].interrupted).toBe(true);
  });
});

