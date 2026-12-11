# Discovery Artifact – FlashEra Meetings Scope

| File | Status | One‑line Summary |
|------|--------|------------------|
| `server/controllers/meetingController.js` | **PARTIAL** | Implements basic CRUD (list, get, create, update, delete) and ICE server endpoint; missing join/leave, host logic, password, role management, participant handling, chat/message routes. |
| `server/routes/meetings.js` | **PARTIAL** | Exposes only the CRUD routes and ICE/validate endpoints; no routes for joining, leaving, ending, inviting, removing, promoting, transferring, member list, or chat. |
| `server/models/Meeting.js` | **PARTIAL** | Schema contains `userId`, `title`, `description`, `scheduledAt`, `roomCode`, `status` plus text indexes; lacks required fields for the new feature (`hostId`, `coHostIds`, `meetingCode` alias, `password`, `locked`, `endedAt`, `participantsCount`). |
| `client/src/pages/Meetings.jsx` | **PARTIAL** | UI lists existing meetings and allows creation of a meeting with title/description/scheduled time; uses `roomCode` for navigation; does not support password entry, host controls, or membership features. |
| `client/src/pages/MeetingRoom.jsx` | **PARTIAL** | Full WebRTC signaling, media toggles, screen‑share, and public chat are present; socket events cover join‑room, offer/answer, ICE, chat, screen‑share state, participant join/leave, and room‑full. Missing host‑only controls (mute all, force‑mute, force‑camera, promote, transfer, kick, end‑meeting), role awareness, participant list UI, private chat, and enforcement of participant cap beyond basic check. |
| `server/server.js` (socket.io setup) | **PARTIAL** | Registers socket events for join‑room (with 6‑person limit), offer/answer, ice‑candidate, chat‑message, screen‑share‑state, leave‑room, and disconnect. No authentication middleware, no role/host checks, no enforcement of host/co‑host permissions, and no server‑side chat sanitization. |
| `server/package.json` & `server/package-lock.json` | **WORKING** | Socket.io dependency (`4.7.5`) is present; no other meeting‑specific packages needed yet. |
| **Missing Files** | **MISSING** | New files required for the MVP: `server/models/MeetingMember.js`, `server/models/MeetingMessage.js`, additional REST controllers (`joinMeeting`, `leaveMeeting`, `endMeeting`, `inviteMember`, `removeParticipant`, `promoteParticipant`, `transferHost`, `listMembers`, `listMessages`), socket middleware for authentication/role verification, client components (`ParticipantTile.jsx`, `ControlBar.jsx`, `ChatPanel.jsx`, `ParticipantsPanel.jsx`, `HostControlsMenu.jsx`, `EndMeetingModal.jsx`, `ConnectionBanner.jsx`) and hooks (`useWebRTC.js`, `useMeetingSocket.js`, `useMediaDevices.js`). |

**Classification Legend**
- **WORKING** – Fully functional for its current purpose.
- **PARTIAL** – Implemented but does not satisfy the new specifications; additional logic needed.
- **STUB** – Contains placeholder or minimal code that does nothing useful.
- **MISSING** – File does not exist yet but is required for the feature set.

---

*Please review this discovery summary. Once approved, we will proceed to Phase M2: extending the data model and adding the required REST endpoints.*