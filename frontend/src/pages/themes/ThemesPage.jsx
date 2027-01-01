import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import NProgress from "nprogress";
import Swal from "sweetalert2";
import { createTheme, deleteTheme, getThemes, updateTheme } from "./themesApi";

const emptyForm = { name: "", primary_color: "#167D72", accent_color: "#D98E32", surface_color: "#F3F6F2", text_color: "#243331", is_active: 0 };

function ThemesPage({ pageTitle, onMasterChange }) {
  const [themes, setThemes] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTheme, setEditingTheme] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // GET: load the saved palettes for this page.
  const loadThemes = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    NProgress.start();
    try {
      setThemes(await getThemes());
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not load themes.");
    } finally {
      setLoading(false);
      NProgress.done();
    }
  }, []);

  useEffect(() => {
    const request = window.setTimeout(() => loadThemes(), 0);
    return () => window.clearTimeout(request);
  }, [loadThemes]);

  const filteredThemes = useMemo(() => {
    const search = searchText.toLowerCase();
    return themes.filter((theme) => Object.values(theme).some((value) => String(value).toLowerCase().includes(search)));
  }, [searchText, themes]);

  function openAddForm() {
    setEditingTheme(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  }

  function openEditForm(theme) {
    setEditingTheme(theme);
    setForm({ ...theme, is_active: Number(theme.is_active) });
    setFormOpen(true);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: name === "is_active" ? Number(value) : value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const isEditing = Boolean(editingTheme);
    setSaving(true);
    NProgress.start();
    try {
      if (isEditing) await updateTheme(editingTheme.id, form);
      else await createTheme(form);
      setFormOpen(false);
      await Promise.all([loadThemes(), onMasterChange()]);
      await Swal.fire({ icon: "success", title: isEditing ? "Theme updated" : "Theme created", timer: 1300, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({ icon: "error", title: "Could not save theme", text: error.response?.data?.message || error.message });
    } finally {
      setSaving(false);
      NProgress.done();
    }
  }

  async function handleDelete(theme) {
    const answer = await Swal.fire({ icon: "warning", title: "Delete this theme?", text: `"${theme.name}" will be permanently removed.`, showCancelButton: true, confirmButtonText: "Delete", confirmButtonColor: "#bd5145", cancelButtonText: "Keep theme" });
    if (!answer.isConfirmed) return;
    NProgress.start();
    try {
      await deleteTheme(theme.id);
      await Promise.all([loadThemes(), onMasterChange()]);
      await Swal.fire({ icon: "success", title: "Theme deleted", timer: 1200, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({ icon: "error", title: "Could not delete theme", text: error.response?.data?.message || error.message });
    } finally {
      NProgress.done();
    }
  }

  const activeTheme = themes.find((theme) => Number(theme.is_active) === 1);

  return (
    <>
      <section className="summary-strip">
        <div><span className="summary-icon">{themes.length}</span><span>Saved themes</span><strong>{themes.length}</strong></div>
        <div><span className="summary-icon is-green">{activeTheme ? <Check size={18} /> : "—"}</span><span>Applied</span><strong>{activeTheme ? 1 : 0}</strong></div>
        <div className="summary-note">{activeTheme ? `Current theme: ${activeTheme.name}` : "Default workspace colors are active"}</div>
      </section>

      <section className="data-panel">
        <div className="panel-heading"><div><h2>Available themes</h2><p>Apply a theme to change the workspace colors.</p></div><button className="primary-button" onClick={openAddForm}><Plus size={17} />Add theme</button></div>
        <div className="table-tools"><label className="search-field"><Search size={17} /><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder={`Search ${pageTitle.toLowerCase()}...`} /></label><button className="refresh-button" onClick={loadThemes} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""} />Refresh</button></div>
        {errorMessage && <div className="error-banner"><span>{errorMessage}</span><button onClick={loadThemes}>Retry</button></div>}
        <div className="table-scroll">
          <table><thead><tr><th className="number-column">ID</th><th>THEME</th><th>PRIMARY</th><th>ACCENT</th><th>STATUS</th><th className="action-column">ACTIONS</th></tr></thead>
            <tbody>{loading ? <tr><td className="empty-row" colSpan="6">Loading themes...</td></tr> : filteredThemes.length === 0 ? <tr><td className="empty-row" colSpan="6">{searchText ? "No matching themes." : "No themes yet. Add the first theme."}</td></tr> : filteredThemes.map((theme) => (
              <tr key={theme.id}><td className="record-id">#{String(theme.id).padStart(3, "0")}</td><td><div className="theme-cell"><span className="swatches">{[theme.primary_color, theme.accent_color, theme.surface_color].map((color) => <i key={color} style={{ backgroundColor: color }} />)}</span><strong>{theme.name}</strong></div></td><td><span className="color-value"><i style={{ backgroundColor: theme.primary_color }} />{theme.primary_color}</span></td><td><span className="color-value"><i style={{ backgroundColor: theme.accent_color }} />{theme.accent_color}</span></td><td>{Number(theme.is_active) === 1 ? <span className="applied-label"><Check size={14} /> Applied</span> : <span className="status-badge status-off"><i />Inactive</span>}</td><td><div className="row-actions"><button title="Edit theme" aria-label={`Edit ${theme.name}`} onClick={() => openEditForm(theme)}><Pencil size={16} /></button><button className="delete-action" title="Delete theme" aria-label={`Delete ${theme.name}`} onClick={() => handleDelete(theme)}><Trash2 size={16} /></button></div></td></tr>
            ))}</tbody>
          </table>
        </div>
        <div className="panel-footer"><span>Showing {filteredThemes.length} of {themes.length} themes</span><span>Live data · PostgreSQL</span></div>
      </section>

      {formOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setFormOpen(false); }}>
        <section className="edit-modal" role="dialog" aria-modal="true" aria-labelledby="theme-form-title">
          <div className="modal-top"><div><span className="overline">THEME MASTER</span><h2 id="theme-form-title">{editingTheme ? "Edit theme" : "Add theme"}</h2></div><button className="close-button" onClick={() => setFormOpen(false)} aria-label="Close dialog"><X size={19} /></button></div>
          <form className="master-form" onSubmit={handleSubmit}>
            <label className="form-field"><span>Theme name</span><input name="name" value={form.name} onChange={handleInputChange} required maxLength={100} /></label>
            <label className="form-field"><span>Primary color</span><input name="primary_color" type="color" value={form.primary_color} onChange={handleInputChange} /></label>
            <label className="form-field"><span>Accent color</span><input name="accent_color" type="color" value={form.accent_color} onChange={handleInputChange} /></label>
            <label className="form-field"><span>Page background</span><input name="surface_color" type="color" value={form.surface_color} onChange={handleInputChange} /></label>
            <label className="form-field"><span>Text color</span><input name="text_color" type="color" value={form.text_color} onChange={handleInputChange} /></label>
            <label className="form-field"><span>Apply theme</span><select name="is_active" value={form.is_active} onChange={handleInputChange}><option value={1}>Apply this theme</option><option value={0}>Keep inactive</option></select></label>
            <div className="form-actions"><button type="button" className="cancel-button" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : editingTheme ? "Save changes" : "Create theme"}</button></div>
          </form>
        </section>
      </div>}
    </>
  );
}

export default ThemesPage;
