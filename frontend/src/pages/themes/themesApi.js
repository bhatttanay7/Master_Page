import api from "../../services/api";

// GET /api/themes
export async function getThemes() {
  const response = await api.get("/themes");
  return response.data;
}

// POST /api/themes
export async function createTheme(theme) {
  const response = await api.post("/themes", theme);
  return response.data;
}

// PUT /api/themes/:id
export async function updateTheme(id, theme) {
  const response = await api.put(`/themes/${id}`, theme);
  return response.data;
}

// DELETE /api/themes/:id
export async function deleteTheme(id) {
  const response = await api.delete(`/themes/${id}`);
  return response.data;
}
