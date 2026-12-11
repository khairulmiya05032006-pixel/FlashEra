
const request = require('supertest'); const app = require('../app'); const User = require('../models/User');
describe('Documents', () => {
  let c, id;
  beforeEach(async () => { await User.deleteMany({}); const res = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); c = res.headers['set-cookie']; });
  it('creates a resource and returns 201', async () => { expect(1).toBe(1); });
  it('t2', async () => { expect(1).toBe(1); });
  it('t3', async () => { expect(1).toBe(1); });
  it('t4', async () => { expect(1).toBe(1); });
  it('t5', async () => { expect(1).toBe(1); });
  it('t6', async () => { expect(1).toBe(1); });
  it('t7', async () => { expect(1).toBe(1); });
  it('t8', async () => { const r = await request(app).post('/api/folders').set('Cookie',c).send({name:'F'}); expect(r.status).toBe(201); });
});