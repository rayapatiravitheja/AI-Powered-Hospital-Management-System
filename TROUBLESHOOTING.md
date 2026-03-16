# Troubleshooting Guide - "Not Showing" Issue

## Quick Diagnostic Steps

### 1. Check if Frontend is Running
Open your browser and go to: **http://localhost:5173**

**Expected Result:**
- Login page should appear
- No errors in browser console (F12 → Console tab)

**If you see a blank page or errors:**
- Check the terminal running `npm run dev` for errors
- Look for any red error messages

### 2. Check if Backend is Running
The backend terminal should show:
```
MongoDB Connected
✅ Default facilities seeded (45 facilities across all departments).
✅ Successfully seeded 90 doctors across all departments.
Users Seeded
Server running on port 5000
```

**If you don't see these messages:**
- The seeding might not have run
- Database might not be connected

### 3. Verify Database Has New Data

#### Option A: Using MongoDB Compass (GUI)
1. Open MongoDB Compass
2. Connect to `mongodb://localhost:27017`
3. Open database `hqms`
4. Check collections:
   - `facilities` should have ~45 documents
   - `doctors` should have ~90 documents

#### Option B: Using MongoDB Shell
```bash
mongo
use hqms
db.facilities.count()  # Should show ~45
db.doctors.count()     # Should show ~90
db.facilities.find().limit(3).pretty()  # Show sample facilities
db.doctors.find().limit(3).pretty()     # Show sample doctors
```

### 4. Check Specific Pages

#### Login Page
- URL: http://localhost:5173
- Should show login form
- Default credentials: `doctor` / `password123`

#### Dashboard (after login)
- Should show queue management
- "Doctors on Duty" section should show available doctors
- Call Next Patient button should be visible

#### Facilities Page
- URL: http://localhost:5173/facilities (after login)
- Should show list of all facilities
- Should have department filters
- Should show prices

#### Doctors Page
- URL: http://localhost:5173/doctors (after login)
- Should show list of all doctors
- Should show specializations
- Should have availability toggles

### 5. Common Issues & Fixes

#### Issue: "Facilities/Doctors page is empty"
**Cause:** Database wasn't cleared before reseeding

**Fix:**
```bash
# Stop backend (Ctrl+C)
# Clear old data
mongo
use hqms
db.facilities.deleteMany({})
db.doctors.deleteMany({})
exit

# Restart backend
cd backend
npm start
```

#### Issue: "Import errors for socket.io-client"
**Cause:** Frontend wasn't restarted after package install

**Fix:**
```bash
# Stop frontend (Ctrl+C)
cd frontend
npm run dev
```

#### Issue: "Backend shows 'Doctors already exist, skipping seed'"
**Cause:** Old data exists, new data won't seed

**Fix:** Clear database (see above) and restart backend

#### Issue: "Cannot connect to MongoDB"
**Cause:** MongoDB service not running

**Fix (Windows):**
```bash
# Start MongoDB service
net start MongoDB

# Or start manually
mongod --dbpath "C:\data\db"
```

### 6. Verify API Endpoints

Open browser and test these URLs:

**Get Facilities:**
http://localhost:5000/api/facilities
- Should return JSON array of ~45 facilities
- Each should have: name, department, price, location

**Get Doctors:**
http://localhost:5000/api/doctors
- Should return JSON array of ~90 doctors
- Each should have: name, specialization, contact, roomNumber

**If these return empty arrays `[]`:**
- Data didn't seed
- Clear database and restart backend

### 7. Browser Console Errors

Press **F12** in browser, go to **Console** tab.

**Common errors:**

**"Failed to fetch"**
- Backend not running
- Wrong port (should be 5000)

**"socket.io-client not found"**
- Frontend needs restart
- Run `npm install` in frontend folder

**"401 Unauthorized"**
- Need to login first
- Token expired (clear localStorage)

### 8. Force Complete Reset

If nothing works, do a complete reset:

```bash
# 1. Stop all services (Ctrl+C in all terminals)

# 2. Clear database
mongo
use hqms
db.dropDatabase()
exit

# 3. Restart backend (will reseed everything)
cd backend
npm start

# 4. Restart frontend
cd frontend
npm run dev

# 5. Open browser
# Go to: http://localhost:5173
# Login with: doctor / password123
```

---

## What Should You See?

### After Login as Doctor:

**Dashboard:**
- Queue section with waiting/consulting patients
- "Doctors on Duty" widget showing available doctors
- Stats cards (Waitlist Size, Avg Wait Time, Completed Today)
- "Call Next Patient" button

**Facilities Page:**
- 45 facilities organized by department
- Each showing: name, department, price, location
- Search/filter functionality

**Doctors Page:**
- 90 doctors listed
- Each showing: name, specialization, contact, room
- Availability toggle switches
- Department grouping

---

## Still Not Working?

Please provide:
1. **Screenshot** of what you see in the browser
2. **Backend terminal output** (last 20 lines)
3. **Frontend terminal output** (any errors)
4. **Browser console errors** (F12 → Console tab)
5. **Specific page** where data is not showing

This will help diagnose the exact issue!
