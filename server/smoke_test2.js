
const fs = require('fs');

async function run() {
  const base = 'http://localhost:5000/api';
  console.log('--- EXTENDED SMOKE TEST ---');
  
  let res = await fetch(`${base}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Smoke User2', email: `smoke2${Date.now()}@test.com`, password: 'password123' })
  });
  let cookie = res.headers.get('set-cookie');
  console.log('Auth: Cookie Set ->', !!cookie);

  // Notes
  res = await fetch(`${base}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
    body: JSON.stringify({ title: 'Test Note', content: '<script>alert(1)</script>Safe Text', color: 'CORAL' })
  });
  const note = await res.json();
  console.log('Notes: Create Note -> Title:', note.data?.title, 'Color:', note.data?.color, 'Content (sanitized):', note.data?.content);

  // Calendar
  res = await fetch(`${base}/calendar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
    body: JSON.stringify({ title: 'Important Event', startDate: new Date().toISOString(), endDate: new Date().toISOString() })
  });
  const cal = await res.json();
  console.log('Calendar: Create Event -> Title:', cal.data?.title);

  // Meetings
  res = await fetch(`${base}/meetings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
    body: JSON.stringify({ title: 'Sync Meeting', scheduledAt: new Date().toISOString() })
  });
  const meet = await res.json();
  console.log('Meetings: Create Meeting -> RoomCode:', meet.data?.roomCode);

  // Search
  res = await fetch(`${base}/search?q=Meeting`, {
    method: 'GET',
    headers: { 'Cookie': cookie }
  });
  const search = await res.json();
  console.log('Search: "Meeting" -> Found items:', search.data?.meetings?.length);

  // Security - Invalid ObjectId
  res = await fetch(`${base}/tasks/invalid123`, {
    method: 'GET',
    headers: { 'Cookie': cookie }
  });
  console.log('Security: Invalid ObjectId -> Status:', res.status);
  
  // Security - Mongo Injection in Login
  res = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: { "$ne": null }, password: 'password123' })
  });
  console.log('Security: Mongo Injection Login -> Status:', res.status);
  
}

run().catch(console.error);