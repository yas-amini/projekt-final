// server.js - Main Express server that handles API routes and database communication

const express = require("express"); // Web server framework
const cors = require("cors"); // Allows frontend apps to call this API
const db = require("./db"); // Database connection
const path = require("node:path");
const fs = require("node:fs");
const { getConfig } = require("./config");

function createApp({
  database = db,
  publicDemo = getConfig().publicDemo,
  frontendDir = path.join(__dirname, "../frontend/dist"),
} = {}) {
  const app = express();
  app.disable("x-powered-by");

  if (!publicDemo) {
    app.use(cors({
      origin: [
        "http://localhost:3000", "http://127.0.0.1:3000",
        "http://localhost:4173", "http://127.0.0.1:4173",
      ],
    }));
  }
  // Protect existing and future API routes before parsing any request body.
  app.use("/api", (req, res, next) => {
    if (publicDemo && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      res.set("Allow", "GET, HEAD, OPTIONS");
      return res.status(405).json({ error: "Den publika demobutiken är skrivskyddad." });
    }
    if (publicDemo && req.method === "OPTIONS") {
      return res.set("Allow", "GET, HEAD, OPTIONS").sendStatus(204);
    }
    next();
  });
  app.use(express.json());

  app.get("/api/config", (req, res) => {
    res.set("Cache-Control", "no-store").json({ publicDemo });
  });

  app.get("/api/products", (req, res) => {
    res.json(database.prepare("SELECT * FROM products").all());
  });

  app.get("/api/hero-items", (req, res) => {
    try {
      res.json(database.prepare("SELECT * FROM hero_items").all());
    } catch (error) {
      console.error("Could not fetch hero items:", error.message);
      res.status(500).json({ error: "Could not fetch hero items." });
    }
  });

  app.get("/api/products/:slug", (req, res) => {
    const product = database
      .prepare("SELECT * FROM products WHERE slug = ?")
      .get(req.params.slug);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  });

  app.get("/api/search", (req, res) => {
    const query = req.query.q || "";
    res.json(database
      .prepare("SELECT * FROM products WHERE name LIKE ?")
      .all(`%${query}%`));
  });

  // Writable only in local mode; the public API guard rejects this route.
  app.post("/api/products", (req, res) => {
    const { name, description, image, brand, sku, price } = req.body ?? {};
    for (const value of Object.values({ name, description, image, brand, sku })) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({ error: "Alla textfält måste fyllas i." });
      }
    }
    if (!Number.isSafeInteger(price) || price <= 0) {
      return res.status(400).json({ error: "Priset måste vara ett positivt heltal." });
    }

    const slug = name.trim().toLowerCase().normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug) {
      return res.status(400).json({
        error: "Namnet måste innehålla bokstäver som kan användas i en produktadress eller siffror.",
      });
    }

    try {
      const result = database.prepare(`
        INSERT INTO products (name, slug, description, image, brand, sku, price)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(name.trim(), slug, description, image, brand, sku.trim(), price);
      res.status(201).json({ id: result.lastInsertRowid, message: "Product created!" });
    } catch (error) {
      if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
        const field = error.message.includes("products.sku") ? "SKU" : "produktadress";
        return res.status(409).json({ error: `Det finns redan en produkt med samma ${field}.` });
      }
      console.error("Could not create product:", error);
      res.status(500).json({ error: "Kunde inte spara produkten." });
    }
  });

  // Unknown API routes must return JSON, never the React HTML fallback.
  app.use("/api", (req, res) => {
    res.status(404).json({ error: "API route not found" });
  });
  if (publicDemo) {
    app.use("/admin", (req, res) => res.status(404).send("Sidan hittades inte."));
  }
  app.use(express.static(frontendDir, { index: false }));
  app.get("/{*route}", (req, res, next) => {
    if (!req.accepts("html") || path.extname(req.path)) return next();
    res.sendFile(path.join(frontendDir, "index.html"));
  });
  return app;
}

const app = createApp();

if (require.main === module) {
  const config = getConfig();
  if (config.production && !fs.existsSync(path.join(__dirname, "../frontend/dist/index.html"))) {
    throw new Error("Frontend build missing. Run npm run build in frontend before starting production.");
  }
  app.listen(config.port, config.host, () => {
    console.log(`Wearhaus running at http://${config.host}:${config.port} (${config.publicDemo ? "read-only public demo" : "local admin enabled"})`);
  });
}

module.exports = app;
module.exports.createApp = createApp;
