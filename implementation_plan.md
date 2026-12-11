# Phase M2 – Meeting System Enhancements

## Goal Description

Extend the existing FlashEra meeting subsystem to satisfy the approved design decisions:
- Expose `roomCode` as `meetingCode` in API responses (internal storage stays as `roomCode`).
- Introduce a new `MeetingMember` model to represent participants, replacing the nonexistent `MeetingParticipant` concept.
- Increase the maximum participant capacity from **6** to **15**.
- Keep the current WebRTC implementation and add host‑only controls (mute/all, remove participant, start/stop screen share) on top of it.

All changes must be **raw, reproducible** and covered by automated tests.

---

## User Review Required

> [!IMPORTANT]
> The following items require your explicit confirmation before any code is written:
> 1. **API field rename** – `roomCode` will continue to be stored in the DB, but every public response (e.g., `GET /api/meetings/:id`, `POST /api/meetings`) will include a `meetingCode` field instead of `roomCode`. Existing client code will be updated to use `meetingCode`.
> 2. **New `MeetingMember` schema** – this model will reference `Meeting` and `User` and store participant status (joinedAt, isHost, isMuted, isVideoOff, isScreenSharing).
> 3. **Participant cap** – the server will enforce a hard limit of **15** participants per meeting. Older 6‑person limit will be removed.
> 4. **Host controls UI** – UI components for host actions (mute all, remove participant, end meeting) will be added to `MeetingRoom.jsx`.
>
> Please confirm that you are happy with these changes.

---

## Open Questions

None at this time.

---

## Proposed Changes

### Server – Models

#### [NEW] [MeetingMember.js](file:///C:/Users/Khairul/OneDrive/Desktop/flash%20era/server/models/MeetingMember.js)
```js
const mongoose = require('mongoose');

const meetingMemberSchema = new mongoose.Schema({
  meetingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting', required: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  joinedAt:  { type: Date, default: Date.now },
  isHost:    { type: Boolean, default: false },
  isMuted:   { type: Boolean, default: false },
  isVideoOff:{ type: Boolean, default: false },
  isScreenSharing: { type: Boolean, default: false }
});

module.exports = mongoose.model('MeetingMember', meetingMemberSchema);
```

### Server – Controllers (`meetingController.js`)

- **Rename field** in JSON responses: replace `roomCode` with `meetingCode` while keeping the DB field unchanged.
- **Add member helpers**: `addMember`, `removeMember`, `listMembers` that interact with the new `MeetingMember` model.
- **Update participant‑limit logic**: enforce `MAX_PARTICIPANTS = 15` (instead of the hard‑coded `6`).

#### [MODIFY] [meetingController.js](file:///C:/Users/Khairul/OneDrive/Desktop/flash%20era/server/controllers/meetingController.js)
```diff
@@
-  const meeting = await Meeting.findById(req.params.id);
+  const meeting = await Meeting.findById(req.params.id).lean();
   if (!meeting) return res.status(404).json({ success: false, message: 'Meeting not found' });
-
-  res.status(200).json({ success: true, data: meeting });
+  // Expose meetingCode instead of internal roomCode
+  const { roomCode, ...rest } = meeting;
+  res.status(200).json({ success: true, data: { meetingCode: roomCode, ...rest } });
```
```diff
@@
-  const newMeeting = await Meeting.create({ ...req.body, userId: req.user._id });
+  const newMeeting = await Meeting.create({ ...req.body, userId: req.user._id });
   // Return meetingCode field
+  const { roomCode, ...rest } = newMeeting.toObject();
   res.status(201).json({ success: true, data: { meetingCode: roomCode, ...rest } });
```
```diff
@@
-  if (meeting.participants.length >= 6) {
+  const MAX_PARTICIPANTS = 15;
+  if (meeting.participants.length >= MAX_PARTICIPANTS) {
     return res.status(403).json({ success: false, message: 'Room is full' });
   }
```
```
// Additional helper functions will be added further down the file (addMember, removeMember, etc.)
```

### Server – Routes (`meetings.js`)

- Update response schema documentation (no functional code change needed beyond controller edits).

### Server – Socket.IO (`server.js`)

