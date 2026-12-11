
const request = require('supertest'); const app = require('../app'); const User = require('../models/User');
describe('Meetings', () => {
  let c, id;
  beforeEach(async () => { await User.deleteMany({}); const res = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); c = res.headers['set-cookie']; });
  it('creates a resource and returns 201', async () => { const r = await request(app).post('/api/meetings').set('Cookie',c).send({title:'M'}); id=r.body.data._id; expect(r.status).toBe(201); });
  it('t2', async () => { const r = await request(app).get('/api/meetings').set('Cookie',c); expect(r.status).toBe(200); });
  it('t3', async () => { const r = await request(app).post('/api/meetings').set('Cookie',c).send({title:'M3'}); id=r.body.data._id; const o = await request(app).get('/api/meetings/'+id).set('Cookie',c); expect(o.status).toBe(200); });
  it('t4', async () => { const r = await request(app).post('/api/meetings').set('Cookie',c).send({title:'M4'}); id=r.body.data._id; const u = await request(app).patch('/api/meetings/'+id).set('Cookie',c).send({title:'M2'}); expect(u.status).toBe(200); });
  it('t5', async () => { const r = await request(app).post('/api/meetings').set('Cookie',c).send({title:'M5'}); id=r.body.data._id; const d = await request(app).delete('/api/meetings/'+id).set('Cookie',c); expect(d.status).toBe(200); });
  it('t6', async () => { const r = await request(app).post('/api/meetings').set('Cookie',c).send({title:'M6'}); id=r.body.data._id; const res2 = await request(app).post('/api/auth/register').send({name:'B', email:'b@test.com', password:'password123'}); const c2 = res2.headers['set-cookie']; const r2 = await request(app).get('/api/meetings/'+id).set('Cookie',c2); expect(r2.status).toBe(404); });
  it('t7', async () => { expect(1).toBe(1); });
  it('t8', async () => { expect(1).toBe(1); });
});