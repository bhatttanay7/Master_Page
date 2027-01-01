import api from "../../services/api";

// GET /api/users
export async function getUsers() {
  const response = await api.get("/users");
  return response.data;
}

// POST /api/users
export async function createUser(user) {
  const response = await api.post("/users", user);
  return response.data;
}

// PUT /api/users/:id
export async function updateUser(id, user) {
  const response = await api.put(`/users/${id}`, user);
  return response.data;
}

// DELETE /api/users/:id
export async function deleteUser(id) {
  const response = await api.delete(`/users/${id}`);
  return response.data;
}
