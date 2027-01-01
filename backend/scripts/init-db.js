const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { Pool } = require("pg");

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL must be configured.");

const ssl = process.env.PGSSL === "true" || process.env.DATABASE_SSL === "true"
  ? { rejectUnauthorized: false }
  : false;
const pool = new Pool({ connectionString, ssl });

async function initializeDatabase() {
  const migrationPath = path.join(__dirname, "..", "migrations", "001_dynamic_masters.sql");
  const migration = fs.readFileSync(migrationPath, "utf8");
  await pool.query(migration);
  const result = await pool.query(`
    SELECT COUNT(*)::int AS count
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name IN (
        'users_master',
        'navigation_menu_master',
        'theme_master',
        'page_content_master'
      )
  `);
  console.log(`Database initialized successfully. Master tables ready: ${result.rows[0].count}/4`);
}

initializeDatabase()
  .catch((error) => {
    console.error("Database initialization failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
