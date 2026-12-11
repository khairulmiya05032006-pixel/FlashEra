const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const Document = require('../models/Document');

describe('AI Routes Integration', () => {
  let cookie;
  let docId;

  beforeAll(async () => {
    await User.deleteMany({ email: 'ai.test@example.com' });
    const res = await request(app).post('/api/auth/register').send({name: 'AI Tester', email: 'ai.test@example.com', password: 'password123'});
    cookie = res.headers['set-cookie'];
    
    // Create a dummy document
    const user = await User.findOne({ email: 'ai.test@example.com' });
    const doc = await Document.create({
      originalName: 'TestDoc.txt',
      filename: 'dummy.txt',
      storedName: 'dummy_stored.txt',
      size: 100,
      mimeType: 'text/plain',
      fileType: 'TEXT',
      owner: user._id,
      userId: user._id, // Add userId to satisfy schema
      extractedText: 'This document explains the quarterly earnings. Q1 was great. Action: Schedule Q2 planning meeting.'
    });
    docId = doc._id;
  });

  jest.setTimeout(60000);

  it('1. Summarize Note', async () => {
    const res = await request(app).post('/api/ai/summarize').set('Cookie', cookie)
      .send({ content: 'FlashEra is a productivity app. It has tasks, notes, documents, and meetings.' });
    console.log('\n--- 1. SUMMARIZE NOTE ---', JSON.stringify(res.body, null, 2));
    expect(res.body.success).toBe(true);
  });

  it('2. Improve Writing', async () => {
    const res = await request(app).post('/api/ai/improve').set('Cookie', cookie)
      .send({ content: 'i is very good at code', instruction: 'Make it sound professional' });
    console.log('\n--- 2. IMPROVE WRITING ---', JSON.stringify(res.body, null, 2));
    expect(res.body.success).toBe(true);
  });

  it('3. Extract Tasks', async () => {
    const res = await request(app).post('/api/ai/extract-tasks').set('Cookie', cookie)
      .send({ content: 'Hey team, we need to update the landing page by Friday. Also email the client.' });
    console.log('\n--- 3. EXTRACT TASKS ---', JSON.stringify(res.body, null, 2));
    expect(res.body.success).toBe(true);
  });

  it('4. Generate Title', async () => {
    const res = await request(app).post('/api/ai/generate-title').set('Cookie', cookie)
      .send({ content: 'In this meeting we discussed the Q3 roadmap, including launching new features.' });
    console.log('\n--- 4. GENERATE TITLE ---', JSON.stringify(res.body, null, 2));
    expect(res.body.success).toBe(true);
  });

  it('5. Continue Writing', async () => {
    const res = await request(app).post('/api/ai/continue').set('Cookie', cookie)
      .send({ content: 'The sky was dark and stormy.' });
    console.log('\n--- 5. CONTINUE WRITING ---', JSON.stringify(res.body, null, 2));
    expect(res.body.success).toBe(true);
  });

  it('6. Meeting Action Items', async () => {
    const res = await request(app).post('/api/ai/meeting-action-items').set('Cookie', cookie)
      .send({ content: 'Meeting Title: Sync. Notes: Please fix the login bug. Bob will review the PR.' });
    console.log('\n--- 6. MEETING ACTION ITEMS ---', JSON.stringify(res.body, null, 2));
    expect(res.body.success).toBe(true);
  });

  it('7. Summarize Document', async () => {
    const res = await request(app).post('/api/ai/summarize-document').set('Cookie', cookie)
      .send({ documentId: docId });
    console.log('\n--- 7. SUMMARIZE DOCUMENT ---', JSON.stringify(res.body, null, 2));
    expect(res.body.success).toBe(true);
  });
});
