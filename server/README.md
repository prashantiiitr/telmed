# Telemedicine Lite (Backend)

A MERN-style backend for **Telemedicine Lite** — an MVP telehealth platform with:
- Email OTP authentication (hashed OTPs)
- Role-based users (patient / doctor)
- Appointment slots & booking
- Vitals ingestion and monitoring
- Alert evaluation via a Redis-backed job queue (BullMQ)
- Realtime doctor notifications (Socket.IO)
- Cloudinary file support for prescriptions
- Designed for free-tier deployment (MongoDB Atlas, Upstash, SendGrid, Cloudinary, Render/Vercel)

This repository contains only the backend server (Node.js / Express, ES modules).

---

## Tech stack (backend)
- Node.js (ES modules)
- Express
- MongoDB (Mongoose)
- Redis (BullMQ + ioredis) — Upstash recommended for free-tier
- Socket.IO for realtime
- SendGrid (SMTP via nodemailer) or any SMTP provider
- Cloudinary for file storage

---

## Repo structure (important files)
 server/
├─ src/
│ ├─ config/
│ ├─ controllers/
│ ├─ middlewares/
│ ├─ models/
│ ├─ routes/
│ ├─ services/
│ ├─ jobs/
│ ├─ utils/
│ ├─ app.js
│ └─ server.js
├─ .env.example
├─ package.json
└─ README.md