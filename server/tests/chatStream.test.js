const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const ChatMessage = require('../models/ChatMessage');
const mongoose = require('mongoose');

jest.mock('../services/aiService', () => {
  return {
    streamText: async function* ({ system, messages, temperature }) {
      yield "Hello";
      yield " World";
    },
    AIError: class AIError extends Error {
      constructor(status, message) {
        super(message);
        this.status = status;
      }
    }
  };
});

describe('Chat API Streaming', () => {
  let cookie;
  let user;
  let conversationId;

  beforeAll(async () => {
    await User.deleteMany({ email: 'stream1@example.com' });
    const res1 = await request(app).post('/api/auth/register').send({name: 'Stream', email: 'stream1@example.com', password: 'password123'});
    cookie = res1.headers['set-cookie'];
    const me1 = await request(app).get('/api/auth/me').set('Cookie', cookie);
    user = me1.body.data;
    
    const convRes = await request(app).post('/api/chat/conversations').set('Cookie', cookie).send({ title: 'Stream test' });
    conversationId = convRes.body.data.conversation._id;
  });

  afterAll(async () => {
    await User.deleteMany({ email: 'stream1@example.com' });
    await Conversation.deleteMany({ userId: user._id });
    await ChatMessage.deleteMany({ userId: user._id });
    await mongoose.connection.close();
  });

  it('POST /messages streams SSE chunks', async () => {
    const res = await request(app)
      .post(`/api/chat/conversations/${conversationId}/messages`)
      .set('Cookie', cookie)
      .set('Accept', 'text/event-stream')
      .send({ content: 'Say hello' });

    expect(res.status).toBe(200);
    const dataBuffer = res.text;

    expect(dataBuffer).toContain('event: start');
    expect(dataBuffer).toContain('event: chunk');
    expect(dataBuffer).toContain('data: {"text":"Hello"}');
    expect(dataBuffer).toContain('data: {"text":" World"}');
    expect(dataBuffer).toContain('event: done');

    // Verify the message was persisted
    const msgs = await ChatMessage.find({ conversationId });
    expect(msgs.length).toBe(2); // user message + assistant message
    expect(msgs[1].content).toBe('Hello World');
    expect(msgs[1].interrupted).toBe(false);
  });
});
