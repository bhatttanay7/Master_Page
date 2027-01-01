import { ChevronRight, MoreHorizontal, Soup } from "lucide-react";
import { getIcon } from "../../services/icons";

const supportedPages = new Set(["users", "menus", "themes", "content"]);

function WorkspaceLayout({ menus, activeView, pageTitle, pageDescription, pageEyebrow, recordCount, connected, onNavigate, children }) {
  const pageMenus = menus.filter((item) => Number(item.is_active) === 1 && supportedPages.has(item.route));

  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark"><Soup size={21} /></div>
          <div><strong>Restro</strong><span>CONTROL ROOM</span></div>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {pageMenus.filter((item) => item.location === "sidebar").map((item) => (
            <button
              key={item.id}
              className={`nav-link ${activeView === item.route ? "selected" : ""}`}
              onClick={() => onNavigate(item.route)}
            >
              {getIcon(item.icon)}<span>{item.label}</span>{getIcon("ChevronRight", 15, "nav-chevron")}
            </button>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="operator">
          <div className="operator-avatar">A</div>
          <div><strong>Administrator</strong><span>System manager</span></div>
          <MoreHorizontal size={18} />
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="crumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{pageTitle}</strong></div>
          <div className="topbar-actions">
            {pageMenus.filter((item) => item.location === "topbar").map((item) => (
              <button
                key={item.id}
                className={`top-link ${activeView === item.route ? "top-link-active" : ""}`}
                onClick={() => onNavigate(item.route)}
              >
                {getIcon(item.icon, 16)}{item.label}
              </button>
            ))}
            <span className={`connection ${connected ? "" : "connection-offline"}`}>
              <i />{connected ? "Connected" : "Offline"}
            </span>
          </div>
        </header>

        <main className="content">
          <section className="page-intro">
            <div>
              <span className="overline">{pageEyebrow}</span>
              <h1>{pageTitle}</h1>
              <p>{pageDescription}</p>
            </div>
            <div className="intro-art">
              {getIcon(activeView === "users" ? "Users" : activeView === "menus" ? "PanelsTopLeft" : activeView === "content" ? "FileText" : "Palette", 29)}
              <span>{String(recordCount).padStart(2, "0")}</span>
            </div>
          </section>

          {children}

          <footer className="page-footer">
            <span>RESTRO ADMIN</span>
            <div>{pageMenus.filter((item) => item.location === "footer").map((item) => (
              <button key={item.id} onClick={() => onNavigate(item.route)}>{item.label}</button>
            ))}</div>
            <span>Built for your workspace</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default WorkspaceLayout;