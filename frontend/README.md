# Appointment Management System

## Tech Stack
- Frontend: React
- Backend: Node.js + Express
- Database: MongoDB Atlas

## Features
- Role-based login (Patient / Doctor)
- Patient can book appointment (Doctor + Date + Time Slot)
- Prevent overlapping slots
- Doctor can approve / cancel / complete appointment
- Patient cannot cancel after appointment is approved

## Run Backend
```bash
cd backend
npm install
nodemon index.js
cd frontend
npm install
npm run dev


---

### ✅ Step 3: Push README to GitHub
After creating README, run:

```bash
git add README.md
git commit -m "Added README"
git push

Sample Credentials

Patient:

email: patient@gmail.com

password: 1234

Doctor:

email: doctor@gmail.com

password: 1234