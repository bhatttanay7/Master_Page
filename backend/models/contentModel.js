const db = require("../config/db");

const getAllContent = async () => {
  const { rows } = await db.query(
    "SELECT * FROM page_content_master ORDER BY page_key"
  );
  return rows;
};

const createContent = async ({ page_key, title, eyebrow, description, is_active }) => {
  const result = await db.query(
    `INSERT INTO page_content_master
      (page_key, title, eyebrow, description, is_active)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [page_key, title, eyebrow, description, is_active]
  );
  return result.rows[0].id;
};

const updateContent = async (id, { page_key, title, eyebrow, description, is_active }) => {
  const result = await db.query(
    `UPDATE page_content_master
     SET page_key = $1, title = $2, eyebrow = $3, description = $4, is_active = $5
     WHERE id = $6`,
    [page_key, title, eyebrow, description, is_active, id]
  );
  return result.rowCount;
};

const deleteContent = async (id) => {
  const result = await db.query(
    "DELETE FROM page_content_master WHERE id = $1",
    [id]
  );
  return result.rowCount;
};

module.exports = { getAllContent, createContent, updateContent, deleteContent };