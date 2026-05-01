# TestLoom

TestLoom is a multi-tenant style workspace for managing end-to-end UI tests: projects, Excel-based case import, codegen into Playwright TypeScript specs, a browser script editor, test runs, and self-hosted runner registration. This repository is a **solution folder** with a **Next.js** frontend and a **FastAPI** backend that talk over a versioned JSON API (`/v1`).

## Repository layout

| Path | Description |
|------|-------------|
| [`frontend/`](frontend/) | Next.js 16 app (App Router, React 19). |
| [`backend/`](backend/) | FastAPI app (`uvicorn`), SQLAlchemy + SQLite by default. |
| [`testloom.code-workspace`](testloom.code-workspace) | Multi-root workspace for Cursor/VS Code. |
| [`package.json`](package.json) | Root orchestration scripts (not npm workspaces). |

## Prerequisites

- **Node.js** 20 or newer (see `engines` in root `package.json`).
- **Python** 3.11+ recommended (for the backend virtual environment or system Python).
- **npm** (on Windows, if execution policy blocks `npm.ps1`, use `npm.cmd`).

## Quick start

### 1. Backend

```bash
cd backend
python -m pip install -r requirements.txt
copy .env.example .env   # Windows; use cp on Unix — set JWT_SECRET_KEY for anything beyond local dev
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Or from the **repository root**:

```bash
npm run install:backend
npm run dev:backend
```

- API base: `http://127.0.0.1:8000`
- OpenAPI UI: `http://127.0.0.1:8000/docs`
- JSON API prefix: `http://127.0.0.1:8000/v1`

With `SEED_DEMO=true` (default), the API creates demo data on startup, including:

- User: **you@company.com** / **demo-password**
- Sample projects: **proj_demo**, **proj_acme**

If you change models and use SQLite, delete `backend/testloom.db` or rely on the lightweight migration hook for added columns (see `apply_sqlite_migrations` in the backend).

### 2. Frontend

```bash
cd frontend
npm install
copy .env.example .env.local   # optional; defaults already target local API
npm run dev
```

Or from the **repository root**:

```bash
npm run install:frontend
npm run dev:frontend
```

- App: `http://localhost:3000`
- Ensure `NEXT_PUBLIC_API_BASE_URL` in `.env.local` matches your API (default `http://127.0.0.1:8000/v1`).

### 3. Typical workflow

1. Sign in with the seeded account (or register a new org).
2. Open a project → **Import** — upload the Excel template (download sample from the UI), then stage the import.
3. **Generate** — builds Playwright files under `tests/generated/` from the latest successful import.
4. **Scripts** / **Editor** — review or edit specs; saves call the API.
5. **Runs** — enqueue a run; **Settings → Runners** — register agents (demo API returns a one-time token).

## Excel import and codegen

- The backend parses `.xlsx` with **openpyxl**, normalizes rows (e.g. Title, Suite, Steps, Expected Result), and stores them on the import job.
- **Codegen** replaces script files whose paths start with `tests/generated/`; other script paths (for example seeded demos) are left as-is.
- Generated tests include your case metadata in comments plus a `page.goto` using the project **target URL**; real selectors and steps are still yours to refine.

## Root npm scripts

| Script | Purpose |
|--------|---------|
| `npm run install:frontend` | `npm install` in `frontend/`. |
| `npm run install:backend` | `pip install -r backend/requirements.txt`. |
| `npm run dev:frontend` | Next.js dev server. |
| `npm run dev:backend` | Uvicorn with reload on port 8000. |
| `npm run build:frontend` | Production build of the frontend. |
| `npm run lint:frontend` | ESLint in `frontend/`. |

## Configuration

- **Backend**: [`backend/.env.example`](backend/.env.example) — database URL, JWT, CORS, `SEED_DEMO`.
- **Frontend**: [`frontend/.env.example`](frontend/.env.example) — `NEXT_PUBLIC_API_BASE_URL` and public app name.

Do not put secrets in `NEXT_PUBLIC_*` variables; they are exposed to the browser.

## Development notes

- CORS allows `localhost:3000` and `127.0.0.1:3000` by default; add origins in `.env` if you use another host.
- The backend smoke script lives at [`backend/scripts/smoke_test.py`](backend/scripts/smoke_test.py).

## Publishing to GitHub

This repo was initialized with `main` as the default branch and an initial commit.

1. Create an **empty** repository on GitHub (no README, no `.gitignore`), for example named `testloom`.
2. From the **repository root** (`testloom/`):

```bash
git remote add origin https://github.com/YOUR_USER/testloom.git
git push -u origin main
```

Use SSH instead if you prefer: `git@github.com:YOUR_USER/testloom.git`.

If GitHub CLI is installed and you are logged in (`gh auth login`), you can create and push in one step from `testloom/`:

```bash
gh repo create testloom --private --source=. --remote=origin --push
```

## License

No license file is bundled in this template; add one if you distribute the project.
