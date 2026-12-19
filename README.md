# Wearhaus

I built Wearhaus during my frontend development studies to practice connecting a React interface to an Express API and a SQLite database. It's a fictional clothing catalogue with a Swedish interface, with local administration and a read-only public portfolio mode.

## Features

- Browse up to eight products on the homepage alongside a randomly selected banner.
- Search by product name and open a product page to see its image, brand, description, price in SEK, and up to three other products.
- List products and add new ones through the admin pages. The API checks required fields and positive whole-number prices and rejects duplicate SKUs or product URLs.
- Add products to a persistent shopping cart, adjust quantities, and remove items. Checkout is not available in this demo.

## Technology

- **Frontend** — React 19, React Router 7, Vite 7 and plain CSS
- **Backend** — Node.js, Express 5 and SQLite via `better-sqlite3`

## Local development

Use Node.js 22.12 or later in the 22.x series and npm. Open two terminals at the repository root and keep both servers running.

**Terminal 1 — backend**

```sh
cd backend
npm install
npm run dev
```

The backend defaults to [http://localhost:4000](http://localhost:4000). Development mode creates `backend/freaky_fashion.db` if needed and adds fictional collection seeds only when the corresponding table is empty. Existing records are preserved.

**Terminal 2 — frontend**

```sh
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On subsequent runs, skip both `npm install` steps unless dependencies have changed.

All frontend requests use same-origin `/api` URLs. Vite proxies these requests to the local backend during development and preview; the production bundle contains no localhost API address. If you change the backend host or port, set `API_PROXY_TARGET` in `frontend/.env.local`, for example `API_PROXY_TARGET=http://localhost:8080`, and restart Vite.

Local administration is unauthenticated: keep development mode bound to localhost. Do not expose it publicly.

## Production / public portfolio mode

Use the same Node.js version as development. Build the frontend before starting Express:

```sh
cd frontend
npm ci --include=dev
npm run build
cd ../backend
npm ci --omit=dev
```

From `backend`, start with production environment settings:

**macOS / Linux**

```sh
NODE_ENV=production HOST=0.0.0.0 PORT=4000 npm start
```

**PowerShell**

```powershell
$env:NODE_ENV = "production"
$env:HOST = "0.0.0.0"
$env:PORT = "4000"
npm start
```

On a hosting platform, configure those environment variables in its settings and use `npm start` from the `backend` directory as the startup command. Use the platform's assigned `PORT` when provided; put HTTPS termination in front of Express. These commands prepare/run the application; they do not provision or deploy hosting.

Express serves both `/api` and `frontend/dist`, including the React fallback for direct navigation to `/products/:slug` and `/search`. No separate frontend web server or cross-origin API configuration is needed.

### Single Render web service

Select **Web Service**, **Node**, branch **main**, and leave **Root Directory blank** (repository root).

**Build Command**

```sh
npm --prefix frontend ci --include=dev && npm --prefix frontend run build && npm --prefix backend ci --omit=dev
```

**Start Command**

```sh
npm --prefix backend start
```

Set these environment variables:

| Variable | Value |
| --- | --- |
| `NODE_VERSION` | `22.24.0` |
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `PUBLIC_DEMO` | `true` (explicit safeguard; production already enforces it) |

Render supplies `PORT` automatically (normally `10000`); do not hardcode it in the start command. Set the health check path to `/api/config`. No `DB_PATH`, frontend API URL, separate database service, or persistent disk is needed.

### Public-mode safeguards

- `NODE_ENV=production` **always** enables public demo mode, even if `PUBLIC_DEMO=false` is supplied.
- All API methods except GET, HEAD, and OPTIONS are rejected with HTTP 405 before any write handler runs.
- Public mode creates a fresh **in-memory database containing only the eight fictional Wearhaus products and four banners**. It ignores `DB_PATH`, never opens the development database, and enables SQLite query-only mode after initialization. Restarting recreates the same seeds; no persistent database volume is required.
- `/admin` pages return 404 from Express, and the React app also disables admin routes based on `/api/config`. The API write guard remains effective independently of the UI.
- Shopping cart changes remain entirely in the visitor's browser via localStorage. There are no checkout, order, or account writes.

To test the public mode locally without opening it to the network, set `HOST=localhost`, an unused `PORT`, and `NODE_ENV=production`. Alternatively, `PUBLIC_DEMO=true` enables the same read-only safeguards without setting production mode. Clear these environment variables before returning to writable local development.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | unset | `production` forces read-only public mode and requires a frontend build. |
| `PUBLIC_DEMO` | `false` outside production | Set `true` for read-only mode; cannot turn off production safeguards. |
| `HOST` | `localhost` in development; `0.0.0.0` in production | Express bind address. |
| `PORT` | `4000` | Express listening port, 1–65535. |
| `DB_PATH` | `backend/freaky_fashion.db` | Local development database only; ignored in public mode. |
| `API_PROXY_TARGET` | `http://localhost:4000` | Vite development/preview proxy only; not included in the production frontend. |

## Application routes

| Path | Page |
| --- | --- |
| `/` | Homepage |
| `/search?q=jeans` | Search results for “jeans” |
| `/products/:slug` | Product details, for example `/products/raka-jeans` |
| `/admin/products` | Admin product list (local mode only) |
| `/admin/products/new` | New product form (local mode only) |

## Checks

- In `frontend`: `npm run lint`, `npm test`, and `npm run build`.
- In `backend`: `npm test` (uses isolated databases, not your development database). Covers local creation, public-mode mutation rejection and unchanged records, seed isolation, admin blocking, environment configuration, and direct React routes.
- In either directory: `npm audit`.