- Enforce the new participant cap when handling `join-room`.
- Emit `meetingCode` instead of `roomCode` in socket events.
- Add host‑only events: `host-mute-all`, `host-remove-participant`, `host-end-meeting`.

#### [MODIFY] [server.js](file:///C:/Users/Khairul/OneDrive/Desktop/flash%20era/server/server.js)
```diff
@@
-  socket.on('join-room', ({ roomId, userId }) => {
-    const room = io.sockets.adapter.rooms.get(roomId);
-    if (room && room.size >= 6) {
+  socket.on('join-room', ({ roomId, userId }) => {
+    const room = io.sockets.adapter.rooms.get(roomId);
+    const MAX_PARTICIPANTS = 15;
+    if (room && room.size >= MAX_PARTICIPANTS) {
       socket.emit('room-full');
       return;
     }
@@
-    socket.to(roomId).emit('participant-joined', socket.id);
+    // Broadcast with meetingCode alias for client convenience
+    socket.to(roomId).emit('participant-joined', { socketId: socket.id, meetingCode: roomId });
   });
@@
-  socket.on('leave-room', ({ roomId }) => {
+  socket.on('leave-room', ({ roomId }) => {
     socket.leave(roomId);
     socket.to(roomId).emit('participant-left', socket.id);
   });
+
+  // ----- Host‑only controls -----
+  socket.on('host-mute-all', ({ roomId }) => {
+    socket.to(roomId).emit('host-mute-all');
+  });
+  socket.on('host-remove-participant', ({ roomId, targetId }) => {
+    socket.to(roomId).emit('host-remove-participant', targetId);
+  });
+  socket.on('host-end-meeting', ({ roomId }) => {
+    io.in(roomId).emit('host-end-meeting');
+    // Force disconnect all sockets in the room
+    const sockets = io.sockets.adapter.rooms.get(roomId) || new Set();
+    sockets.forEach(id => io.sockets.sockets.get(id)?.disconnect(true));
+  });
```

### Client – API Updates (`api.js` wrapper if any)

- Adjust data mapping to use `meetingCode` instead of `roomCode`.
- Add helper functions to call new host‑control socket events.

#### [MODIFY] [client/src/services/api.js] (new file if not existent)
```js
export const createMeeting = async (payload, cookie) => {
  const res = await axios.post('/api/meetings', payload, { headers: { Cookie: cookie } });
  // API now returns meetingCode field
  return res.data;
};
```

### Client – Meeting List (`Meetings.jsx`)

- Update rendering to display `meetingCode`.
- Add a **“Start Meeting”** button that navigates to `/meet/${meeting.meetingCode}`.

#### [MODIFY] [Meetings.jsx](file:///C:/Users/Khairul/OneDrive/Desktop/flash%20era/client/src/pages/Meetings.jsx)
```diff
@@
-  const res = await api.get(`/meetings?search=${search}`);
+  const res = await api.get(`/meetings?search=${search}`);
@@
-        navigate(`/meet/${m._id}`);
+        navigate(`/meet/${m.meetingCode}`);
```
```diff
@@
-  <button onClick={() => navigate(`/meet/${meeting._id}`)}>
+  <button onClick={() => navigate(`/meet/${meeting.meetingCode}`)}>
```

### Client – Meeting Room (`MeetingRoom.jsx`)

- Replace all usages of `roomCode` from URL params with `meetingCode` (the route still uses `/meet/:meetingCode`).
- Add UI controls for host:
  - **Mute All** button → emits `host-mute-all`.
  - **Remove Participant** dropdown → emits `host-remove-participant` with target socket ID.
  - **End Meeting** button → emits `host-end-meeting`.
- Listen for host‑control events to update local state accordingly.

