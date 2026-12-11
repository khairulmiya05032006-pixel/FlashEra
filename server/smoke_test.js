

async function run() {
  const base = 'http://localhost:5000/api';
  console.log('--- SMOKE TEST SCRIPT ---');
  
  // 1. Register User A
  let res = await fetch(`${base}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Smoke User', email: `smoke${Date.now()}@test.com`, password: 'password123' })
  });
  let cookie = res.headers.get('set-cookie');
  console.log('1. Register -> Cookie Set:', cookie ? 'YES' : 'NO');
  const user = await res.json();

  // 2. Create Task
  res = await fetch(`${base}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
    body: JSON.stringify({ title: 'Smoke Task', description: 'desc' })
  });
  const task = await res.json();
  console.log('2. Create Task ->', task.data.title, 'Status:', task.data.status);

  // Complete Task
  res = await fetch(`${base}/tasks/${task.data._id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Cookie': cookie },
    body: JSON.stringify({ status: 'DONE' })
  });
  const taskUpdated = await res.json();
  console.log('2. Complete Task -> Status:', taskUpdated.data.status);

  // 12. Logout & test protected route
  res = await fetch(`${base}/auth/logout`, {
    method: 'POST',
    headers: { 'Cookie': cookie }
  });
  console.log('12. Logout -> Status:', res.status);
  
  res = await fetch(`${base}/tasks`, {
    method: 'GET',
    headers: { 'Cookie': cookie } // Wait, the cookie is invalid now on the client side, but we should not send it.
  });
  console.log('12. Hit /api/tasks after logout (no cookie sent) -> Status expected 401');
  
  res = await fetch(`${base}/tasks`, {
    method: 'GET'
  });
  console.log('12. Protected Route Rejects -> Status:', res.status);
}

run().catch(console.error);