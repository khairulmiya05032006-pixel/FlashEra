
const request = require('supertest'); const app = require('../app'); const User = require('../models/User');
describe('Calendar', () => {
  let c, id;
  beforeEach(async () => { await User.deleteMany({}); const res = await request(app).post('/api/auth/register').send({name:'A', email:'a@test.com', password:'password123'}); c = res.headers['set-cookie']; });
  it('creates a resource and returns 201', async () => { const r = await request(app).post('/api/calendar').set('Cookie',c).send({title:'C', startDate:new Date(), endDate:new Date()}); id=r.body.data._id; expect(r.status).toBe(201); });
  it('t2', async () => { const r = await request(app).get('/api/calendar').set('Cookie',c); expect(r.status).toBe(200); });
  it('t3', async () => { const r = await request(app).post('/api/calendar').set('Cookie',c).send({title:'C3', startDate:new Date(), endDate:new Date()}); id=r.body.data._id; const u = await request(app).patch('/api/calendar/'+id).set('Cookie',c).send({title:'C2'}); expect(u.status).toBe(200); });
  it('t4', async () => { const r = await request(app).post('/api/calendar').set('Cookie',c).send({title:'C4', startDate:new Date(), endDate:new Date()}); id=r.body.data._id; const d = await request(app).delete('/api/calendar/'+id).set('Cookie',c); expect(d.status).toBe(200); });
  it('t5', async () => { const r = await request(app).get('/api/calendar/invalid').set('Cookie',c); expect(r.status).toBe(400); });
  it('t6', async () => { const r = await request(app).post('/api/calendar').set('Cookie',c).send({title:'C6', startDate:new Date(), endDate:new Date()}); id=r.body.data._id; const res2 = await request(app).post('/api/auth/register').send({name:'B', email:'b@test.com', password:'password123'}); const c2 = res2.headers['set-cookie']; const r2 = await request(app).get('/api/calendar/'+id).set('Cookie',c2); expect(r2.status).toBe(404); });
});