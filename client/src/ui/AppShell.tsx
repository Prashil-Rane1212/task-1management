import { Link } from "@tanstack/react-router";
import { LayoutDashboard, ListChecks, Plus, Search, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setActiveTaskFilters } from "../api";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveTaskFilters({ search: search.trim() });
      void queryClient.invalidateQueries({ queryKey: ["tasks"] });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search, queryClient]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand"><span className="brand-mark"><Sparkles size={17} /></span>taskflow<span className="brand-dot">.</span></Link>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-card"><span className="workspace-icon">S</span><span><b>Studio North</b><small>Free plan</small></span><span className="chevron">⌄</span></div>
        <div className="nav-label">MENU</div>
        <Link to="/" className="nav-item" activeProps={{ className: "nav-item active" }}><LayoutDashboard size={17} /> Overview</Link>
        <Link to="/" className="nav-item" activeProps={{ className: "nav-item active" }}><ListChecks size={17} /> My tasks</Link>
        <div className="sidebar-bottom">
          <div className="tip-card"><div className="tip-icon"><Sparkles size={15} /></div><b>Make room for focus</b><p>Keep your team aligned and the important work moving.</p></div>
          <div className="profile"><div className="avatar avatar-self">JD</div><span><b>Jordan Davis</b><small>Workspace admin</small></span><span className="chevron">···</span></div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><b>Overview</b></div>
          <div className="topbar-actions">
            <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." /><kbd>⌘ K</kbd></label>
            <Link to="/tasks/new" className="button button-primary top-create"><Plus size={16} /> New task</Link>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
