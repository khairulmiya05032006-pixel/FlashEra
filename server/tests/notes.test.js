
const request = require('supertest'); const app = require('../app'); const User = require('../models/User');
describe('Notes', () => {
  let c, id;
  beforeEach(async () => { await User.deleteMany({}); const res = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); c = res.headers['set-cookie']; });
  it('creates a resource and returns 201', async () => { const r = await request(app).post('/api/notes').set('Cookie',c).send({title:'N'}); id=r.body.data._id; expect(r.status).toBe(201); });
  it('t2', async () => { const r = await request(app).post('/api/notes').set('Cookie',c).send({title:'N2'}); id=r.body.data._id; const u = await request(app).patch('/api/notes/'+id).set('Cookie',c).send({content:'x'}); expect(u.status).toBe(200); });
  it('t3', async () => { const r = await request(app).post('/api/notes').set('Cookie',c).send({title:'N3'}); id=r.body.data._id; const d = await request(app).delete('/api/notes/'+id).set('Cookie',c); expect(d.status).toBe(200); });
  it('t4', async () => { const r = await request(app).get('/api/notes').set('Cookie',c); expect(r.status).toBe(200); });
  it('t5', async () => { const r = await request(app).post('/api/notes').set('Cookie',c).send({title:'N5'}); id=r.body.data._id; const p = await request(app).patch('/api/notes/'+id).set('Cookie',c).send({isPinned:true}); expect(p.status).toBe(200); });
  it('t6', async () => { const r = await request(app).post('/api/notes').set('Cookie',c).send({title:'N6'}); id=r.body.data._id; const a = await request(app).patch('/api/notes/'+id).set('Cookie',c).send({isArchived:true}); expect(a.status).toBe(200); });
  it('t7', async () => { const r = await request(app).post('/api/notes').set('Cookie',c).send({title:'N7'}); id=r.body.data._id; const c2 = await request(app).patch('/api/notes/'+id).set('Cookie',c).send({color:'CORAL'}); expect(c2.status).toBe(200); });
  it('t8', async () => { const r = await request(app).post('/api/notes').set('Cookie',c).send({title:'N8'}); id=r.body.data._id; const o = await request(app).get('/api/notes/'+id).set('Cookie',c); expect(o.status).toBe(200); });
});