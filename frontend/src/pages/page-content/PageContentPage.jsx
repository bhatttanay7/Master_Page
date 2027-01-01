import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import NProgress from "nprogress";
import Swal from "sweetalert2";
import { createPageContent, deletePageContent, getPageContent, updatePageContent } from "./pageContentApi";

const emptyForm = { page_key: "users", title: "", eyebrow: "", description: "", is_active: 1 };
const pages = [["users", "Users"], ["menus", "Menu master"], ["themes", "Theme master"], ["content", "Content master"]];

function PageContentPage({ pageTitle, onMasterChange }) {
  const [contentRows, setContentRows] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // GET: load the editable page titles and descriptions.
  const loadPageContent = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    NProgress.start();
    try {
      setContentRows(await getPageContent());
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not load page content.");
    } finally {
      setLoading(false);
      NProgress.done();
    }
  }, []);

  useEffect(() => {
    const request = window.setTimeout(() => loadPageContent(), 0);
    return () => window.clearTimeout(request);
  }, [loadPageContent]);

  const filteredContent = useMemo(() => {
    const search = searchText.toLowerCase();
    return contentRows.filter((content) => Object.values(content).some((value) => String(value).toLowerCase().includes(search)));
  }, [contentRows, searchText]);

  function openAddForm() {
    setEditingContent(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  }

  function openEditForm(content) {
    setEditingContent(content);
    setForm({ ...content, is_active: Number(content.is_active) });
    setFormOpen(true);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: name === "is_active" ? Number(value) : value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const isEditing = Boolean(editingContent);
    setSaving(true);
    NProgress.start();
    try {
      if (isEditing) await updatePageContent(editingContent.id, form);
      else await createPageContent(form);
      setFormOpen(false);
      await Promise.all([loadPageContent(), onMasterChange()]);
      await Swal.fire({ icon: "success", title: isEditing ? "Page content updated" : "Page content created", timer: 1300, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({ icon: "error", title: "Could not save page content", text: error.response?.data?.message || error.message });
    } finally {
      setSaving(false);
      NProgress.done();
    }
  }

  async function handleDelete(content) {
    const answer = await Swal.fire({ icon: "warning", title: "Delete this page content?", text: `"${content.title}" will be permanently removed.`, showCancelButton: true, confirmButtonText: "Delete", confirmButtonColor: "#bd5145", cancelButtonText: "Keep content" });
    if (!answer.isConfirmed) return;
    NProgress.start();
    try {
      await deletePageContent(content.id);
      await Promise.all([loadPageContent(), onMasterChange()]);
      await Swal.fire({ icon: "success", title: "Page content deleted", timer: 1200, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({ icon: "error", title: "Could not delete page content", text: error.response?.data?.message || error.message });
    } finally {
      NProgress.done();
    }
  }

  const activeRows = contentRows.filter((content) => Number(content.is_active) === 1).length;

  return (
    <>
      <section className="summary-strip">
        <div><span className="summary-icon">{contentRows.length}</span><span>Pages configured</span><strong>{contentRows.length}</strong></div>
        <div><span className="summary-icon is-green">{activeRows}</span><span>Active content</span><strong>{activeRows}</strong></div>
        <div className="summary-note">Active rows supply each page's title and description</div>
      </section>

      <section className="data-panel">
        <div className="panel-heading"><div><h2>Page headings and descriptions</h2><p>Change the title and supporting copy shown at the top of each page.</p></div><button className="primary-button" onClick={openAddForm}><Plus size={17} />Add page content</button></div>
        <div className="table-tools"><label className="search-field"><Search size={17} /><input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder={`Search ${pageTitle.toLowerCase()}...`} /></label><button className="refresh-button" onClick={loadPageContent} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""} />Refresh</button></div>
        {errorMessage && <div className="error-banner"><span>{errorMessage}</span><button onClick={loadPageContent}>Retry</button></div>}
        <div className="table-scroll">
          <table><thead><tr><th className="number-column">ID</th><th>PAGE</th><th>TITLE</th><th>SECTION LABEL</th><th>DESCRIPTION</th><th>STATUS</th><th className="action-column">ACTIONS</th></tr></thead>
            <tbody>{loading ? <tr><td className="empty-row" colSpan="7">Loading page content...</td></tr> : filteredContent.length === 0 ? <tr><td className="empty-row" colSpan="7">{searchText ? "No matching pages." : "No page content yet. Add the first page."}</td></tr> : filteredContent.map((content) => (
              <tr key={content.id}><td className="record-id">#{String(content.id).padStart(3, "0")}</td><td className="location-label">{content.page_key}</td><td><strong>{content.title}</strong></td><td>{content.eyebrow}</td><td>{content.description}</td><td><span className={`status-badge ${Number(content.is_active) === 1 ? "status-on" : "status-off"}`}><i />{Number(content.is_active) === 1 ? "Active" : "Inactive"}</span></td><td><div className="row-actions"><button title="Edit page content" aria-label={`Edit ${content.title}`} onClick={() => openEditForm(content)}><Pencil size={16} /></button><button className="delete-action" title="Delete page content" aria-label={`Delete ${content.title}`} onClick={() => handleDelete(content)}><Trash2 size={16} /></button></div></td></tr>
            ))}</tbody>
          </table>
        </div>
        <div className="panel-footer"><span>Showing {filteredContent.length} of {contentRows.length} pages</span><span>Live data · MySQL</span></div>
      </section>

      {formOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setFormOpen(false); }}>
        <section className="edit-modal" role="dialog" aria-modal="true" aria-labelledby="content-form-title">
          <div className="modal-top"><div><span className="overline">PAGE CONTENT MASTER</span><h2 id="content-form-title">{editingContent ? "Edit page content" : "Add page content"}</h2></div><button className="close-button" onClick={() => setFormOpen(false)} aria-label="Close dialog"><X size={19} /></button></div>
          <form className="master-form" onSubmit={handleSubmit}>
            <label className="form-field"><span>Page</span><select name="page_key" value={form.page_key} onChange={handleInputChange}>{pages.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <label className="form-field"><span>Page title</span><input name="title" value={form.title} onChange={handleInputChange} required maxLength={120} /></label>
            <label className="form-field"><span>Section label</span><input name="eyebrow" value={form.eyebrow} onChange={handleInputChange} required maxLength={120} /></label>
            <label className="form-field"><span>Description</span><input name="description" value={form.description} onChange={handleInputChange} required maxLength={255} /></label>
            <label className="form-field"><span>Status</span><select name="is_active" value={form.is_active} onChange={handleInputChange}><option value={1}>Active</option><option value={0}>Inactive</option></select></label>
            <div className="form-actions"><button type="button" className="cancel-button" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</button><button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving..." : editingContent ? "Save changes" : "Create page content"}</button></div>
          </form>
        </section>
      </div>}
    </>
  );
}

export default PageContentPage;
