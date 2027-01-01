const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { Pool } = require("pg");

const sourceUrl = process.env.SOURCE_DATABASE_URL;
const targetUrl = process.env.TARGET_DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.DATABASE_URL;

if (!sourceUrl) throw new Error("SOURCE_DATABASE_URL must be configured with the local restro_db connection URL.");
if (!targetUrl) throw new Error("TARGET_DATABASE_URL or NEON_DATABASE_URL must be configured.");
if (sourceUrl === targetUrl) throw new Error("Source and target database URLs must be different.");

const sslFor = (url) => /sslmode=(require|verify-full)|\.neon\.tech/i.test(url)
  ? { rejectUnauthorized: false }
  : false;
const source = new Pool({ connectionString: sourceUrl, ssl: sslFor(sourceUrl) });
const target = new Pool({ connectionString: targetUrl, ssl: sslFor(targetUrl) });

const tables = [
  "users_master",
  "navigation_menu_master",
  "theme_master",
  "page_content_master",
];

async function transferDatabase() {
  const migrationPath = path.join(__dirname, "..", "migrations", "001_dynamic_masters.sql");
  const migration = fs.readFileSync(migrationPath, "utf8");
  const client = await target.connect();
  const transferred = [];
  try {
    await client.query("BEGIN");
    await client.query(migration);

    for (const table of tables) {
      const { rows } = await source.query(`SELECT * FROM ${table}`);
      await client.query(`TRUNCATE TABLE ${table} RESTART IDENTITY CASCADE`);
      if (rows.length) {
        const columns = Object.keys(rows[0]);
        const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
        for (const row of rows) {
          await client.query(
            `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders})`,
            columns.map((column) => row[column]),
          );
        }
        await client.query(
          `SELECT setval(pg_get_serial_sequence($1, 'id'), COALESCE(MAX(id), 1), MAX(id) IS NOT NULL) FROM ${table}`,
          [table],
        );
      }
      transferred.push({ table, count: rows.length });
    }

    await client.query("COMMIT");
    for (const { table, count } of transferred) {
      console.log(`Transferred ${count} rows to ${table}`);
    }
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

transferDatabase()
  .catch((error) => {
    console.error("Database transfer failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await source.end();
    await target.end();
  });
