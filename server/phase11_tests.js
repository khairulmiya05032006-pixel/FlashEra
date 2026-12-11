const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log("Starting Phase 11 Tests...\n");

  const userA = { name: 'User A', email: `usera_${Date.now()}@test.local`, password: 'password123' };
  const userB = { name: 'User B', email: `userb_${Date.now()}@test.local`, password: 'password123' };

  let cookieA = '';
  let cookieB = '';

  const _fetch = async (url, options = {}, cookieStr = '') => {
    const headers = new Headers(options.headers || {});
    if (cookieStr) headers.set('Cookie', cookieStr);
    
    const res = await fetch(`${BASE_URL}${url}`, { ...options, headers });
    const setCookie = res.headers.get('set-cookie');
    let newCookie = cookieStr;
    if (setCookie) {
      newCookie = setCookie.split(';')[0];
    }
    
    let data;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    
    return { status: res.status, data, headers: res.headers, newCookie };
  };

  // Register
  let res = await _fetch('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userA)
  });
  cookieA = res.newCookie;

  res = await _fetch('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userB)
  });
  cookieB = res.newCookie;

  // Generate Files
  const pdfFile = path.join(__dirname, 'test.pdf');
  fs.writeFileSync(pdfFile, 'dummy pdf content');
  
  const exeFile = path.join(__dirname, 'test.exe');
  fs.writeFileSync(exeFile, 'dummy exe content');
  
  const hugeFile = path.join(__dirname, 'huge.png');
  fs.writeFileSync(hugeFile, crypto.randomBytes(30 * 1024 * 1024));

  let docIdA = '';

  const getMime = (filename) => {
    if (filename.endsWith('.pdf')) return 'application/pdf';
    if (filename.endsWith('.exe')) return 'application/x-msdownload';
    if (filename.endsWith('.png')) return 'image/png';
    return 'application/octet-stream';
  };

  const createMultipart = (filePath, filename) => {
    const fd = new FormData();
    const blob = new Blob([fs.readFileSync(filePath)], { type: getMime(filename) });
    fd.append('file', blob, filename);
    return fd;
  };

  // Test 1: Upload PDF as userA -> 200
  const form1 = createMultipart(pdfFile, 'test.pdf');
  const res1 = await _fetch('/documents', { method: 'POST', body: form1 }, cookieA);
  console.log(`Test 1 (Upload PDF as userA): Status ${res1.status}`);
  if (res1.status === 201) docIdA = res1.data.data._id;
  else console.log(res1.data);

  // Test 2: Upload .exe as userA -> 400
  const form2 = createMultipart(exeFile, 'test.exe');
  const res2 = await _fetch('/documents', { method: 'POST', body: form2 }, cookieA);
  console.log(`Test 2 (Upload .exe as userA): Status ${res2.status} - ${res2.data?.message}`);

  // Test 3: Upload 30MB file as userA -> 400
  const form3 = createMultipart(hugeFile, 'huge.png');
  const res3 = await _fetch('/documents', { method: 'POST', body: form3 }, cookieA);
  console.log(`Test 3 (Upload 30MB file as userA): Status ${res3.status} - ${res3.data?.message}`);

  // Test 4: Path traversal filename
  const form4 = createMultipart(pdfFile, '../../etc/passwd.pdf');
  const res4 = await _fetch('/documents', { method: 'POST', body: form4 }, cookieA);
  console.log(`Test 4 (Upload hack filename): Status ${res4.status}. Stored Name: ${res4.data?.data?.storedName}`);
  
  // Test 5: GET as userA -> Returns only userA docs
  const res5 = await _fetch('/documents', {}, cookieA);
  console.log(`Test 5 (GET as userA): Returned ${res5.data?.data?.documents?.length} documents.`);

  // Test 6: GET as userB -> Returns only userB docs
  const res6 = await _fetch('/documents', {}, cookieB);
  console.log(`Test 6 (GET as userB): Returned ${res6.data?.data?.documents?.length} documents.`);

  // Test 7: GET download as userA (own doc)
  const res7 = await _fetch(`/documents/${docIdA}/download`, {}, cookieA);
  console.log(`Test 7 (Download own doc userA): Status ${res7.status}, Content-Disposition: ${res7.headers.get('content-disposition')}`);

  // Test 8: GET download as userB (userA's doc)
  const res8 = await _fetch(`/documents/${docIdA}/download`, {}, cookieB);
  console.log(`Test 8 (Download userA doc as userB): Status ${res8.status}`);

  // Test 9: DELETE as userB (userA doc)
  const res9 = await _fetch(`/documents/${docIdA}`, { method: 'DELETE' }, cookieB);
  console.log(`Test 9 (DELETE userA doc as userB): Status ${res9.status}`);

  // Test 10: DELETE as userA
  const res10 = await _fetch(`/documents/${docIdA}`, { method: 'DELETE' }, cookieA);
  console.log(`Test 10 (DELETE own doc userA): Status ${res10.status}`);

  // Test 11: GET download on deleted doc
  const res11 = await _fetch(`/documents/${docIdA}/download`, {}, cookieA);
  console.log(`Test 11 (Download deleted doc): Status ${res11.status}`);

  // Test 12: Create folder, move doc
  const form12 = createMultipart(pdfFile, 'test2.pdf');
  const newDocRes = await _fetch('/documents', { method: 'POST', body: form12 }, cookieA);
  const docToMoveId = newDocRes.data?.data?._id;
  
  const folderRes = await _fetch('/folders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'My Folder' }) }, cookieA);
  const folderId = folderRes.data?.data?._id;

  const moveRes = await _fetch(`/documents/${docToMoveId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folderId }) }, cookieA);
  console.log(`Test 12 (Create folder & move doc): Folder created ${folderRes.status}, Move Doc ${moveRes.status}.`);

  // Test 13: Delete folder with docs
  const delFolderRes = await _fetch(`/folders/${folderId}`, { method: 'DELETE' }, cookieA);
  const checkDocRes = await _fetch(`/documents/${docToMoveId}`, {}, cookieA);
  console.log(`Test 13 (Delete folder, doc preserved): Delete Folder ${delFolderRes.status}, Doc FolderId: ${checkDocRes.data?.data?.folderId}`);

  console.log("\nTests Complete.");

  fs.unlinkSync(pdfFile);
  fs.unlinkSync(exeFile);
  fs.unlinkSync(hugeFile);
}

runTests().catch(console.error);
