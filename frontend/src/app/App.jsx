import { useEffect, useState } from "react";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import "../styles/workspace.css";
import api from "../services/api";
import WorkspaceLayout from "../components/layout/WorkspaceLayout";
import UsersPage from "../pages/users/UsersPage";
import NavigationMenusPage from "../pages/navigation-menus/NavigationMenusPage";
import ThemesPage from "../pages/themes/ThemesPage";
import PageContentPage from "../pages/page-content/PageContentPage";

const pages = {
  users: UsersPage,
  menus: NavigationMenusPage,
  themes: ThemesPage,
  content: PageContentPage,
};

const defaultCopy = {
  users: { title: "Users", eyebrow: "RESTAURANT ADMINISTRATION", description: "Keep account access tidy and up to date." },
  menus: { title: "Navigation menus", eyebrow: "WORKSPACE CONFIGURATION", description: "Control the links that shape your workspace." },
  themes: { title: "Color themes", eyebrow: "WORKSPACE CONFIGURATION", description: "Choose the colors used across your workspace." },
  content: { title: "Page content", eyebrow: "WORKSPACE CONFIGURATION", description: "Manage headings and descriptions across pages." },
};

function App() {
  const [activeView, setActiveView] = useState("users");
  const [menus, setMenus] = useState([]);
  const [themes, setThemes] = useState([]);
  const [content, setContent] = useState([]);
  const [connected, setConnected] = useState(false);
  const [userCount, setUserCount] = useState(0);

  async function loadLayoutData() {
    NProgress.start();
    try {
      const [menuResponse, themeResponse, contentResponse] = await Promise.all([
        api.get("/menus"),
        api.get("/themes"),
        api.get("/content"),
      ]);
      setMenus(menuResponse.data);
      setThemes(themeResponse.data);
      setContent(contentResponse.data);
      setConnected(true);
    } catch {
      setConnected(false);
    } finally {
      NProgress.done();
    }
  }

  useEffect(() => {
    NProgress.configure({ showSpinner: false, trickleSpeed: 120 });
    const request = window.setTimeout(loadLayoutData, 0);
    return () => window.clearTimeout(request);
  }, []);

  const activeTheme = themes.find((theme) => Number(theme.is_active) === 1);
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--brand", activeTheme?.primary_color || "#167D72");
    root.style.setProperty("--accent", activeTheme?.accent_color || "#D98E32");
    root.style.setProperty("--page", activeTheme?.surface_color || "#F3F6F2");
    root.style.setProperty("--ink", activeTheme?.text_color || "#243331");
  }, [activeTheme]);

  const currentContent = content.find((row) => row.page_key === activeView && Number(row.is_active) === 1);
  const PageComponent = pages[activeView] || UsersPage;
  const copy = currentContent || defaultCopy[activeView] || defaultCopy.users;
  const recordCount = activeView === "menus" ? menus.length : activeView === "themes" ? themes.length : activeView === "content" ? content.length : userCount;

  return (
    <WorkspaceLayout
      menus={menus}
      activeView={activeView}
      pageTitle={copy.title}
      pageEyebrow={copy.eyebrow}
      pageDescription={copy.description}
      recordCount={recordCount}
      connected={connected}
      onNavigate={setActiveView}
    >
      <PageComponent
        pageTitle={copy.title}
        pageDescription={copy.description}
        summaryNote={activeView === "themes" && activeTheme ? `Current theme: ${activeTheme.name}` : undefined}
        onMasterChange={loadLayoutData}
        onRecordCountChange={activeView === "users" ? setUserCount : undefined}
      />
    </WorkspaceLayout>
  );
}

export default App;