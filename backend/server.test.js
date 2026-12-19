const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");

// Set before importing the application so no test touches the demo database.
process.env.DB_PATH = ":memory:";
process.env.NODE_ENV = "test";
process.env.PUBLIC_DEMO = "false";
const app = require("./server");
const db = require("./db");
let server;
let base;

before(async () => {
  server = await new Promise(resolve => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  db.close();
});

function createProduct(overrides = {}) {
  return fetch(`${base}/api/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Testtröja", description: "En testprodukt.", image: "/images/stickat.webp",
      brand: "Wearhaus", sku: "TEST-001", price: 100, ...overrides,
    }),
  });
}

test("catalog, hero, search, and missing-product endpoints", async () => {
  for (const [path, count] of [
    ["/api/products", 8], ["/api/hero-items", 4], ["/api/search?q=jeans", 1],
  ]) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).length, count);
  }
  assert.equal((await fetch(`${base}/api/products/missing`)).status, 404);
});

test("unsafe URL characters and Swedish accents produce a reachable slug", async () => {
  const res = await createProduct({ name: " Å Ä / Ö # tröja ? ", sku: "TEST-SLUG" });
  assert.equal(res.status, 201);
  const created = await res.json();
  const detail = await fetch(`${base}/api/products/a-a-o-troja`);
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).id, created.id);
});

test("rejects names that cannot produce a slug without inserting a product", async () => {
  const beforeCount = db.prepare("SELECT COUNT(*) AS count FROM products").get().count;
  for (const name of ["/// # ? !!!", "🧥"]) {
    assert.equal((await createProduct({ name })).status, 400);
  }
  assert.equal(db.prepare("SELECT COUNT(*) AS count FROM products").get().count, beforeCount);
});

test("validates fields and prices", async () => {
  for (const overrides of [
    { name: " " }, { image: "" }, { price: 0 }, { price: 1.5 }, { price: "100" },
  ]) {
    assert.equal((await createProduct(overrides)).status, 400);
  }
});

test("rejects duplicate SKUs and normalized slugs", async () => {
  assert.equal((await createProduct()).status, 201);
  assert.equal((await createProduct({ name: "Other" })).status, 409);
  assert.equal((await createProduct({ name: "Testtroja!", sku: "TEST-002" })).status, 409);
});

test("CORS permits local frontend origins but not unrelated websites", async () => {
  for (const origin of ["http://localhost:3000", "http://127.0.0.1:4173"]) {
    const res = await fetch(`${base}/api/products`, { headers: { Origin: origin } });
    assert.equal(res.headers.get("access-control-allow-origin"), origin);
  }
  const res = await fetch(`${base}/api/products`, {
    headers: { Origin: "https://unrelated.example" },
  });
  assert.equal(res.headers.get("access-control-allow-origin"), null);
});
