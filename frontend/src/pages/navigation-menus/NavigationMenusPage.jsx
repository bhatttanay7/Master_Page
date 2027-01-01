import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import NProgress from "nprogress";
import Swal from "sweetalert2";
import { getIcon } from "../../services/icons";
import { createMenu, deleteMenu, getMenus, updateMenu } from "./navigationMenusApi";

const emptyForm = { label: "", icon: "PanelsTopLeft", location: "sidebar", route: "users", sort_order: 1, is_active: 1 };
const pages = [["users", "Users"], ["menus", "Menu master"], ["themes", "Theme master"], ["content", "Content master"]];
const iconNames = ["Users", "PanelsTopLeft", "Palette", "FileText", "CircleHelp"];

function NavigationMenusPage({ pageTitle, onMasterChange }) {
  const [menus, setMenus] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // GET: load the menu rows shown in this page's table.
  const loadMenus = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    NProgress.start();
    try {
      setMenus(await getMenus());
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not load menu items.");
    } finally {
      setLoading(false);
      NProgress.done();
    }
  }, []);

  useEffect(() => {
    const request = window.setTimeout(() => loadMenus(), 0);
    return () => window.clearTimeout(request);
  }, [loadMenus]);

  const filteredMenus = useMemo(() => {
    const search = searchText.toLowerCase();
    return menus.filter((menu) => Object.values(menu).some((value) => String(value).toLowerCase().includes(search)));
  }, [menus, searchText]);

  function openAddForm() {
    setEditingMenu(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  }

  function openEditForm(menu) {
    setEditingMenu(menu);
    setForm({ ...menu, sort_order: Number(menu.sort_order), is_active: Number(menu.is_active) });
    setFormOpen(true);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: ["sort_order", "is_active"].includes(name) ? Number(value) : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const isEditing = Boolean(editingMenu);
    setSaving(true);
    NProgress.start();
    try {
      if (isEditing) await updateMenu(editingMenu.id, form);
      else await createMenu(form);
      setFormOpen(false);
      await Promise.all([loadMenus(), onMasterChange()]);
      await Swal.fire({ icon: "success", title: isEditing ? "Menu item updated" : "Menu item created", timer: 1300, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({ icon: "error", title: "Could not save menu item", text: error.response?.data?.message || error.message });
    } finally {
      setSaving(false);
      NProgress.done();
    }
  }

  async function handleDelete(menu) {
    const answer = await Swal.fire({ icon: "warning", title: "Delete this menu item?", text: `"${menu.label}" will be permanently removed.`, showCancelButton: true, confirmButtonText: "Delete", confirmButtonColor: "#bd5145", cancelButtonText: "Keep item" });
    if (!answer.isConfirmed) return;
    NProgress.start();
    try {
      await deleteMenu(menu.id);
      await Promise.all([loadMenus(), onMasterChange()]);
      await Swal.fire({ icon: "success", title: "Menu item deleted", timer: 1200, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({ icon: "error", title: "Could not delete menu item", text: error.response?.data?.message || error.message });
    } finally {
      NProgress.done();
    }
  }

  const activeMenus = menus.filter((menu) => Number(menu.is_active) === 1).length;

  return (
    <>
      <section className="summary-strip">
        <div><span className="summary-icon">{getIcon("Layers3")}</span><span>All menu items</span><strong>{menus.length}</strong></div>
        <div><span className="summary-icon is-green">{getIcon("CircleCheck")}</span><span>Active</span><strong>{activeMenus}</strong></div>
        <div className="summary-note">Active rows appear in their selected layout location</div>
      </section>

      <section className="data-panel">
        <div className="panel-heading"><div><h2>Navigation items</h2><p>Choose which links appear in the sidebar, topbar, and footer.</p></div><button className="primary-button" onClick={openAddForm}><Plus size={17} />Add menu item</button></div>
        <div className="table-tools"><label className="search-field"><Search size={17} /><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder={`Search ${pageTitle.toLowerCase()}...`} /></label><button className="refresh-button" onClick={loadMenus} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""} />Refresh</button></div>
        {errorMessage && <div className="error-banner"><span>{errorMessage}</span><button onClick={loadMenus}>Retry</button></div>}
        <div className="table-scroll">
          <table><thead><tr><th className="number-column">ID</th><th>MENU ITEM</th><th>PLACEMENT</th><th>PAGE</th><th>ORDER</th><th>STATUS</th><th className="action-column">ACTIONS</th></tr></thead>
            <tbody>{loading ? <tr><td className="empty-row" colSpan="7">Loading menu items...</td></tr> : filteredMenus.length === 0 ? <tr><td className="empty-row" colSpan="7">{searchText ? "No matching menu items." : "No menu items yet. Add the first item."}</td></tr> : filteredMenus.map((menu) => (
              <tr key={menu.id}><td className="record-id">#{String(menu.id).padStart(3, "0")}</td><td><div className="identity-cell">{getIcon(menu.icon)}<strong>{menu.label}</strong></div></td><td className="location-label">{menu.location}</td><td>{menu.route}</td><td>{menu.sort_order}</td><td><span className={`status-badge ${Number(menu.is_active) === 1 ? "status-on" : "status-off"}`}><i />{Number(menu.is_active) === 1 ? "Active" : "Inactive"}</span></td><td><div className="row-actions"><button title="Edit menu item" aria-label={`Edit ${menu.label}`} onClick={() => openEditForm(menu)}><Pencil size={16} /></button><button className="delete-action" title="Delete menu item" aria-label={`Delete ${menu.label}`} onClick={() => handleDelete(menu)}><Trash2 size={16} /></button></div></td></tr>
            ))}</tbody>
          </table>
        </div>
        <div className="panel-footer"><span>Showing {filteredMenus.length} of {menus.length} menu items</span><span>Live data · MySQL</span></div>
      </section>

      {formOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setFormOpen(false); }}>
        <section className="edit-modal" role="dialog" aria-modal="true" aria-labelledby="menu-form-title">
          <div className="modal-top"><div><span className="overline">NAVIGATION MENU MASTER</span><h2 id="menu-form-title">{editingMenu ? "Edit menu item" : "Add menu item"}</h2></div><button className="close-button" onClick={() => setFormOpen(false)} aria-label="Close dialog"><X size={19} /></button></div>
          <form className="master-form" onSubmit={handleSubmit}>
            <label className="form-field"><span>Label</span><input name="label" value={form.label} onChange={handleInputChange} required maxLength={100} /></label>
            <label className="form-field"><span>Icon</span><select name="icon" value={form.icon} onChange={handleInputChange}>{iconNames.map((name) => <option key={name}>{name}</option>)}</select></label>
            <label className="form-field"><span>Placement</span><select name="location" value={form.location} onChange={handleInputChange}><option value="sidebar">Sidebar</option><option value="topbar">Topbar</option><option value="footer">Footer</option></select></label>
            <label className="form-field"><span>Page</span><select name="route" value={form.route} onChange={handleInputChange}>{pages.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <label className="form-field"><span>Display order</span><input name="sort_order" type="number" min="0" value={form.sort_order} onChange={handleInputChange} required /></label>
            <label className="form-field"><span>Status</span><select name="is_active" value={form.is_active} onChange={handleInputChange}><option value={1}>Active</option><option value={0}>Inactive</option></select></label>
            <div className="form-actions"><button type="button" className="cancel-button" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : editingMenu ? "Save changes" : "Create menu item"}</button></div>
          </form>
        </section>
      </div>}
    </>
  );
}

export default NavigationMenusPage;
