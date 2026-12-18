# FlashEra Deployment Guide (Render Backend + Vercel Frontend)

This repository is preconfigured to deploy:
- **Backend (`server/`)** on **Render** using `render.yaml` (`Express`, `Socket.IO`, `MongoStore`, `Gemini API`)
- **Frontend (`client/`)** on **Vercel** using `client/vercel.json` (`Vite React SPA`)

---

## 1. Prerequisites
1. **MongoDB Atlas** cluster URI (`MONGODB_URI`) with network access allowed for Render (`0.0.0.0/0` or Render outbound IPs).
2. **Google Gemini API Key** (`GEMINI_API_KEY`).
3. Changes committed and pushed to your GitHub repository.

---

## 2. Deploy Server on Render
1. Open [Render Dashboard](https://dashboard.render.com) -> **New +** -> **Blueprint** (or **Web Service**) and connect your GitHub repo.
   - If creating a Web Service manually:
     - **Root Directory**: `server`
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Health Check Path**: `/api/health`
2. Set Environment Variables on Render:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas SRV connection string
   - `SESSION_SECRET` = strong random secret (auto-generated if using `render.yaml`)
   - `GEMINI_API_KEY` = your Gemini API key
   - `CLIENT_URL` = temporary placeholder `http://localhost:5173` (update in Step 4 after Vercel assigns your domain)
   - `UPLOAD_DIR` = `./uploads` *(attach a Render Persistent Disk if uploaded documents should survive redeploys)*
   - `MAX_FILE_SIZE` = `26214400`
   - `STUN_URL` = `stun:stun.l.google.com:19302`
3. Deploy and copy your live Render URL (e.g. `https://flashera-api.onrender.com`).
4. Verify `https://flashera-api.onrender.com/api/health` returns `{"success":true,"data":{"status":"ok"}}`.

---

## 3. Deploy Client on Vercel
1. Open [Vercel Dashboard](https://vercel.com/new) -> **Import** your GitHub repository.
2. Under **Configure Project**:
   - **Root Directory**: click **Edit** -> select `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Under **Environment Variables**, add:
   - `VITE_API_URL` = `https://flashera-api.onrender.com` *(exact Render URL, no trailing slash)*
4. Click **Deploy** and copy your Vercel URL (e.g. `https://flashera.vercel.app`).

---

## 4. Connect Frontend & Backend Origins
1. Return to Render -> your `flashera-api` service -> **Environment**.
2. Update `CLIENT_URL` to your exact Vercel domain (comma-separated if supporting multiple origins, e.g. `https://flashera.vercel.app,https://your-custom-domain.com` — no trailing slashes).
3. Click **Save Changes** to trigger a Render restart so CORS and Socket.IO accept requests from Vercel.

---

## 5. Post-Deploy Verification
- Open your Vercel URL and refresh a nested route such as `/login` or `/dashboard` (verifies `client/vercel.json` SPA rewrites).
- Register or sign in (verifies cross-origin `SameSite=None; Secure` session cookies with `trust proxy`).
- Test AI Chat streaming, notifications, document upload/download, and WebRTC meeting rooms.
