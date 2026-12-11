# FlashEra - Personal Productivity Workspace

FlashEra is a high-performance, real-time productivity workspace natively integrating Tasks, Notes, Calendar, Meetings, Documents, and AI.

## Overview
FlashEra represents a secure, scalable, monolithic single-page application orchestrating daily productivity needs. It combines rich-text document handling, P2P video conferencing, automated AI assistance, and global MongoDB `$text` search into a unified user-centric platform.

## Tech Stack
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.IO
- **Frontend**: React (Vite), TailwindCSS, Bootstrap Grid
- **WebRTC**: Native `RTCPeerConnection` signaling over Socket.IO
- **AI**: `@google/genai` (Gemini Flash)
- **Security**: Helmet CSP, Express Rate Limit, Mongo Sanitize, BcryptJS

## Installation
```bash
# Clone the repository
cd "flash era"

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

## MongoDB Setup
FlashEra requires a running MongoDB instance.
1. Download MongoDB Community Edition or deploy via MongoDB Atlas.
2. Bind the instance to default `mongodb://localhost:27017` or provide your Atlas URI.

## Gemini Setup
1. Acquire a Gemini API Key from Google AI Studio.
2. The key will be mapped to `GEMINI_API_KEY` inside your environment payload.

## Env Setup
Navigate to the `server/` directory and copy the template:
```bash
cp .env.example .env
```
Populate `.env` with:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/flashera
SESSION_SECRET=your_development_secret
MAX_FILE_SIZE=26214400 # 25MB
GEMINI_API_KEY=your_google_ai_key
STUN_URL=stun:stun.l.google.com:19302
```

## Dev Commands
Start the environment in two concurrent terminals.

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```
Navigate to `http://localhost:5173`.

## API Overview
- `POST /api/auth/register`: Creates user & session.
- `GET /api/dashboard`: Aggregates active Tasks, recent Notes, and upcoming Meetings.
- `POST /api/documents/upload`: Proxies files through strict Multer MIME filters.
- `GET /api/search?q=query`: Executes Promise.all `$text` evaluations across schemas.
- `POST /api/ai/summarize`: Submits note blocks to Gemini for condensation.

## WebRTC Notes
Meetings utilize native Mesh architectures.
- Limits: Ideal for 4-6 users. P2P exponentially drains upstream bandwidth beyond 6 participants.
- Signaling: Initial handshakes are bounced exclusively through Socket.IO.
- Relays: STUN is handled by Google's public servers. If deploying behind corporate NATs, a TURN server (e.g., Coturn) is strictly required.

## Testing
FlashEra uses Jest and Supertest.
```bash
cd server
npm test -- --runInBand
```
Testing automatically pivots to a `flashera_test` MongoDB namespace to protect local developmental logic. 

## Deployment
```bash
# Build React
cd client
npm run build

# Deploy Express Monolith
cd ../server
export NODE_ENV=production
node server.js
```
Express dynamically overrides to host `client/dist` when `NODE_ENV=production`.

## Known Limitations
- **WebRTC Mesh Limits**: P2P mesh caps safely at ~4-6 participants. No SFU (Selective Forwarding Unit) is implemented.
- **TURN Server Constraints**: TURN is unconfigured by default → users behind strict symmetric NATs will experience WebRTC connection failures.
- **File Parsing**: No OCR processing exists for image-only PDF uploads.
- **Mail Services**: No SMTP email verification upon registration.
- **Account Recovery**: No password reset or "Forgot Password" flows exist.
- **Offline Mode**: Local caching and PWA service workers are not implemented; requires an active connection.
- **Rate Limit Volatility**: Rate limits are held in Express memory; restarting the server clears DDOS thresholds.