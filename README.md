<div align="center">

# 🚀 JobTrackr — AI-Powered Job Application Tracker

### *Stop losing track of applications. Start landing interviews.*

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![AI Powered](https://img.shields.io/badge/AI-Llama_3.3_70B-FF6B35?style=for-the-badge&logo=meta&logoColor=white)](https://groq.com)

---

**A production-ready full-stack MERN application** that helps job seekers manage applications, optimize resumes for ATS systems, generate tailored cover letters, and prepare for interviews — all powered by AI.

[Features](#-features) • [Tech Stack](#-tech-stack) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [API Reference](#-api-reference) • [Screenshots](#-screenshots)

</div>

---

## ✨ Features

### 📋 Application Management
- **Kanban Board** — Drag-and-drop applications across stages (Saved → Applied → Interview → Offer → Rejected)
- **Smart Filters** — Search, filter by status, sort by date
- **Rich Details** — Company, position, salary range, location, contacts, notes
- **Timeline Analytics** — Visualize your job search progress with Recharts

### 🤖 AI-Powered Tools (Free — Llama 3.3 70B via Groq)
- **ATS Resume Builder** — AI rewrites your resume to match 85-95% of job description keywords (inspired by Jobsuit.ai)
- **Keyword Extraction** — Phrase-based extraction (not naive word matching) with weighted categories
- **Cover Letter Generator** — Real-time streaming via SSE, tailored to each role
- **Interview Prep** — AI generates role-specific questions with sample answers
- **Resume Parsing** — Upload PDF, auto-extract skills and experience

### 📊 ATS Scoring Engine (Jobsuit.ai-Inspired)
- **350+ skill/tool patterns** in categorized dictionaries
- **Phrase-based matching** — detects multi-word terms (e.g., "machine learning", "CI/CD")
- **Weighted scoring** — Hard skills (3x) > Tools (3x) > Methodologies (2.5x) > Concepts (2x) > Soft skills (1x)
- **Variant matching** — "react.js" matches "reactjs" or "react" (70% credit)
- **Category breakdown** — Visual feedback showing exactly which keywords matched vs. missing

### 🔔 Smart Notifications
- Follow-up reminders (7+ days after applying)
- Interview reminders (48h before)
- Status change alerts
- Welcome onboarding

### 🔐 Enterprise-Grade Auth
- JWT access + refresh tokens
- Auto-refresh on 401 (seamless UX)
- Role-based authorization
- Bcrypt password hashing

### 🛡️ Production-Ready Backend
- Route → Controller → Service architecture
- Global `asyncWrapper` (zero try/catch in controllers)
- Consistent API responses: `{ success: true, data: {...} }`
- Rate limiting, Helmet security, CORS
- Graceful port handling (auto-increment on EADDRINUSE)

---

## 🛠 Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, React Hook Form, @dnd-kit, Recharts, html2pdf.js |
| **Backend** | Node.js, Express.js, MongoDB + Mongoose, JWT, Multer, pdf-parse |
| **AI** | Groq API (Llama 3.3 70B) via OpenAI SDK, Custom ATS Scoring Engine |
| **Notifications** | Real-time polling, auto-generated reminders |
| **DevOps** | Docker Compose, Nodemon, ESLint |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │
│  │  Pages   │  │Components│  │  Context  │  │  API   │ │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘ │
└───────────────────────┬─────────────────────────────────┘
                        │ Axios (JWT auto-refresh)
                        ▼
┌─────────────────────────────────────────────────────────┐
│                   Backend (Express.js)                    │
│                                                         │
│   Request → Middleware → Route → Controller → Service   │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Middleware: auth, rateLimiter, validate, errors  │  │
│  └──────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Services: auth, application, resume, AI, notif. │  │
│  └──────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Utils: apiResponse, atsScoring (350+ patterns)  │  │
│  └──────────────────────────────────────────────────┘  │
└───────────────────────┬─────────────────────────────────┘
                        │
             ┌──────────┼──────────┐
             ▼          ▼          ▼
      ┌──────────┐ ┌────────┐ ┌────────┐
      │ MongoDB  │ │  Groq  │ │ Multer │
      │  Atlas   │ │  API   │ │(upload)│
      └──────────┘ └────────┘ └────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+
- **MongoDB** Atlas account (free tier) or local MongoDB
- **Groq API Key** (free at [console.groq.com](https://console.groq.com))

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/job-application-tracker.git
cd job-application-tracker

# Install dependencies
cd server && npm install
cd ../client && npm install
```

### 2. Environment Setup

```bash
# server/.env is included in the repo for demo purposes
# For production, update the values:
```

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for access tokens |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens |
| `GROQ_API_KEY` | Free API key from Groq |
| `CLIENT_URL` | Frontend URL (for CORS) |

### 3. Run

```bash
# Terminal 1 — Backend
cd server
npm run dev          # → http://localhost:5000

# Terminal 2 — Frontend
cd client
npm run dev          # → http://localhost:5173
```

### 4. Docker (Optional)

```bash
docker-compose up    # Starts everything
```

---

## 📡 API Reference

### 🔐 Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | Login |
| `POST` | `/api/auth/refresh` | Refresh access token |
| `POST` | `/api/auth/logout` | Logout |
| `GET` | `/api/auth/me` | Get current user profile |

### 📋 Applications
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/applications` | List all (filters, pagination) |
| `GET` | `/api/applications/kanban` | Kanban board data |
| `GET` | `/api/applications/stats` | Dashboard analytics |
| `POST` | `/api/applications` | Create new application |
| `PUT` | `/api/applications/:id` | Update application |
| `PATCH` | `/api/applications/:id/status` | Drag-drop status update |
| `DELETE` | `/api/applications/:id` | Delete application |

### 📄 Resumes
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/resumes/upload` | Upload & parse PDF |
| `GET` | `/api/resumes` | List user's resumes |
| `PATCH` | `/api/resumes/:id/default` | Set as default |
| `DELETE` | `/api/resumes/:id` | Delete resume |

### 🤖 AI Services
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai/ats-score` | Calculate ATS compatibility score |
| `POST` | `/api/ai/ats-resume` | Generate ATS-optimized resume |
| `POST` | `/api/ai/optimize-resume` | Get optimization suggestions |
| `POST` | `/api/ai/cover-letter` | Generate cover letter (SSE stream) |
| `POST` | `/api/ai/interview-questions` | Generate interview questions |

### 🔔 Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/notifications` | Get all notifications |
| `GET` | `/api/notifications/unread-count` | Get unread badge count |
| `POST` | `/api/notifications/check` | Generate pending reminders |
| `PATCH` | `/api/notifications/read-all` | Mark all as read |
| `PATCH` | `/api/notifications/:id/read` | Mark one as read |
| `DELETE` | `/api/notifications/:id` | Delete notification |

---

## 📂 Project Structure

```
job-application-tracker/
├── server/
│   ├── src/
│   │   ├── config/          # env.js, db.js, cors.js
│   │   ├── controllers/     # HTTP handlers (thin layer)
│   │   ├── middleware/       # auth, asyncWrapper, errorHandler, rateLimiter, validate
│   │   ├── models/          # User, Application, Resume, Notification
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic (auth, application, resume, AI, notification)
│   │   ├── utils/           # apiResponse, atsScoring (350+ patterns)
│   │   └── server.js        # Entry point
│   ├── uploads/             # Uploaded resumes (PDF)
│   ├── package.json
│   └── .env
├── client/
│   ├── src/
│   │   ├── api/             # Axios instance + API modules (auto-refresh)
│   │   ├── components/      # UI library + layout + feature components
│   │   ├── context/         # AuthContext (JWT state management)
│   │   ├── pages/           # Dashboard, Applications, Kanban, Resume, ATS, CoverLetter, Interview, Analytics
│   │   └── routes/          # AppRouter + ProtectedRoute
│   ├── package.json
│   └── tailwind.config.js
├── docker-compose.yml
└── README.md
```

---

## 🎯 Key Engineering Decisions

| Decision | Reasoning |
|----------|-----------|
| **Groq + Llama 3.3 70B** | Free, fast (300 tok/s), OpenAI-compatible SDK |
| **Phrase-based ATS scoring** | Naive word tokenization gives misleading scores; phrase matching is how real ATS works |
| **Two-pass AI resume generation** | Pass 1: Extract keywords → Pass 2: Force-inject all keywords naturally |
| **JWT refresh tokens** | 15min access + 7d refresh = secure + seamless UX |
| **asyncWrapper** | Eliminates repetitive try/catch, cleaner controllers |
| **Service layer pattern** | Controllers stay thin, business logic is testable and reusable |
| **Auto port increment** | Server auto-tries next port if EADDRINUSE — no manual kill needed |
| **SSE for cover letters** | Users see the letter being written in real-time (great UX) |

---

## 👤 Author

**Gauri Sharma**
- 💼 Software Developer
- 📧 rsharmagauri771@gmail.com
- 🔗 [LinkedIn](https://linkedin.com/in/gaurisharma)
- 🐙 [GitHub](https://github.com/gaurisharma)

---

## 📄 License

This project is for educational and portfolio purposes. Feel free to fork and build upon it.

---

<div align="center">

### ⭐ If you found this useful, give it a star!

*Built with ❤️ using React, Node.js, MongoDB, and AI*

</div>
