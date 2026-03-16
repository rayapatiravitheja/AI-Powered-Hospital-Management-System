# Implementation Plan: AI-Powered Hospital Management System (HQMS)

## 1. Project Overview
The AI-Powered Hospital Management System (HQMS) is designed to optimize hospital operations using machine learning for patient prioritization and a robust full-stack architecture for data management.

### Tech Stack
- **Frontend:** React.js (Vite) + Tailwind CSS + Lucide React (Icons)
- **Backend:** Node.js + Express
- **ML Microservice:** Python Flask + Scikit-learn
- **Database:** MongoDB (Mongoose)

---

## 2. System Architecture
The system follows a microservices-inspired architecture where the Express backend handles core business logic and data persistence, while the Flask service handles specialized ML predictions.

### High-Level Diagrams
- **Frontend (React)** <-> **Backend (Express)** <-> **Database (MongoDB)**
- **Backend (Express)** <-> **ML Service (Flask)**

---

## 3. Milestones & Sub-tasks

### Milestone 1: Environment Setup & Backend Foundation
- [ ] Initialize project structure (Monorepo-style or separate folders)
- [ ] Setup Express server with Mongoose connection
- [ ] Define core Database Schemas (Patient, Doctor, Appointment, Bill)
- [ ] Implement Basic CRUD for Patients

### Milestone 2: ML Severity Prediction Service
- [ ] Initialize Flask microservice
- [ ] Create a dummy ML model (Random Forest) for severity prediction
- [ ] Implement `/predict` endpoint
- [ ] Add a training script for the dummy model

### Milestone 3: Priority Queue & ML Integration
- [ ] Implement Priority Queue logic in Express (In-memory or Redis-backed)
- [ ] Integrate Express with Flask `/predict` endpoint
- [ ] Auto-assign priority scores to patients upon registration/triage

### Milestone 4: Doctor & Appointment Management
- [ ] Create Doctor CRUD and availability logic
- [ ] Implement Appointment booking system linked to patients and doctors
- [ ] Update Priority Queue to reflect scheduled appointments vs. emergency arrivals

### Milestone 5: Billing & Financials
- [ ] Create Billing schema and logic (linked to appointments and services)
- [ ] Implement PDF receipt generation (optional/bonus)

### Milestone 6: Frontend Development
- [ ] Setup React with Vite and Tailwind
- [ ] Build Dashboard (Stats, Real-time Queue)
- [ ] Build Patient Registration & Triage forms
- [ ] Build Doctor Management & Appointment booking views
- [ ] Add Authentication (JWT)

### Milestone 7: Documentation & Final Polish
- [ ] Generate README.md
- [ ] Write API documentation
- [ ] Conduct final testing and bug fixes

---

## 4. Database Schema (Mongoose)

### Patient
- `name` (String)
- `age` (Number)
- `gender` (String)
- `contact` (String)
- `medicalHistory` (Array)
- `severityScore` (Number)
- `priority` (String: Low, Medium, High, Critical)

### Doctor
- `name` (String)
- `specialization` (String)
- `availability` (Boolean)
- `contact` (String)

### Appointment
- `patientId` (Ref: Patient)
- `doctorId` (Ref: Doctor)
- `dateTime` (Date)
- `status` (String: Pending, Completed, Cancelled)

### Bill
- `patientId` (Ref: Patient)
- `amount` (Number)
- `status` (String: Paid, Unpaid)
- `date` (Date)

---

## 5. REST API Design

### Patients
- `POST /api/patients` - Register & Triage (Calls ML Service)
- `GET /api/patients` - List all
- `GET /api/patients/queue` - Get Priority Queue

### Doctors
- `GET /api/doctors` - List all
- `POST /api/doctors` - Add doctor

### Appointments
- `POST /api/appointments` - Book
- `GET /api/appointments` - List all

### ML Service (Flask)
- `POST /predict` - Input: `{ age, symptoms, vitals }` -> Output: `{ severityScore, class }`
