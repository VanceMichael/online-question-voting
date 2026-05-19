# VoteHub - Online Voting System

Lightweight team voting system built with FastAPI + React + PostgreSQL.

## Features

- Create votes with 2–10 options and optional deadline
- Share via short links
- One vote per user per poll (409 on duplicate)
- Expired votes auto-close
- Results visible only to creator and voters (anti-bandwagon)
- Admin: close, delete, export CSV
- JWT auth (email + password)

## Project Structure

```
.
├── backend/                  # FastAPI application
│   ├── app/
│   │   ├── main.py          # App entry & lifespan
│   │   ├── config.py        # Settings (pydantic-settings)
│   │   ├── database.py      # Async SQLAlchemy engine & session
│   │   ├── dependencies.py  # get_current_user dependency
│   │   ├── models/          # SQLAlchemy ORM models
│   │   ├── schemas/         # Pydantic request/response schemas
│   │   ├── services/        # Business logic (no DB calls in routers)
│   │   └── routers/         # API route handlers
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/                 # React 18 + TypeScript + Tailwind
│   ├── src/
│   │   ├── api/             # Axios client & API functions
│   │   ├── hooks/           # useAuth, useVote
│   │   ├── components/      # Navbar, ResultChart, VoteOptions, VoteList
│   │   ├── pages/           # Page components
│   │   ├── types/           # TypeScript interfaces
│   │   └── App.tsx          # Router setup
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

## Local Development

### Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL 16+

### 1. Database

Create a PostgreSQL database:

```sql
CREATE DATABASE voting;
```

### 2. Backend

```bash
cd backend

python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

pip install -r requirements.txt

# Set environment variables
export DATABASE_URL="postgresql+asyncpg://postgres:postgres@localhost:5432/voting"
export SECRET_KEY="your-secret-key"

# Run
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend

npm install

npm run dev
```

The frontend runs on http://localhost:3000 and proxies `/api` to the backend on port 8000.

## Docker Deployment

```bash
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql+asyncpg://postgres:postgres@db:5432/voting` | PostgreSQL connection string |
| `SECRET_KEY` | `change-me-in-production-use-a-random-string` | JWT signing key |

For production, generate a strong secret:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register (email + password) |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Current user info |
| POST | `/api/votes/` | Create a vote |
| GET | `/api/votes/{short_code}` | Get vote details |
| POST | `/api/votes/{short_code}/vote` | Submit a vote |
| GET | `/api/votes/{short_code}/results` | View results (voters & creator only) |
| GET | `/api/admin/votes` | List my created votes |
| POST | `/api/admin/votes/{id}/close` | Close a vote early |
| DELETE | `/api/admin/votes/{id}` | Delete a vote |
| GET | `/api/admin/votes/{id}/export` | Export results as CSV |
