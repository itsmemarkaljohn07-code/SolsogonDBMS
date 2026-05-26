# Solsogon Data Management System

A full-stack barangay-level government data management system for the Philippines.

## Project Structure

```
solsogon-dms/
├── frontend/        # React + Vite + Tailwind CSS
└── backend/         # Node.js + Express + Prisma ORM
```

## Quick Start

### 1. Setup Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials
npx prisma migrate dev --name init
node database/seed.js
npm run dev
```
Backend runs on http://localhost:5000

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:5173

## Default Login Credentials
- Admin: admin@solsogon.gov.ph / Admin@123
- Staff: staff@solsogon.gov.ph / Staff@123
"# SolsogonDBMS" 
