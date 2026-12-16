# FSD Semester 3 Coursework

Coursework examples and applications for the Full Stack Development Semester 3 workshop. The original directory layout and coursework history are preserved.

## Prerequisites

- Node.js `^20.19.0` or `>=22.12.0`. The Vite 8 projects in this repository require one of those versions. Node.js includes npm.
- npm compatible with the installed Node.js version.
- MongoDB connection access only for database-backed HRMS work. No database credential is included in this repository.

Check versions with:

```powershell
node --version
npm --version
```

Use `npm ci` from the directory containing the application's `package-lock.json`. Do not install packages into a parent directory to run a nested project.

## Directory map and package ownership

```text
backend/
  LAB1/                 Node EventEmitter exercises
  LAB2/                 Text and JSON file handling
  LAB3/                 Native Node HTTP server and Postman resources
  LAB 5 & 6/            Express exercises, login demo, MongoDB helper, static UI
frontend/
  proj/                 Vite React/TypeScript API tester and user dashboard
HRMS-LAB7/
  backend/              Express/Mongoose HRMS API
  frontend/             Vite React HRMS interface
Project-1/
  backend/              Project backend scaffold (not implemented yet)
  frontend/             Vite React scaffold (currently incomplete)
```

| Manifest | Belongs to | Notes |
| --- | --- | --- |
| `backend/package.json` | Shared backend directory | Declares the backend module type and dependency set. It has no start script; the runnable exercises have their own commands/manifests. |
| `backend/LAB3/package.json` | LAB 3 native HTTP server | Uses only Node built-ins; no `npm install` is needed. |
| `backend/LAB 5 & 6/package.json` | LAB 5 & 6 Express exercises | Lockfile is in the same directory; contains dependencies for both Express/Mongoose and the MongoDB client helper. |
| `frontend/package.json` | Frontend parent directory | Dependency-only manifest, with no app entry point or scripts. The runnable React app is `frontend/proj/`. |
| `frontend/proj/package.json` | Frontend API tester/dashboard | Independent Vite React/TypeScript project with its own lockfile. |
| `HRMS-LAB7/backend/package.json` | HRMS API | Independent Express/Mongoose application with its own lockfile. |
| `HRMS-LAB7/frontend/package.json` | HRMS interface | Independent Vite/React/Tailwind application with its own lockfile. |
| `Project-1/backend/package.json` | Project-1 backend scaffold | Has a lockfile, but `expressServer.js` is empty and there is no runnable server script yet. |
| `Project-1/frontend/package.json` | Project-1 frontend scaffold | Independent Vite/React/TypeScript manifest and lockfile. The current entrypoint is incomplete and needs implementation before the UI runs. |

`backend/LAB1` and `backend/LAB2` use Node built-ins and inherit ES module mode from `backend/package.json`; they need no separate install. LAB 3 has no third-party dependencies either.

The root `backend/` manifest has a lockfile but no runnable app or scripts. If working directly with that shared dependency set, install it with `Set-Location backend` followed by `npm ci`; this is not needed to run Labs 1–3 or the nested LAB 5 & 6 app. The `frontend/` parent manifest is also dependency-only; install and run the app from `frontend/proj/` instead.

## Environment files

Copy the relevant example file to `.env` in that same application directory and fill in values locally. `.env` files are ignored by Git. The example files contain no real credentials.

### LAB 5 & 6

```powershell
Copy-Item 'backend/LAB 5 & 6/.env.example' 'backend/LAB 5 & 6/.env'
```

- `PORT`: port used by the JSON-file assignment; the example uses `3000`. `expressServer.js` also defaults to port `3000`.
- `MONGO_URL`: optional for the in-memory Express routes; required if `client.js`'s MongoDB helper is used. Supply a MongoDB connection string locally.

### HRMS LAB 7

- `MONGODB_URI`: MongoDB connection string; required for HRMS data routes.
- `DB_NAME`: database name, defaults to `hrms_lab7` in code.
- `PORT`: backend port, defaults to `5001`.

Set these in a local `HRMS-LAB7/backend/.env` file. The HRMS frontend optionally accepts `VITE_API_URL` in `HRMS-LAB7/frontend/.env`; its default is `http://localhost:5001`.

LAB 1–3 and the current frontend API tester have no environment file. Project-1 has no working server configuration yet.

## Install and run

Commands below are from the repository root in PowerShell unless a `Set-Location` is shown. Vite development servers use port `5173` by default and choose a later port if it is already occupied.

### LAB 1 — events

No install is needed:

```powershell
node backend/LAB1/index.js
node backend/LAB1/Assignment-1_domEvents.js
```

### LAB 2 — file handling

No install is needed. The scripts resolve data files relative to `backend/LAB2`, independent of the current directory. Importing either file does not run the demonstration.

```powershell
node backend/LAB2/FileHandling.js
node backend/LAB2/Assignment2.js
```

The demonstrations use `backend/LAB2/demoData.txt` and `backend/LAB2/userData.json`. Add `--delete` to explicitly remove the demonstration file after the other operations finish:

```powershell
node backend/LAB2/FileHandling.js --delete
node backend/LAB2/Assignment2.js --delete
```

The existing `backend/LAB2/userData.txt` sample is not overwritten by the text demonstration.

### LAB 3 — native HTTP server

No install is needed. Default port: `3000`.

```powershell
Set-Location backend/LAB3
npm start
```

For automatic restarts during development, use `npm run dev`. Set `PORT` before the command to use another port. Postman workspace metadata is under `.postman/`; the actual request, collection, environment, and globals are retained under `postman/`.

### LAB 5 & 6 — Express and related UI

Install from the LAB 5 & 6 application directory:

```powershell
Set-Location 'backend/LAB 5 & 6'
npm ci
node expressServer.js
```

The Express server defaults to port `3000`. In another terminal, install and run the Vite UI:

```powershell
Set-Location frontend/proj
npm ci
npm run dev
```

The UI's API requests currently target `http://localhost:3000`. `Assignment-4.js` is a separate JSON-file CRUD server; stop the other server first, then run `node Assignment-4.js` from `backend/LAB 5 & 6`. It expects `PORT` from the local `.env` file. The MongoDB client helper loads `MONGO_URL` from that same environment file when imported and called.

### HRMS LAB 7

Install and start the backend in one terminal (after setting `MONGODB_URI`):

```powershell
Set-Location HRMS-LAB7/backend
npm ci
npm start
```

Backend default port: `5001`. In another terminal:

```powershell
Set-Location HRMS-LAB7/frontend
npm ci
npm run dev
```

Frontend default port: `5173`. The backend serves the built frontend from `frontend/dist` if that directory exists. To build the UI, run `npm run build` from `HRMS-LAB7/frontend`.

### Project-1

The frontend manifest supports the standard Vite commands from `Project-1/frontend` (`npm ci`, `npm run dev`, `npm run build`), but the current entrypoint references undefined routing components and needs implementation before it will run correctly. The backend dependencies can be installed with `Set-Location Project-1/backend` followed by `npm ci`, but there is no start script and `expressServer.js` is empty, so there is no working backend run command yet.

## Current application limits

- LAB 5 & 6 is a coursework demonstration. Its login route currently checks for a known email and a non-empty password; it does not validate stored passwords or provide secure authentication.
- LAB 5 & 6 user endpoints use in-memory arrays; the Mongoose and MongoDB helpers are separate demonstrations.
- Project-1 is incomplete. HRMS authentication/RBAC is also explicitly marked pending in its interface.
- Existing test scripts in some manifests are placeholders. Run checks documented for a task and do not treat those placeholder scripts as test coverage.
