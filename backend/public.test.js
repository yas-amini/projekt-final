const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const Database = require("better-sqlite3");

process.env.DB_PATH = ":memory:";
process.env.NODE_ENV = "test";
process.env.PUBLIC_DEMO = "false";
const localDb = require("./db");
const { createDatabase } = localDb;
const { createApp } = require("./server");
const { getConfig } = require("./config");
let db;
let server;
let base;
let directory;
let existingFile;
let initialRecords;

function records(database) {
  return {
    products: database.prepare("SELECT * FROM products ORDER BY id").all(),
    hero: database.prepare("SELECT * FROM hero_items ORDER BY id").all(),
    sequence: database.prepare("SELECT * FROM sqlite_sequence ORDER BY name").all(),
  };
}

before(async () => {
  directory = fs.mkdtempSync(path.join(os.tmpdir(), "wearhaus-public-test-"));
  existingFile = path.join(directory, "private.db");
  const privateDb = createDatabase({ publicDemo: false, filename: existingFile });
  privateDb.prepare("UPDATE products SET name = ? WHERE id = 1").run("Private local product");
  privateDb.close();

  db = createDatabase({ publicDemo: true, filename: existingFile });
  initialRecords = records(db);
  // Fixture assets keep tests independent of whether a production build exists.
  fs.writeFileSync(path.join(directory, "index.html"), '<!doctype html><div id="root">Wearhaus fixture</div>');
  fs.writeFileSync(path.join(directory, "app.js"), "console.log('asset');");
  const app = createApp({ database: db, publicDemo: true, frontendDir: directory });
  server = await new Promise(resolve => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  db.close();
  localDb.close();
  // This directory contains only fixtures created by this test.
  fs.rmSync(directory, { recursive: true });
});

test("production is always public, with configurable host and port", () => {
  assert.deepEqual(getConfig({ NODE_ENV: "production" }), {
    production: true, publicDemo: true, host: "0.0.0.0", port: 4000,
  });
  assert.equal(getConfig({ NODE_ENV: "production", PUBLIC_DEMO: "false" }).publicDemo, true);
  assert.deepEqual(getConfig({ HOST: "127.0.0.1", PORT: "8080", PUBLIC_DEMO: "true" }), {
    production: false, publicDemo: true, host: "127.0.0.1", port: 8080,
  });
  assert.equal(getConfig({}).publicDemo, false);
  for (const PORT of ["not-a-port", "0", "65536", "1.5"]) {
    assert.throws(() => getConfig({ PORT }), /PORT/);
  }
});

test("public data contains only fictional seeds and never opens the supplied private database", () => {
  assert.equal(initialRecords.products.length, 8);
  assert.equal(initialRecords.hero.length, 4);
  assert.equal(initialRecords.products[0].name, "Kritstrecksrandig kavaj");
  assert.ok(initialRecords.products.every(product => product.brand === "Wearhaus"));
  const privateDb = new Database(existingFile, { readonly: true });
  assert.equal(privateDb.prepare("SELECT name FROM products WHERE id=1").get().name, "Private local product");
  privateDb.close();
  assert.equal(db.pragma("query_only", { simple: true }), 1);
  assert.throws(() => db.prepare("DELETE FROM products").run(), /readonly/);
});

test("public catalogue, search, product details and mode configuration remain available", async () => {
  for (const route of ["/api/products", "/api/hero-items", "/api/search?q=jeans", "/api/products/raka-jeans"]) {
    const res = await fetch(base + route);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /json/);
  }
  const config = await fetch(base + "/api/config");
  assert.deepEqual(await config.json(), { publicDemo: true });
  assert.equal(config.headers.get("cache-control"), "no-store");
});

test("all unsafe methods are blocked on existing and future API routes without changing any records", async () => {
  for (const route of ["/api/products", "/api/products/1", "/api/hero-items", "/api/future-route", "/API/products"]) {
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      const res = await fetch(base + route, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Visitor product", description: "Test", image: "/images/jeans.webp",
          brand: "Visitor", sku: "VISITOR-001", price: 100,
        }),
      });
      assert.equal(res.status, 405, `${method} ${route}`);
      assert.equal(res.headers.get("allow"), "GET, HEAD, OPTIONS");
    }
  }
  // Even malformed JSON is rejected by the write guard before body parsing.
  assert.equal((await fetch(base + "/api/products", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: "{invalid",
  })).status, 405);
  assert.deepEqual(records(db), initialRecords);
});

test("direct React routes return the app, while API misses, assets and admin paths do not", async () => {
  for (const route of ["/", "/products/raka-jeans", "/search?q=jeans", "/unknown-page"]) {
    const res = await fetch(base + route, { headers: { Accept: "text/html" } });
    assert.equal(res.status, 200);
    assert.match(await res.text(), /Wearhaus fixture/);
  }
  for (const route of ["/admin", "/admin/products", "/admin/products/new", "/missing.js"]) {
    assert.equal((await fetch(base + route)).status, 404);
  }
  const unknown = await fetch(base + "/api/unknown", { headers: { Accept: "text/html" } });
  assert.equal(unknown.status, 404);
  assert.match(unknown.headers.get("content-type"), /json/);
  assert.equal((await fetch(base + "/app.js")).status, 200);
  assert.equal((await fetch(base + "/api/products", { method: "HEAD" })).status, 200);
  assert.equal((await fetch(base + "/api/products", { method: "OPTIONS" })).status, 204);
});
