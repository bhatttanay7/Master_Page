import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleCheck, Layers3, Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import NProgress from "nprogress";
import Swal from "sweetalert2";
import { createUser, deleteUser, getUsers, updateUser } from "./usersApi";

const emptyForm = { username: "", email: "", is_active: 1 };

function UsersPage({ pageTitle, onRecordCountChange }) {
  const [users, setUsers] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Load users when this page opens. Refresh uses the same function.
  const loadUsers = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    NProgress.start();
    try {
      const usersFromApi = await getUsers();
      setUsers(usersFromApi);
      onRecordCountChange(usersFromApi.length);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not load users. Check the API connection.");
    } finally {
      setLoading(false);
      NProgress.done();
    }
  }, [onRecordCountChange]);

  useEffect(() => {
    const request = window.setTimeout(() => loadUsers(), 0);
    return () => window.clearTimeout(request);
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const search = searchText.toLowerCase();
    return users.filter((user) =>
      user.username.toLowerCase().includes(search) || user.email.toLowerCase().includes(search),
    );
  }, [searchText, users]);

  function openAddForm() {
    setEditingUser(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  }

  function openEditForm(user) {
    setEditingUser(user);
    setForm({ username: user.username, email: user.email, is_active: Number(user.is_active) });
    setFormOpen(true);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: name === "is_active" ? Number(value) : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const isEditing = Boolean(editingUser);
    setSaving(true);
    NProgress.start();

    try {
      if (isEditing) {
        await updateUser(editingUser.id, form);
      } else {
        await createUser(form);
      }

      setFormOpen(false);
      await loadUsers();
      await Swal.fire({
        icon: "success",
        title: isEditing ? "User updated" : "User created",
        timer: 1300,
        showConfirmButton: false,
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Could not save user",
        text: error.response?.data?.message || error.message,
      });
    } finally {
      setSaving(false);
      NProgress.done();
    }
  }

  async function handleDelete(user) {
    const answer = await Swal.fire({
      icon: "warning",
      title: "Delete this user?",
      text: `"${user.username}" will be permanently removed.`,
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#bd5145",
      cancelButtonText: "Keep user",
    });
    if (!answer.isConfirmed) return;

    try {
      NProgress.start();
      await deleteUser(user.id);
      await loadUsers();
      await Swal.fire({ icon: "success", title: "User deleted", timer: 1200, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Could not delete user",
        text: error.response?.data?.message || error.message,
      });
    } finally {
      NProgress.done();
    }
  }

  const activeUsers = users.filter((user) => Number(user.is_active) === 1).length;

  return (
    <>
      <section className="summary-strip">
        <div><span className="summary-icon"><Layers3 size={18} /></span><span>All users</span><strong>{users.length}</strong></div>
        <div><span className="summary-icon is-green"><CircleCheck size={18} /></span><span>Active users</span><strong>{activeUsers}</strong></div>
        <div className="summary-note">User accounts are stored in users_master</div>
      </section>

      <section className="data-panel">
        <div className="panel-heading">
          <div><h2>User directory</h2><p>Account records stored in your database.</p></div>
          <button className="primary-button" onClick={openAddForm}><Plus size={17} />Add user</button>
        </div>

        <div className="table-tools">
          <label className="search-field"><Search size={17} /><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder={`Search ${pageTitle.toLowerCase()}...`} /></label>
          <button className="refresh-button" onClick={loadUsers} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""} />Refresh</button>
        </div>

        {errorMessage && <div className="error-banner"><span>{errorMessage}</span><button onClick={loadUsers}>Retry</button></div>}

        <div className="table-scroll">
          <table>
            <thead><tr><th className="number-column">ID</th><th>USER</th><th>EMAIL</th><th>STATUS</th><th className="action-column">ACTIONS</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td className="empty-row" colSpan="5">Loading users...</td></tr>
              ) : filteredUsers.length === 0 ? (
                <tr><td className="empty-row" colSpan="5">{searchText ? "No matching users." : "No users yet. Add the first user."}</td></tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="record-id">#{String(user.id).padStart(3, "0")}</td>
                  <td><div className="identity-cell"><span className="initial">{user.username[0]?.toUpperCase()}</span><strong>{user.username}</strong></div></td>
                  <td>{user.email}</td>
                  <td><span className={`status-badge ${Number(user.is_active) === 1 ? "status-on" : "status-off"}`}><i />{Number(user.is_active) === 1 ? "Active" : "Inactive"}</span></td>
                  <td><div className="row-actions"><button title="Edit user" aria-label={`Edit ${user.username}`} onClick={() => openEditForm(user)}><Pencil size={16} /></button><button className="delete-action" title="Delete user" aria-label={`Delete ${user.username}`} onClick={() => handleDelete(user)}><Trash2 size={16} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel-footer"><span>Showing {filteredUsers.length} of {users.length} users</span><span>Live data · MySQL</span></div>
      </section>

      {formOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setFormOpen(false); }}>
          <section className="edit-modal" role="dialog" aria-modal="true" aria-labelledby="user-form-title">
            <div className="modal-top"><div><span className="overline">USER MASTER</span><h2 id="user-form-title">{editingUser ? "Edit user" : "Add user"}</h2></div><button className="close-button" onClick={() => setFormOpen(false)} aria-label="Close dialog"><X size={19} /></button></div>
            <form className="master-form" onSubmit={handleSubmit}>
              <label className="form-field"><span>Username</span><input name="username" value={form.username} onChange={handleInputChange} required maxLength={255} /></label>
              <label className="form-field"><span>Email address</span><input name="email" type="email" value={form.email} onChange={handleInputChange} required maxLength={255} /></label>
              <label className="form-field"><span>Status</span><select name="is_active" value={form.is_active} onChange={handleInputChange}><option value={1}>Active</option><option value={0}>Inactive</option></select></label>
              <div className="form-actions"><button type="button" className="cancel-button" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : editingUser ? "Save changes" : "Create user"}</button></div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

export default UsersPage;
