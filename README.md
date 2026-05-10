# Traveloop

Full-stack travel planning starter app.

## Tech
- Frontend: React + Vite, Tailwind CSS, Framer Motion, React Router DOM, Axios, Recharts
- Backend: Node.js, Express, Prisma ORM, PostgreSQL, JWT auth

## Project layout
- `client/` – React app
- `server/` – Express API + Prisma
- `docker-compose.yml` – local PostgreSQL

## Quickstart (local)

### 1) Start PostgreSQL
You have two options:

**Option A (recommended): use your existing PostgreSQL install**
- Make sure PostgreSQL is running
- Ensure the database in `server/.env` exists (default: `traveloop`)

**Option B: run PostgreSQL via Docker**
From the repo root:

```bash
docker compose up -d
```

### 2) Backend setup
```bash
cd server
# (optional) adjust environment variables
# copy .env.example to .env if you want a fresh file

npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Backend runs on `http://localhost:4000`.

### 3) Frontend setup
```bash
cd client
# copy .env.example to .env.local if you want to override API URL

npm run dev
```

Frontend runs on `http://localhost:5173`.

## Demo credentials
- Email: `demo@traveloop.app`
- Password: `Password123!`

## API
- `GET /health`
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/dashboard` (requires `Authorization: Bearer <token>`)

## Notes
- If Docker isn’t available, point `DATABASE_URL` in `server/.env` to any PostgreSQL instance.
- The frontend reads `VITE_API_URL` (defaults to `http://localhost:4000`).
