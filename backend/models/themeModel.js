const db = require("../config/db");

const getAllThemes = async () => {
  const { rows } = await db.query(
    "SELECT * FROM theme_master ORDER BY is_active DESC, id DESC"
  );
  return rows;
};

const createTheme = async ({ name, primary_color, accent_color, surface_color, text_color, is_active }) => {
  const connection = await db.connect();
  try {
    await connection.query("BEGIN");
    if (is_active) {
      await connection.query("UPDATE theme_master SET is_active = 0");
    }
    const result = await connection.query(
      `INSERT INTO theme_master
        (name, primary_color, accent_color, surface_color, text_color, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [name, primary_color, accent_color, surface_color, text_color, is_active]
    );
    await connection.query("COMMIT");
    return result.rows[0].id;
  } catch (error) {
    await connection.query("ROLLBACK");
    throw error;
  } finally {
    connection.release();
  }
};

const updateTheme = async (id, { name, primary_color, accent_color, surface_color, text_color, is_active }) => {
  const connection = await db.connect();
  try {
    await connection.query("BEGIN");
    if (is_active) {
      await connection.query("UPDATE theme_master SET is_active = 0 WHERE id <> $1", [id]);
    }
    const result = await connection.query(
      `UPDATE theme_master
       SET name = $1, primary_color = $2, accent_color = $3, surface_color = $4,
           text_color = $5, is_active = $6
       WHERE id = $7`,
      [name, primary_color, accent_color, surface_color, text_color, is_active, id]
    );
    await connection.query("COMMIT");
    return result.rowCount;
  } catch (error) {
    await connection.query("ROLLBACK");
    throw error;
  } finally {
    connection.release();
  }
};

const deleteTheme = async (id) => {
  const result = await db.query("DELETE FROM theme_master WHERE id = $1", [id]);
  return result.rowCount;
};

module.exports = { getAllThemes, createTheme, updateTheme, deleteTheme };