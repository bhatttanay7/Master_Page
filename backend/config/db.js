
require("dotenv").config();
const { Pool } = require("pg");

const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  ssl: process.env.PGSSL === "true" || process.env.DATABASE_SSL === "true"
    ? { rejectUnauthorized: false }
    : false,
});

db.connect((err, client, release) => {
  if (err) {
    console.error("PostgreSQL connection failed:", err.message);
    return;
  }

  console.log("PostgreSQL connected successfully!");
  release();
});

module.exports = db;
