import api from "../../services/api";

// GET /api/content
export async function getPageContent() {
  const response = await api.get("/content");
  return response.data;
}

// POST /api/content
export async function createPageContent(content) {
  const response = await api.post("/content", content);
  return response.data;
}

// PUT /api/content/:id
export async function updatePageContent(id, content) {
  const response = await api.put(`/content/${id}`, content);
  return response.data;
}

// DELETE /api/content/:id
export async function deletePageContent(id) {
  const response = await api.delete(`/content/${id}`);
  return response.data;
}
