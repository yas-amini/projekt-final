// db.js - Initializes products and hero items

// SQLite database library
const Database = require("better-sqlite3");
// Helps create safe file paths
const path = require("path");

// Create or open the SQLite database file
const db = new Database(process.env.DB_PATH || path.join(__dirname, "freaky_fashion.db"));

// Create the products table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    image TEXT,
    brand TEXT,
    sku TEXT UNIQUE,
    price INTEGER NOT NULL
  )
`);

// Seed the hero independently of the product count.
db.exec(`
  CREATE TABLE IF NOT EXISTS hero_items (
    id INTEGER PRIMARY KEY,
    image_url TEXT NOT NULL,
    cta_text TEXT NOT NULL
  );

  WITH headlines(text) AS (
    VALUES ('Ton i ton'), ('Mjuka kontraster'), ('Lager på lager'), ('Sand och sten')
  )
  INSERT INTO hero_items (image_url, cta_text)
  SELECT '/images/ton-i-ton.webp', text FROM headlines
  WHERE NOT EXISTS (SELECT 1 FROM hero_items);
`);

// Sample products used to seed the database
const products = [
  {
    "name": "Kritstrecksrandig kavaj",
    "slug": "kritstrecksrandig-kavaj",
    "description": "En svart kavaj med smala kritstreck, markerade axlar och rak silhuett. Bär den öppen över en vit t-shirt till ljus denim.",
    "image": "/images/kavaj.webp",
    "brand": "Wearhaus",
    "sku": "WH-01-001",
    "price": 1590
  },
  {
    "name": "Vit skjorta",
    "slug": "vit-skjorta",
    "description": "Rymlig skjorta med klassisk krage, dold knäppning och lediga ärmar. Vik upp ärmsluten och stoppa in skjortan löst i midjan.",
    "image": "/images/skjorta.webp",
    "brand": "Wearhaus",
    "sku": "WH-01-002",
    "price": 890
  },
  {
    "name": "Raka jeans",
    "slug": "raka-jeans",
    "description": "Mellanblå jeans med hög midja och raka ben. Den tvättade ytan ger en mjuk färgskiftning över låren.",
    "image": "/images/jeans.webp",
    "brand": "Wearhaus",
    "sku": "WH-01-003",
    "price": 1090
  },
  {
    "name": "Stickad polotröja",
    "slug": "stickad-polotroja",
    "description": "Kamelbrun tröja med hög, dubbelvikt krage och breda ribbstickade muddar. Den släta stickningen passar fint under en trenchcoat.",
    "image": "/images/polo.webp",
    "brand": "Wearhaus",
    "sku": "WH-01-004",
    "price": 1190
  },
  {
    "name": "Beige trenchcoat",
    "slug": "beige-trenchcoat",
    "description": "En sandfärgad trenchcoat med generös vidd, vida slag och remmar vid ärmsluten. Knyt skärpet i ryggen för ett öppet fall.",
    "image": "/images/trenchcoat.webp",
    "brand": "Wearhaus",
    "sku": "WH-01-005",
    "price": 2190
  },
  {
    "name": "Svart polotopp",
    "slug": "svart-polotopp",
    "description": "Svart långärmad topp med smal passform och mjuk polokrage. Ett tunt lager under kavajen eller till byxor med hög midja.",
    "image": "/images/svart-polo.webp",
    "brand": "Wearhaus",
    "sku": "WH-01-006",
    "price": 590
  },
  {
    "name": "Kort stickad tröja",
    "slug": "kort-stickad-troja",
    "description": "En kort, grovstickad tröja i varm mullvadston. Vida ärmar och en bred ribbstickad nederkant ger en rundad form.",
    "image": "/images/stickat.webp",
    "brand": "Wearhaus",
    "sku": "WH-01-007",
    "price": 990
  },
  {
    "name": "Vit t-shirt",
    "slug": "vit-t-shirt",
    "description": "En vit t-shirt med kort ärm och avslappnad passform. Den raka modellen faller ledigt över linningen på ett par jeans.",
    "image": "/images/t-shirt.webp",
    "brand": "Wearhaus",
    "sku": "WH-01-008",
    "price": 390
  }
];

// Check how many products already exist in the database
const existingCount = db
  .prepare("SELECT COUNT(*) as count FROM products")
  .get();

// Only seed database if it is empty
if (existingCount.count === 0) {
  // Insert products into database
  const insertProduct = db.prepare(`
    INSERT INTO products (name, slug, description, image, brand, sku, price)
    VALUES (@name, @slug, @description, @image, @brand, @sku, @price)
  `);

  // Group all product inserts into one transaction so they are faster and all succeed or fail together
  const insertMany = db.transaction((products) => {
    for (const product of products) {
      insertProduct.run(product);
    }
  });

  // Insert sample products
  insertMany(products);
  console.log("✅ Database seeded with " + products.length + " products!");
} else {
  // Skip seeding if products already exist
  console.log("ℹ️ Database already has " + existingCount.count + " products");
}

// Export the database so other files can use it
module.exports = db;
