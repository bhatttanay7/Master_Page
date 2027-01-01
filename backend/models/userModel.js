
const db = require("../config/db");

const getAllUsers = async () => {
  const result = await db.query("SELECT * FROM users_master ORDER BY id DESC");
  return result.rows;
};

const getUserById = async (id) => {
  const result = await db.query(
    "SELECT * FROM users_master WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
};

const createUser = async (username, email, is_active) => {
  const result = await db.query(
    `INSERT INTO users_master (username, email, is_active)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [username, email, is_active]
  );
  return result.rows[0].id;
};

const updateUser = async (id, username, email, is_active) => {
  const result = await db.query(
    `UPDATE users_master
     SET username = $1, email = $2, is_active = $3
     WHERE id = $4`,
    [username, email, is_active, id]
  );
  return result.rowCount;
};

const deleteUser = async (id) => {
  const result = await db.query(
    "DELETE FROM users_master WHERE id = $1",
    [id]
  );
  return result.rowCount;
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
