# AI-Powered Hospital Management System (HQMS)

HQMS is a role-based hospital workflow platform with AI triage, real-time queue operations, EHR history, billing, pharmacy, facilities, and appointment scheduling.

## Key Features
- AI triage via Flask model (`/predict`) with fallback severity logic.
- Real-time queue updates with Socket.IO.
- JWT auth with access/refresh tokens, HTTP-only cookies, and role-based authorization.
- EHR module with visit timeline, audit provenance (`manual`/`auto`), filtering, and PDF export.
- Billing module with draft/finalization flows and inventory stock reduction.
- Symptom-table-driven recommendations (`Symptoms.txt` mapping in backend) for medicines and facilities.
- Appointment scheduling with slot generation, conflict detection, and doctor weekly shift configuration.
- Pharmacist-specific home view (analytics + previous billing details).
- Automatic doctor and room assignment on patient registration.

## Tech Stack
- Frontend: React + Vite + Tailwind + Axios + Recharts + jsPDF + Socket.IO client
- Backend: Node.js + Express + Mongoose + Socket.IO
- ML Service: Flask + scikit-learn + joblib
- Database: MongoDB

## Setup
### 1) Backend
```bash
cd backend
npm install
```

Create or update `backend/.env`:
```env
MONGO_URI=mongodb://localhost:27017/hqms
PORT=5000
ML_SERVICE_URL=http://localhost:5001
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=change_this_dev_jwt_secret_64chars_minimum_recommended_1234567890
JWT_REFRESH_SECRET=change_this_dev_refresh_secret_64chars_minimum_recommended_0987654321
```

Run:
```bash
npm run dev
```

### 2) ML Service
```bash
cd ml_service
pip install -r requirements.txt
python app.py
```

### 3) Frontend
```bash
cd frontend
npm install
npm run dev
```

## Default Login Accounts
- `admin / password123`
- `doctor / password123`
- `receptionist / password123`
- `pharmacist / password123`

## Current Backend Modules
- Auth: `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`, `/api/auth/register`
- Patients/EHR: `/api/patients`, `/api/patients/:id`, `/api/patients/:id/visits`, `/api/patients/token/:token`
- Queue: `/api/queue`, `/api/queue/stats`, `/api/queue/next`, `/api/queue/complete/:id`
- Doctors/Shifts: `/api/doctors`, `/api/doctors/:id/shifts`
- Billing: `/api/bills/draft`, `/api/bills/finalize/:id`, `/api/bills/number/:billNumber`, `/api/bills`
- Appointments: `/api/appointments`, `/api/appointments/slots`, `/api/appointments/:id/status`
- Recommendations: `/api/recommendations/symptoms`
- Facilities/Medicines/Stats: `/api/facilities`, `/api/medicines`, `/api/stats/analytics`

## Notes
- Many routes are role-protected; frontend navigation is role-aware.
- Seeders run at backend startup (users, doctors, facilities, medicines).
- Socket CORS is aligned with `CLIENT_ORIGIN`.
- Bill numbers are generated atomically and enforced unique.

## License
MIT License.
