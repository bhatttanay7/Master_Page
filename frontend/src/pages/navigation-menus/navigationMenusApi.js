import api from "../../services/api";

// GET /api/menus
export async function getMenus() {
  const response = await api.get("/menus");
  return response.data;
}

// POST /api/menus
export async function createMenu(menu) {
  const response = await api.post("/menus", menu);
  return response.data;
}

// PUT /api/menus/:id
export async function updateMenu(id, menu) {
  const response = await api.put(`/menus/${id}`, menu);
  return response.data;
}

// DELETE /api/menus/:id
export async function deleteMenu(id) {
  const response = await api.delete(`/menus/${id}`);
  return response.data;
}
