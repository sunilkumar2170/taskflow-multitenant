# TaskFlow — Multi-Tenant Task Management System

Production-ready SaaS task manager with RBAC, JWT auth, Google OAuth, and multi-tenancy.

---

## Quick Start

### Step 1 — Create PostgreSQL database

Open pgAdmin or psql and run:
```sql
CREATE DATABASE taskflow_db;
```

### Step 2 — Backend setup
```bash
cd backend
npm install
# Edit .env if your DB password is different from "postgres123"
npm run dev
```
Backend runs at: http://localhost:5000

### Step 3 — Frontend setup (new terminal)
```bash
cd frontend
npm install
npm start
```
Frontend runs at: http://localhost:3000

---

## Using Docker (optional)
```bash
docker-compose up --build
```
This starts PostgreSQL + backend together. Run frontend separately.

---

## How to test RBAC

1. Register at /signup — create a new org → you become **Admin**
2. Copy your Organization ID from pgAdmin:
   ```sql
   SELECT id, name FROM organizations;
   ```
3. Open incognito → register another user with that org ID → they become **Member**
4. Login as Member → Tasks page → they only see their own tasks, no edit/delete on others

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Register + create or join org |
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/auth/me | Yes | Get current user |
| GET | /api/auth/google | No | Start Google OAuth |
| GET | /api/tasks | Yes | List tasks (filtered by role) |
| POST | /api/tasks | Yes | Create task |
| GET | /api/tasks/stats | Yes | Dashboard stats |
| PUT | /api/tasks/:id | Yes | Update task (RBAC enforced) |
| DELETE | /api/tasks/:id | Yes | Delete task (RBAC enforced) |
| GET | /api/logs | Yes | Activity logs |
| GET | /api/users/members | Yes | Org members list |

---

## Google OAuth Setup (optional brownie points)

1. Go to https://console.cloud.google.com
2. Create project → APIs & Services → Credentials → OAuth 2.0 Client
3. Authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
4. Copy Client ID and Secret into `backend/.env`:
   ```
   GOOGLE_CLIENT_ID=your_id_here
   GOOGLE_CLIENT_SECRET=your_secret_here
   ```
5. Restart backend

---

## Key Architecture Decisions

- **JWT payload** stores `id`, `role`, `organization_id` — no extra DB lookup per request
- **Multi-tenancy** — every query filters by `organization_id` from JWT — cross-org access impossible
- **First user = Admin** — first person to register in an org gets admin role automatically
- **Members join via Org ID** — admin shares org ID, member pastes it at signup
- **Activity logs** — written async after every task mutation, never blocks main response
- **RBAC** — enforced both in backend middleware AND frontend UI (buttons hidden for members)
