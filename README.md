# Wearhaus

A responsive, fictional clothing storefront built during my frontend development studies. Wearhaus connects a Swedish-language React interface to an Express API and SQLite database.

**[Live demo → wearhaus.onrender.com](https://wearhaus.onrender.com/)**

The free Render instance may need a short initial wake-up period after inactivity.

## Screenshots

Responsive storefront and shopping cart, captured from the live demo:

<img src="docs/screenshots/storefront.webp" alt="Wearhaus mobile storefront with collection banner and product grid" width="320"> <img src="docs/screenshots/cart.webp" alt="Shopping cart with quantity controls, subtotal and demo notice" width="320">

## Features

- Responsive product catalogue with a randomly selected collection banner.
- Product-name search, detailed product pages, SEK pricing and related products.
- Shopping cart with quantity controls, removal, subtotals and localStorage persistence.
- Loading, error and retry states, plus not-found pages and direct route navigation.
- Local-only product administration with required-field, price and duplicate validation.
- Read-only public mode that isolates fictional seed data from the development database.

## Technology

- **Frontend** — React 19, React Router 7, Vite 7 and plain CSS
- **Backend** — Node.js, Express 5 and SQLite via `better-sqlite3`
- **Testing** — Vitest, React Testing Library and Node.js test runner
- **Hosting** — Render; Express serves both the API and built React frontend

## Local development

Use **Node.js 22.24.0** and npm. Run these commands from the repository root in separate terminals:

**Terminal 1 — backend**

```sh
npm --prefix backend ci
npm --prefix backend run dev
```

**Terminal 2 — frontend**

```sh
npm --prefix frontend ci --include=dev
npm --prefix frontend run dev
```

Open [localhost:3000](http://localhost:3000). The API runs on port 4000; Vite proxies same-origin `/api` requests to it. Skip dependency installation on subsequent runs unless lockfiles change.

Local admin pages are `/admin/products` and `/admin/products/new`. Development creates and seeds `backend/freaky_fashion.db` when needed, preserving existing records.

**Keep local administration on localhost:** it has no authentication. Clear `NODE_ENV=production` and `PUBLIC_DEMO=true` before returning to writable development mode.

## Render deployment

Use one **Node Web Service**, branch **main**, with **Root Directory blank**.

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

Render supplies `PORT` automatically. Use `/api/config` for the health check. Express serves `frontend/dist` and handles direct React routes; no separate frontend service, database service or persistent disk is required.

## Public demo limitations

- Educational demo only: no checkout, payments, orders or user accounts.
- Public admin pages are disabled. API mutations return HTTP 405, independently of the UI.
- Production always enforces public mode. Its query-only, in-memory database contains eight fictional products and four banners, recreated at startup; local development records are never loaded.
- Cart contents are stored only in the current browser and do not sync across devices.

To preview production locally, build first, then start with `NODE_ENV=production`, `HOST=localhost` and an unused `PORT`.

### Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `HOST` / `PORT` | `localhost` / `4000` in development | Express bind address; production host defaults to `0.0.0.0`. |
| `DB_PATH` | `backend/freaky_fashion.db` | Development database only; ignored in public mode. |
| `API_PROXY_TARGET` | `http://localhost:4000` | Optional Vite proxy target in `frontend/.env.local`; restart Vite after changing it. |

## Testing

After installing dependencies, run from the repository root:

```sh
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
```

Tests cover catalogue/search requests, loading and error recovery, product URLs, cart persistence, local administration and public write protection. Backend tests use isolated databases, never the development database. Run `npm audit` in either package directory to check dependencies.

Image sources and attribution: [IMAGE_CREDITS.md](IMAGE_CREDITS.md).
