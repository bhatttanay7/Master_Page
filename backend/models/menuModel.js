const db = require("../config/db");

const getAllMenus = async () => {
  const { rows } = await db.query(
    "SELECT * FROM navigation_menu_master ORDER BY location, sort_order, id"
  );
  return rows;
};

const createMenu = async ({ label, icon, location, route, sort_order, is_active }) => {
  const result = await db.query(
    `INSERT INTO navigation_menu_master
      (label, icon, location, route, sort_order, is_active)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [label, icon, location, route, sort_order, is_active]
  );
  return result.rows[0].id;
};

const updateMenu = async (id, { label, icon, location, route, sort_order, is_active }) => {
  const result = await db.query(
    `UPDATE navigation_menu_master
     SET label = $1, icon = $2, location = $3, route = $4, sort_order = $5, is_active = $6
     WHERE id = $7`,
    [label, icon, location, route, sort_order, is_active, id]
  );
  return result.rowCount;
};

const deleteMenu = async (id) => {
  const result = await db.query(
    "DELETE FROM navigation_menu_master WHERE id = $1",
    [id]
  );
  return result.rowCount;
};

module.exports = { getAllMenus, createMenu, updateMenu, deleteMenu };