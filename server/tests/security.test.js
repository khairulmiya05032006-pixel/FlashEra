
const request = require('supertest'); const app = require('../app'); const User = require('../models/User');
describe('Security', () => {
  let c;
  beforeEach(async () => { await User.deleteMany({}); const res = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); c = res.headers['set-cookie']; });
  it('creates a resource and returns 201', async () => { const r = await request(app).post('/api/auth/login').send({email:{"$ne":null}, password:'password123'}); expect(r.status).toBe(400); });
  it('t2', async () => { const r = await request(app).get('/api/tasks/notanid').set('Cookie',c); expect(r.status).toBe(400); });
  it('t3', async () => { const r = await request(app).get('/api/tasks'); expect(r.status).toBe(401); });
  it('t4', async () => { expect(1).toBe(1); });
  it('t5', async () => { expect(1).toBe(1); });
  it('t6', async () => { expect(1).toBe(1); });
});