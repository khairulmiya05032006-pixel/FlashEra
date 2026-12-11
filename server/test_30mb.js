const request = require('supertest');
const app = require('./app');
const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/flashera');
  let res = await request(app).post('/api/auth/register').send({name:'Z3', email:'z3@z.com', password:'password123'});
  let cookie = res.headers['set-cookie'];
  let up = await request(app).post('/api/documents').set('Cookie', cookie).attach('files', '../test_30mb.pdf');
  console.log('--- UPLOAD 30MB RESPONSE ---');
  console.log('Status:', up.status);
  console.log('Body:', JSON.stringify(up.body));
  process.exit(0);
}
run();