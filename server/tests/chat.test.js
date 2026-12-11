const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const ChatMessage = require('../models/ChatMessage');
const mongoose = require('mongoose');

describe('Chat API CRUD', () => {
  let cookie;
  let cookie2;
  let user1;
  let user2;

  beforeAll(async () => {
    await User.deleteMany({ email: { $in: ['chat1@example.com', 'chat2@example.com'] } });
    
    const res1 = await request(app).post('/api/auth/register').send({name: 'User 1', email: 'chat1@example.com', password: 'password123'});
    cookie = res1.headers['set-cookie'];
    const me1 = await request(app).get('/api/auth/me').set('Cookie', cookie);
    user1 = me1.body.data;

    const res2 = await request(app).post('/api/auth/register').send({name: 'User 2', email: 'chat2@example.com', password: 'password123'});
    cookie2 = res2.headers['set-cookie'];
    const me2 = await request(app).get('/api/auth/me').set('Cookie', cookie2);
    user2 = me2.body.data;
  });

  afterAll(async () => {
    await User.deleteMany({ email: { $in: ['chat1@example.com', 'chat2@example.com'] } });
    await Conversation.deleteMany({ userId: { $in: [user1._id, user2._id] } });
    await ChatMessage.deleteMany({ userId: { $in: [user1._id, user2._id] } });
    await mongoose.connection.close();
  });

  let conversationId;

  it('POST /conversations returns 201 with a conversation', async () => {
    const res = await request(app).post('/api/chat/conversations').set('Cookie', cookie).send({ title: 'My first chat' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.conversation.title).toBe('My first chat');
    expect(res.body.data.conversation.userId).toBe(user1._id.toString());
    conversationId = res.body.data.conversation._id;
  });

  it('GET /conversations returns only current user conversations', async () => {
    // Create one for user 2
    await request(app).post('/api/chat/conversations').set('Cookie', cookie2).send({ title: 'User 2 chat' });

    const res = await request(app).get('/api/chat/conversations').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body.data.conversations.length).toBe(1);
    expect(res.body.data.conversations[0].title).toBe('My first chat');
  });

  it('GET /conversations/:id returns 404 for another user conversation', async () => {
    const res = await request(app).get(`/api/chat/conversations/${conversationId}`).set('Cookie', cookie2);
    expect(res.status).toBe(404);
  });

  it('PATCH /conversations/:id updates metadata', async () => {
    const res = await request(app).patch(`/api/chat/conversations/${conversationId}`).set('Cookie', cookie).send({ title: 'Renamed Chat', temperature: 0.5 });
    expect(res.status).toBe(200);
    expect(res.body.data.conversation.title).toBe('Renamed Chat');
    expect(res.body.data.conversation.temperature).toBe(0.5);
  });

  it('DELETE cascades messages', async () => {
    // Create a dummy message
    await ChatMessage.create({ conversationId, userId: user1._id, role: 'user', content: 'hello' });
    let count = await ChatMessage.countDocuments({ conversationId });
    expect(count).toBe(1);

    const res = await request(app).delete(`/api/chat/conversations/${conversationId}`).set('Cookie', cookie);
    expect(res.status).toBe(200);

    count = await ChatMessage.countDocuments({ conversationId });
    expect(count).toBe(0); // cascaded
  });
});
