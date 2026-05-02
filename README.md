# Fraud Detection System — FYP

Real-time hybrid fraud detection and prevention system for mobile money transactions.
Built with Vue.js, NestJS, FastAPI, PostgreSQL, XGBoost, and Graph Attention Networks (GAT).

---

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│  Frontend App   │     │ Admin Dashboard │
│  Vue.js :5173   │     │  Vue.js :5174   │
└────────┬────────┘     └────────┬────────┘
         │                       │
         └──────────┬────────────┘
                    ▼
         ┌─────────────────────┐
         │   NestJS Backend    │
         │      :3000/api      │
         └────────┬────────────┘
          ┌───────┴────────┐
          ▼                ▼
  ┌──────────────┐  ┌─────────────────┐
  │  PostgreSQL  │  │ FastAPI AI Svc  │
  │    :5433     │  │     :8000       │
  └──────────────┘  └─────────────────┘
```

## Detection Layers

| Layer | Technology | What it catches |
|-------|-----------|-----------------|
| Rule Engine | NestJS middleware | Velocity, amount limits, duplicates, unusual hours |
| ML Classifier | XGBoost + SHAP | Anomalous transaction patterns |
| Graph Network | GAT (PyTorch Geometric) | Fraud rings, money mule networks |

---

## Service Hosts

| Service | URL | Description |
|---------|-----|-------------|
| Frontend App | http://localhost:5173 | User-facing mobile money interface |
| Admin Dashboard | http://localhost:5174 | Fraud management admin panel |
| Backend API | http://localhost:3000/api | NestJS REST API |
| AI Service | http://localhost:8000 | FastAPI ML + GNN inference |
| AI Swagger Docs | http://localhost:8000/docs | Auto-generated API docs |
| AI Health Check | http://localhost:8000/health | Service health status |
| PostgreSQL | localhost:5433 | Database (host port — 5432 internally) |

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — running and fully started
- [Node.js 20+](https://nodejs.org/) — for local development
- [Python 3.11+](https://www.python.org/) — for local AI service development

---

## Getting Started

### 1. Clone and configure environment

```bash
cp .env.example .env
```

Edit `.env` if you need to change any defaults (DB password, JWT secret, etc.).

### 2. Start everything with Docker

```bash
docker compose up --build
```

> First run takes 5–10 minutes — Docker pulls images and installs all dependencies including PyTorch.
> Subsequent runs are fast.

### 3. Start in detached mode (runs in background)

```bash
docker compose up --build -d
```

---

## Docker Commands

### Start / Stop

```bash
# Start all services (foreground — see logs)
docker compose up

# Start all services (background)
docker compose up -d

# Start with fresh image builds
docker compose up --build

# Start only specific services
docker compose up postgres
docker compose up postgres backend

# Stop all services
docker compose down

# Stop and remove volumes (wipes database)
docker compose down -v
```

### Logs

```bash
# Follow logs for all services
docker compose logs -f

# Follow logs for a specific service
docker compose logs -f backend
docker compose logs -f ai-service
docker compose logs -f frontend
docker compose logs -f admin
docker compose logs -f postgres
```

### Restart

```bash
# Restart all services
docker compose restart

# Restart a specific service
docker compose restart backend
docker compose restart ai-service
```

### Container status

```bash
# List running containers
docker ps

# List all containers (including stopped)
docker ps -a
```

### Execute commands inside a container

```bash
# Open a shell in the backend container
docker exec -it fraud_backend sh

# Open a shell in the AI service container
docker exec -it fraud_ai bash

# Open a PostgreSQL shell
docker exec -it fraud_db psql -U postgres -d fraud_detection
```

---

## Database Commands

```bash
# Connect to the database (via Docker)
docker exec -it fraud_db psql -U postgres -d fraud_detection

# Connect to the database (via local psql client, port 5433)
psql -h localhost -p 5433 -U postgres -d fraud_detection

# List all tables
docker exec -it fraud_db psql -U postgres -d fraud_detection -c "\dt"

# Reset the database (wipes all data and re-runs init.sql)
docker compose down -v && docker compose up --build
```

---

## Local Development (without Docker)

Run services natively for faster hot-reload during development.

### Prerequisites

```bash
# Install PostgreSQL
brew install postgresql@15
brew services start postgresql@15
createdb fraud_detection
psql fraud_detection < database/init.sql
```

Update `.env`:
```
DATABASE_URL=postgresql://localhost:5432/fraud_detection
```

### Backend

```bash
cd backend
npm install
npm run start:dev     # hot-reload development
npm run build         # production build
npm run start:prod    # run production build
```

### Frontend (User App)

```bash
cd frontend
npm install
npm run dev           # development server on :5173
npm run build         # production build
npm run preview       # preview production build
```

### Admin Dashboard

```bash
cd admin
npm install
npm run dev           # development server on :5174
npm run build         # production build
npm run preview       # preview production build
```

### AI Service

```bash
cd ai-service
python3 -m venv .venv
source .venv/bin/activate       # macOS/Linux
# .venv\Scripts\activate        # Windows

pip install -r requirements.txt

uvicorn src.main:app --reload --port 8000
```

---

## Project Structure

```
FRAUD DETECTION SYSTEM-FYP/
├── docker-compose.yml          # Orchestrates all services
├── .env                        # Environment variables (not committed)
├── .env.example                # Environment variable template
├── database/
│   └── init.sql                # Database schema + seed data
├── backend/                    # NestJS API (port 3000)
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       └── config/
├── frontend/                   # Vue.js user app (port 5173)
│   └── src/
│       ├── router/
│       ├── stores/
│       └── views/
├── admin/                      # Vue.js admin dashboard (port 5174)
│   └── src/
│       ├── router/
│       ├── stores/
│       └── views/
└── ai-service/                 # FastAPI AI microservice (port 8000)
    └── src/
        ├── main.py
        ├── config.py
        └── routers/
            ├── predict.py      # XGBoost + SHAP
            ├── gnn.py          # GAT inference
            └── replay.py       # Transaction replay simulator
```

---

## Build Phases

| Phase | Status | What gets built |
|-------|--------|----------------|
| 1 | ✅ Done | Project scaffold, Docker setup, database schema |
| 2 | ✅ Done | Auth module + component library + core mobile money app + admin login |
| 3 | 🔜 Next | Rule-based fraud detection engine |
| 4 | ⏳ Pending | XGBoost training + inference + SHAP |
| 5 | ⏳ Pending | GAT training + inference + attention weights |
| 6 | ⏳ Pending | Fraud aggregator + OTP flow + WebSocket notifications |
| 7 | ⏳ Pending | Admin dashboard + graph visualization |
| 8 | ⏳ Pending | Analytics + replay simulator + retraining pipeline |
| 9 | ⏳ Pending | Docker packaging + evaluation |

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_NAME` | `fraud_detection` | PostgreSQL database name |
| `DB_USER` | `postgres` | PostgreSQL user |
| `DB_PASSWORD` | `postgres123` | PostgreSQL password |
| `JWT_SECRET` | *(change this)* | JWT signing secret |
| `JWT_EXPIRES_IN` | `24h` | JWT token expiry |
| `OTP_THRESHOLD` | `100000` | Amount (XAF) above which OTP is required |
| `SESSION_TIMEOUT_MINUTES` | `5` | Auto-logout after inactivity |
| `AI_SERVICE_URL` | `http://ai-service:8000` | Internal AI service URL |
