# TrustFlow AI — Hybrid Human-in-the-Loop Support Intelligence

**Core Philosophy:** *AI recommends, humans decide.*

TrustFlow AI is an enterprise SaaS support workflow assistant for Customer Support Team Leads handling refund requests, complaints, and escalations. It combines **preloaded Demo Mode data** with **real user-entered tickets**, **MongoDB Atlas persistence** (with automatic file-backed local persistence when MongoDB is not configured), **real AI analysis** via configurable API keys, and a transparent **rule-based Simulated Analysis Engine**.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide React
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB Atlas (via `MONGODB_URI`) with persistent local fallback (`server/data/localDb.json`)
- **AI Service:** Configurable Gemini / OpenAI structured JSON integration (`AI_API_KEY`, `AI_PROVIDER`) with transparent rule-based fallback (`SIMULATED ANALYSIS`)

---

## Project Structure

```
antbox/
├── client/                  # React + Vite frontend
│   └── src/
│       ├── components/      # Layout, EvidencePanel, ReviewActionModal, StatusBadge
│       ├── context/         # AppContext (global dataFilter: all | demo | real)
│       ├── data/            # Demo policies & simulated trust metrics
│       ├── pages/           # Login, Onboarding, Dashboard, TicketAnalysis, ReviewQueue, AuditLog, TrustMetrics
│       └── services/        # REST API client
└── server/                  # Express + Mongoose backend
    ├── controllers/         # ticketController, aiController, reviewController, auditController, dashboardController
    ├── data/                # seedData.js (demo records)
    ├── middleware/          # rateLimiter.js, validate.js
    ├── models/              # Ticket.js, AIAnalysis.js, AuditLog.js
    ├── routes/              # api.js
    ├── services/            # aiService.js, dataStore.js
    ├── .env.example         # Environment variable template
    └── index.js
```

---

## 1. Installing Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

## 2. Configuring MongoDB Atlas

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow your IP address in Network Access.
3. Copy your connection string (`mongodb+srv://<user>:<password>@cluster.mongodb.net/trustflow`).
4. Create `server/.env` from `server/.env.example`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/trustflow
   GEMINI_API_KEY=your_google_gemini_api_key
   GEMINI_MODEL=gemini-2.5-flash
   ```
   *(Never commit `server/.env` to GitHub.)*

## 3. Configuring the Google Gemini API

1. Create an API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Add `GEMINI_API_KEY=your_key_here` to `server/.env`.
3. Restart the backend (`npm start` in `server/`).

Real customer complaints always call the `@google/genai` SDK (`gemini-2.5-flash`) with structured JSON output. If `GEMINI_API_KEY` is missing or invalid, the backend returns an explicit error and never silently substitutes fake AI results. Demo Mode tickets remain available for testing.

## 4. Starting the Backend & Frontend

**Terminal 1 — Backend:**
```bash
cd server
npm start
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.