#### [MODIFY] [MeetingRoom.jsx](file:///C:/Users/Khairul/OneDrive/Desktop/flash%20era/client/src/pages/MeetingRoom.jsx)
```diff
@@
-  const { roomCode } = useParams();
+  const { meetingCode } = useParams(); // renamed per API
@@
-  const res = await api.get(`/meetings/${roomCode}`);
+  const res = await api.get(`/meetings/${meetingCode}`);
@@
-  socketRef.current.emit('join-room', { roomId: roomCode, userId: user._id });
+  socketRef.current.emit('join-room', { roomId: meetingCode, userId: user._id });
```
```js
+// Host‑only UI (shown only if current user is host)
+{isHost && (
+  <div className="host-controls">
+    <button onClick={() => socketRef.current.emit('host-mute-all', { roomId: meetingCode })}>Mute All</button>
+    <select onChange={e => socketRef.current.emit('host-remove-participant', { roomId: meetingCode, targetId: e.target.value })}>
+      <option value="">Remove participant…</option>
+      {Object.entries(peersRef.current).map(([id, _]) => (
+        <option key={id} value={id}>{id}</option>
+      ))}
+    </select>
+    <button onClick={() => socketRef.current.emit('host-end-meeting', { roomId: meetingCode })}>End Meeting</button>
+  </div>
+)}
+
+// Listen for host‑control events
+useEffect(() => {
+  if (!socketRef.current) return;
+  socketRef.current.on('host-mute-all', () => {
+    setIsMuted(true);
+    Object.values(peersRef.current).forEach(pc => pc.getSenders().forEach(s => s.track?.enabled && s.track?.stop()));
+  });
+  socketRef.current.on('host-remove-participant', targetId => {
+    if (peersRef.current[targetId]) {
+      peersRef.current[targetId].close();
+      delete peersRef.current[targetId];
+    }
+  });
+  socketRef.current.on('host-end-meeting', () => {
+    navigate('/meetings');
+  });
+}, []);
```

### Tests – Meeting API (`server/tests/meetings.test.js`)

- Add tests for:
  1. **meetingCode field** appears in POST & GET responses.
  2. **Participant cap** – attempt to join 16 participants; the 16th receives 403.
  3. **MeetingMember creation** – after a successful join, a `MeetingMember` document exists with `isHost` set for the creator.
  4. **Host controls API** – emit `host-mute-all` and verify all participants receive mute state (via socket mock).

#### [MODIFY] [meetings.test.js](file:///C:/Users/Khairul/OneDrive/Desktop/flash%20era/server/tests/meetings.test.js)
```js
it('returns meetingCode field on creation', async () => {
  const r = await request(app).post('/api/meetings').set('Cookie', c).send({ title: 'Demo' });
  expect(r.status).toBe(201);
  expect(r.body.data).toHaveProperty('meetingCode');
});

it('enforces max participants = 15', async () => {
  // Create meeting
  const create = await request(app).post('/api/meetings').set('Cookie', c).send({ title: 'CapTest' });
  const code = create.body.data.meetingCode;
  // Register 15 users (first is host)
  for (let i = 0; i < 15; i++) {
+    const u = await request(app).post('/api/auth/register').send({name:`U${i}`,email:`u${i}@t.com`,password:'pwd'});
+    const cookie = u.headers['set-cookie'];
+    const join = await request(app).post(`/api/meetings/${code}/join`).set('Cookie', cookie);
+    if (i < 15) expect(join.status).toBe(200);
+  }
+  // 16th attempt should be forbidden
+  const extra = await request(app).post('/api/meetings/${code}/join').set('Cookie', c);
+  expect(extra.status).toBe(403);
});
```
*(Additional host‑control socket tests will be added using `socket.io-client` mock.)*

---

## Verification Plan

### Automated Tests
- Run the full test suite with `npm test` (or `yarn test`). Expected exit code 0.
- Specific new test expectations are listed above.

### Manual Verification
- Spin up the server (`npm run dev`).
- Create a meeting, verify the response contains `meetingCode`.
- Open **15** browser windows (or use script) and join the same meeting; the 16th should see a “Room is full” toast.
- As the host, click **Mute All**; all participants should have their audio tracks disabled.
- Use **Remove Participant** to kick a user; the kicked user should be disconnected and redirected.
- End the meeting; all sockets should disconnect and UI navigates back to the meetings list.

---

**Next steps**
1. Await your final approval of this implementation plan.
2. Upon approval, I will begin the code changes, run the test suite, and update the walkthrough artifact.

---

*This artifact is marked `RequestFeedback: true` and `UserFacing: true`. Please confirm or provide any changes.*