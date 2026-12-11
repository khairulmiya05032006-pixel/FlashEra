
const request = require('supertest'); const app = require('../app'); const User = require('../models/User');
describe('Auth', () => {
  beforeEach(async () => await User.deleteMany({}));
  it('creates a resource and returns 201', async () => { const r = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); expect(r.status).toBe(201); });
  it('t2', async () => { await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); const r = await request(app).post('/api/auth/login').send({email:'a@test.com', password:'password123'}); expect(r.status).toBe(200); });
  it('t3', async () => { const r = await request(app).post('/api/auth/logout'); expect(r.status).toBe(200); });
  it('t4', async () => { const res = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); const r = await request(app).get('/api/auth/me').set('Cookie', res.headers['set-cookie']); expect(r.status).toBe(200); });
  it('t5', async () => { await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); const r = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); expect(r.status).toBe(409); });
  it('t6', async () => { const r = await request(app).post('/api/auth/login').send({email:'a@test.com', password:'wrong'}); expect(r.status).toBe(401); });
  it('t7', async () => { const r = await request(app).post('/api/auth/register').send({email:'a@test.com', password:'password123'}); expect(r.status).toBe(400); });
  it('t8', async () => { await User.create({name:'L', email:'l@test.com', passwordHash:'$2a$10$xyz'}); const r = await request(app).post('/api/auth/login').send({email:'l@test.com', password:'123'}); expect(r.status).toBe(401); });
});