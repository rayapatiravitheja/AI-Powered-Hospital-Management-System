<div align="center">
  <img src="frontend/public/logo.svg" alt="HQMS AI Logo" width="72" height="72" />
  <h1>HQMS AI — Hospital Queue & Management System</h1>
  <p><strong>An AI-powered, real-time hospital operating system that automates patient triage, prioritizes emergency queues, and connects doctors, receptionists, pharmacists, and patients in one unified platform.</strong></p>

  <p>
    <a href="https://ai-powered-hospital-management-system.pages.dev/">Live Demo</a> •
    <a href="https://ai-powered-hospital-management-system-ml.onrender.com/">ML Service</a> •
    <a href="#6-project-structure--api-reference">API Reference</a> •
    <a href="#5-getting-started-local-setup">Local Setup</a>
  </p>

  ![License](https://img.shields.io/badge/license-MIT-blue.svg)
  ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
  ![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)
  ![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
  ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
</div>

---

## 1. Live Deployment & Links

| Component | Platform | URL |
| :--- | :--- | :--- |
| **Frontend** | Cloudflare Pages | https://ai-powered-hospital-management-system.pages.dev/ |
| **ML Service** | Render (Python 3) | https://ai-powered-hospital-management-system-ml.onrender.com/ |
| **Backend API** | Node.js + Cloudflare Tunnel | Configured via `VITE_API_URL` (Swagger at `/api/docs`) |
| **Database** | MongoDB Atlas (M0) | `hqms` database |

---

## 2. System Architecture

```mermaid
flowchart LR
    U["User Browser"] -->|"HTTPS (CDN)"| FE["Cloudflare Pages (React + Vite)"]
    FE -->|"REST + Socket.IO"| BE["Node.js + Express Backend"]
    BE -->|"Mongoose ODM"| DB["MongoDB Atlas"]
    BE -->|"HTTP /predict, /recommend"| ML["Flask + scikit-learn ML Service"]
    BE -.->|"Optional"| RD["Redis Priority Queue"]
```

---

## 3. Core Features

* **🤖 AI-Powered Patient Triage & Routing**: Predicts severity (`Low`, `Medium`, `High`, `Critical`) from vitals using `RandomForestClassifier` and routes patients to departments using `CalibratedClassifierCV(LinearSVC)`, with automatic fallback logic.
* **🎫 Real-Time Priority Queue**: Max-heap `PriorityQueue` (with optional Redis `QueueProvider`), live Socket.IO synchronization (`queue_updated`, `call_patient`, `emergency_alert`), and a dedicated lobby screen (`/display`).
* **🩺 Electronic Health Records (EHR)**: Complete visit timelines, drug interaction & allergy safety alerts, lab report uploads (`multer`), HL7 FHIR R4 export, and audit provenance.
* **📅 Shift-Aware Appointments**: 15-minute slot generation, conflict detection, and AI-driven least-load doctor assignment.
* **💊 Pharmacy & Billing**: Draft/finalized bills, automatic medicine stock decrement, dispensing tracking (`PUT /api/bills/dispense/:id`), and PDF invoices (`jsPDF`).
* **🔐 Security & RBAC**: JWT access/refresh tokens, HTTP-only cookies, `helmet`, rate limiting, NoSQL/XSS sanitization, and role-based access (`admin`, `doctor`, `receptionist`, `pharmacist`, `patient`).

---

## 4. Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Zustand, Axios, Recharts, Socket.IO Client, jsPDF |
| **Backend** | Node.js, Express.js, Mongoose, Socket.IO, JWT, Joi, Multer, Helmet |
| **AI / ML** | Python 3.10+, Flask, scikit-learn, pandas, numpy, joblib |
| **Database & Cache** | MongoDB (Atlas / Local), Redis (optional) |
| **DevOps & Testing** | Docker, Docker Compose, GitHub Actions CI, `node --test`, `unittest` |

---

## 5. Getting Started (Local Setup)

### Prerequisites
* **Node.js** 18+ and npm
* **Python** 3.10+ and pip
* **MongoDB** (local or MongoDB Atlas)
* **Docker** (optional, for containerized setup)

### Installation

```bash
git clone https://github.com/rayapatiravitheja/AI-Powered-Hospital-Management-System.git
cd AI-Powered-Hospital-Management-System
```

### Environment Variables (`backend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/hqms` |
| `PORT` | Backend server port | `5000` |
| `ML_SERVICE_URL` | Flask ML service URL | `http://localhost:5001` |
| `CLIENT_ORIGIN` | Allowed frontend origin (CORS) | `http://localhost:5173` |
| `JWT_SECRET` | Secret for signing access tokens | `<64-char-random-string>` |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | `<64-char-random-string>` |

*(Optional)* `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

### Running the App

**Option A: Run Services Locally**
```bash
# 1. ML Service
cd ml_service
pip install -r requirements.txt
python train_model.py
python app.py

# 2. Backend (new terminal)
cd backend
npm install
npm run dev

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev
```

**Option B: Docker Compose**
```bash
docker compose up --build
```

**Default Development Accounts** (password: `password123`): `admin`, `doctor`, `receptionist`, `pharmacist`.

### Running Tests
```bash
# Backend
cd backend && node --test tests/priorityQueue.test.js

# ML Service
cd ml_service && python -m unittest test_app.py
```

---

## 6. Project Structure & API Reference

```text
HQMS/
├── frontend/               # React + Vite SPA
│   ├── public/             # Static assets (logo.svg)
│   └── src/
│       ├── components/     # Navbar, TopBar, Chatbot, dashboard widgets
│       ├── pages/          # Dashboard, EHR, Appointments, Billing, Pharmacy, Portal
│       ├── store/          # Zustand state (useStore.js)
│       ├── apiSetup.js     # Axios JWT refresh interceptor
│       └── config.js       # API_ORIGIN / API_BASE
├── backend/                # Node.js + Express API
│   ├── config/             # Default config & Swagger/OpenAPI spec
│   ├── controllers/        # Business logic
│   ├── data/               # Symptom recommendation mappings
│   ├── middleware/         # Auth, Joi validation, security, Multer uploads
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express route definitions
│   ├── tests/              # Unit tests
│   └── utils/              # PriorityQueue, QueueProvider, cookies
├── ml_service/             # Flask + scikit-learn microservice
│   ├── app.py              # /predict, /recommend, /differential, /analyze-report
│   ├── train_model.py      # Model training script
│   └── test_app.py         # ML service unit tests
└── docker-compose.yml
```

### Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT + cookies |
| `POST` | `/api/patients` | Register patient & run AI triage |
| `GET` | `/api/queue` | Get active priority queue & wait estimates |
| `POST` | `/api/queue/next` | Call next highest-priority patient |
| `POST` | `/api/queue/complete/:id` | Complete consultation |
| `GET` | `/api/patients/:id/visits` | Fetch patient EHR visit timeline |
| `POST` | `/api/bills/draft` | Create draft bill |
| `PUT` | `/api/bills/finalize/:id` | Finalize payment & decrement stock |
| `PUT` | `/api/bills/dispense/:id` | Mark bill medicines as dispensed |
| `POST` | `/api/recommendations/symptoms` | Get AI + KB medicine/facility recommendations |

---

## 7. Roadmap & License

### Roadmap
* [ ] SMS / WhatsApp notifications for queue turn alerts
* [ ] Multi-branch hospital & tenant isolation
* [ ] Cloud object storage (S3 / R2) for persistent EHR file uploads
* [ ] Automated end-to-end Playwright test suite

### License
Distributed under the **MIT License**.
