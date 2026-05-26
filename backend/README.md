# Solsogon DMS — Backend

Node.js + Express + Prisma ORM backend API for the Solsogon Data Management System.

## Setup

```bash
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your PostgreSQL connection string

# Run database migrations
npx prisma migrate dev --name init

# Seed with mock data
node database/seed.js

# Start the server
npm run dev
```

The API runs on **http://localhost:5000**.

## Environment Variables

```
DATABASE_URL="postgresql://user:password@localhost:5432/solsogon_dms"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=5000
FRONTEND_URL=http://localhost:5173
```
