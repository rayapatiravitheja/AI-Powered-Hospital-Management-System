# 🏥 AI-Powered Hospital Management System (HQMS)

> An intelligent, role-based hospital management platform combining **AI-powered patient triage, real-time Socket.IO queue management, EHR, appointments, billing, pharmacy inventory, and automated doctor/room allocation** into a unified clinical workflow system.

---

## 🌐 Live Deployment

| Service | Platform | URL |
| :--- | :--- | :--- |
| **Frontend** | Cloudflare Pages | https://ai-powered-hospital-management-system.pages.dev/ |
| **ML Service** | Render (Python 3) | https://ai-powered-hospital-management-system-ml.onrender.com/ |
| **Backend API** | Node.js + Cloudflare Tunnel | Exposed via `VITE_API_URL` |
| **Database** | MongoDB Atlas (M0) | `hqms` database |

---

## ✨ Key Features

* **🤖 AI-Powered Patient Triage & Department Routing**: Flask + `scikit-learn` (`RandomForestClassifier` for vitals-based severity prediction, `CalibratedClassifierCV(LinearSVC)` for NLP department routing), with automatic fallback logic.
* **🎫 Real-Time Queue Management**: Max-heap `PriorityQueue` (with optional Redis `QueueProvider`), live Socket.IO updates (`queue_updated`, `call_patient`, `emergency_alert`), and lobby display screen (`/display`).
* **🩺 Electronic Health Records (EHR)**: Patient visit timelines, drug interaction & allergy safety alerts, file uploads (`multer`), HL7 FHIR R4 export, and audit logging.
* **📅 Appointment Scheduling**: Shift-aware 15-minute slot generation, conflict detection, and AI-driven intelligent booking.
* **💊 Pharmacy & Billing**: Draft/finalized bills, automatic medicine stock decrement, dispensing tracking (`PUT /api/bills/dispense/:id`), and billing history.
* **🏢 Facilities & Doctors**: 45 hospital facilities across 14 departments and 72+ seeded doctors with availability toggles and weekly shift configuration.
* **🔐 Security & RBAC**: JWT access/refresh tokens, HTTP-only cookies, `helmet`, rate limiting, NoSQL/XSS sanitization, and role-based route protection.

---

## 🛠️ Tech Stack

* **Frontend**: React 19, Vite, Tailwind CSS v4, Zustand, Axios, Recharts, Socket.IO Client, jsPDF
* **Backend**: Node.js, Express.js, Mongoose, Socket.IO, JWT, Joi, Multer
* **AI / ML**: Python, Flask, scikit-learn, pandas, numpy, joblib
* **Database**: MongoDB (Atlas / Local)

---

## 📂 Project Structure

```text
HQMS/
├── frontend/
│   ├── public/
│   │   └── logo.svg
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── apiSetup.js
│   │   └── config.js
│   └── package.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── data/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── server.js
│   └── package.json
├── ml_service/
│   ├── app.py
│   ├── train_model.py
│   ├── test_app.py
│   └── requirements.txt
└── docker-compose.yml
```

---

## ⚙️ Local Setup

### 1. Backend
```bash
cd backend
npm install
```
Create `backend/.env`:
```env
MONGO_URI=mongodb://localhost:27017/hqms
PORT=5000
ML_SERVICE_URL=http://localhost:5001
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=change_this_dev_jwt_secret_64chars_minimum_recommended_1234567890
JWT_REFRESH_SECRET=change_this_dev_refresh_secret_64chars_minimum_recommended_0987654321
```
Start backend:
```bash
npm run dev
```

### 2. ML Service
```bash
cd ml_service
pip install -r requirements.txt
python train_model.py
python app.py
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Optional `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

---

## 🔑 Default Development Accounts

| Role | Username | Password |
| :--- | :--- | :--- |
| Admin | `admin` | `password123` |
| Doctor | `doctor` | `password123` |
| Receptionist | `receptionist` | `password123` |
| Pharmacist | `pharmacist` | `password123` |

---

## 🧪 Testing

```bash
# Backend
cd backend
node --test tests/priorityQueue.test.js

# ML Service
cd ml_service
python -m unittest test_app.py
```

---

## 📜 License

MIT License
