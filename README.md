# MediQuick – Smart Emergency Healthcare Support System

React + Vite frontend, Node.js + Express backend, MongoDB database, GPS location and optional Twilio SMS.

## Important safety note
This is a student project/demo, not a certified emergency dispatch system. It does not contact hospitals or government emergency services automatically. Configure and test SMS only with consenting test recipients. In a real emergency, use your local emergency number and do not wait for this app.

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas
- npm
- Optional: Twilio account for SMS

## 1. Start MongoDB
Run your local MongoDB service, or create a MongoDB Atlas database and copy its connection string.

## 2. Backend setup
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
On Windows PowerShell, if `cp` is unavailable:
```powershell
Copy-Item .env.example .env
```
Edit `backend/.env` and set `MONGODB_URI`. Keep `SMS_ENABLED=false` until you configure Twilio.

Backend runs at http://localhost:5000

## 3. Frontend setup
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal, usually http://localhost:5173

## 4. Optional Twilio SMS
Set these in `backend/.env`:
- `SMS_ENABLED=true`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_PHONE_NUMBER`

Only use recipients who have explicitly agreed to receive test messages. Trial Twilio accounts may only message verified numbers. Never commit `.env` or expose credentials in React.

## Features
- Patient dashboard
- Browser GPS location
- Emergency contact CRUD
- SOS incident creation
- Optional SMS notification to saved contacts
- Hospital incident dashboard
- Incident status updates
- MongoDB persistence

## API overview
- `GET /api/health`
- `GET /api/contacts`
- `POST /api/contacts`
- `DELETE /api/contacts/:id`
- `POST /api/incidents/sos`
- `GET /api/incidents`
- `PATCH /api/incidents/:id/status`

## Limitations / production work
Before real deployment, add authentication and role-based access, consent and privacy controls, rate limiting, audit logs, HTTPS, secure secret management, input validation, monitoring, data retention policies, clinical/legal review, and verified integrations with authorized emergency providers. Browser geolocation generally requires HTTPS or localhost and user permission. SMS delivery is not guaranteed.
