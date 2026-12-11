
const request = require('supertest'); const app = require('../app'); const User = require('../models/User');
describe('Tasks', () => {
  let c, id;
  beforeEach(async () => { await User.deleteMany({}); const res = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); c = res.headers['set-cookie']; });
  it('creates a resource and returns 201', async () => { const r = await request(app).post('/api/tasks').set('Cookie',c).send({title:'T'}); id = r.body.data._id; expect(r.status).toBe(201); });
  it('t2', async () => { const r = await request(app).get('/api/tasks').set('Cookie',c); expect(r.status).toBe(200); });
  it('t3', async () => { const r = await request(app).post('/api/tasks').set('Cookie',c).send({title:'T2'}); id = r.body.data._id; const u = await request(app).patch('/api/tasks/'+id).set('Cookie',c).send({status:'DONE'}); expect(u.status).toBe(200); });
  it('t4', async () => { const r = await request(app).post('/api/tasks').set('Cookie',c).send({title:'T3'}); id = r.body.data._id; const d = await request(app).delete('/api/tasks/'+id).set('Cookie',c); expect(d.status).toBe(200); });
  it('t5', async () => { const r = await request(app).get('/api/tasks?search=X').set('Cookie',c); expect(r.status).toBe(200); });
  it('t6', async () => { const r = await request(app).get('/api/tasks?status=TODO').set('Cookie',c); expect(r.status).toBe(200); });
  it('t7', async () => { const r = await request(app).get('/api/tasks/notanid').set('Cookie',c); expect(r.status).toBe(400); });
  it('t8', async () => { const r = await request(app).post('/api/tasks').set('Cookie',c).send({}); expect(r.status).toBe(400); });
});