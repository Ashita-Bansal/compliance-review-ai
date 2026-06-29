import { BarChart3, FileSearch, Files, ScrollText, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/documents", label: "Documents", icon: Files },
  { href: "/reviews", label: "Reviews", icon: FileSearch },
  { href: "/audit", label: "Audit Trail", icon: ScrollText },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">CR</div>
          <div>
            <p className="brand-title">Compliance Review</p>
            <p className="brand-subtitle">AI document analysis</p>
          </div>
        </div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.href} to={item.href} className="nav-link">
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">Docker-first draft</p>
            <h1>Compliance & Document Review Platform</h1>
          </div>
          <div className="topbar-status">FastAPI connected via Vite</div>
        </header>
        {children}
      </main>
    </div>
  );
}
