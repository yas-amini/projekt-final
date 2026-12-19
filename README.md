# Wearhaus

I built Wearhaus during my frontend development studies to practice connecting a React interface to an Express API and a SQLite database. It's an educational clothing catalog with a Swedish interface, intended for local demos.

## Features

- Browse up to eight products on the homepage alongside a randomly selected banner.
- Search by product name and open a product page to see its image, brand, description, price in SEK, and up to three other products.
- List products and add new ones through the admin pages. The API checks required fields and positive whole-number prices and rejects duplicate SKUs or product URLs.
- Add products to a persistent shopping cart, adjust quantities, and remove items. Checkout is not available in this demo.

## Technology

- **Frontend** — React 19, React Router 7, Vite 7 and plain CSS
- **Backend** — Node.js, Express 5 and SQLite via `better-sqlite3`

## Run locally

Use Node.js 22.12 or later in the 22.x series and npm. Open two terminals at the repository root and keep both servers running.

**Terminal 1 — backend**

```sh
cd backend
npm install
npm run dev
```

The backend runs at [http://localhost:4000](http://localhost:4000). On startup it creates `backend/freaky_fashion.db` if needed and adds sample products and banner content only when the corresponding table is empty. Check the [products API](http://localhost:4000/api/products) to confirm it's running.

**Terminal 2 — frontend**

```sh
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On subsequent runs, skip both `npm install` steps unless dependencies have changed.

## Application routes

| Path | Page |
| --- | --- |
| `/` | Homepage |
| `/search?q=jeans` | Search results for “jeans” |
| `/products/:slug` | Product details, for example `/products/raka-jeans` |
| `/admin/products` | Admin product list |
| `/admin/products/new` | New product form |

## Current limitations

- Anyone with access to the API can add products. The server binds to localhost and CORS allows only the local development and preview origins. This is not authentication; add authentication before any public deployment.
- The frontend uses a fixed API address of `http://localhost:4000`.

## Checks

- In `frontend`: `npm run lint`, `npm test`, and `npm run build`.
- In `backend`: `npm test` (uses an in-memory database, not your demo database).
- In either directory: `npm audit`.
