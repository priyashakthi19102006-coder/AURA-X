import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { playSound } from "../services/soundManager";

const SIDEBAR_KEY = "auraSidebarCollapsed";

const navItems = [
  { label: "Dashboard", icon: "DB", to: "/dashboard" },
  { label: "AI Assistant", icon: "AI", to: "/chat" },
  { label: "Resume Builder", icon: "CV", to: "/resume" },
  { label: "Mock Interview", icon: "MI", to: "/interview" },
  { label: "Learning Hub", icon: "LH", to: "/learning" },
  { label: "AURA XP", icon: "XP", to: "/aura-xp" },
  { label: "Aptitude Arena", icon: "AP", to: "/aptitude" },
  { label: "Hackathon Hub", icon: "HH", to: "/hackathon" },
  { label: "Project Scanner", icon: "PS", to: "/project-scanner" },
  { label: "Study Buddy", icon: "SB", to: "/study-buddy" },
];

function isActivePath(pathname, itemPath) {
  if (itemPath === "/dashboard") {
    return pathname === itemPath;
  }

  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}

function NavItem({ item, collapsed, onNavigate }) {
  const location = useLocation();
  const active = isActivePath(location.pathname, item.to);

  return (
    <Link
      to={item.to}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      onClick={() => {
        playSound("navigate");
        onNavigate?.();
      }}
      className={`group relative flex min-h-12 items-center gap-3 overflow-hidden rounded-xl border px-3 py-3 text-sm font-semibold transition-all duration-300 ${
        active
          ? "border-cyan-300/35 bg-gradient-to-r from-violet-600/85 to-cyan-500/20 text-white shadow-lg shadow-cyan-950/30"
          : "border-transparent text-slate-300 hover:-translate-y-0.5 hover:border-white/10 hover:bg-white/[0.07] hover:text-white"
      } ${collapsed ? "justify-center" : ""}`}
    >
      {active && (
        <span className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,0.85)]" />
      )}
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-black tracking-tight transition-transform duration-300 group-hover:scale-105 ${
          active ? "bg-white/15 text-cyan-100" : "bg-slate-800 text-cyan-300"
        }`}
      >
        {item.icon}
      </span>
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

export default function Sidebar() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof localStorage === "undefined") {
      return false;
    }
    return localStorage.getItem(SIDEBAR_KEY) === "yes";
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleCollapsed() {
    const nextCollapsed = !collapsed;
    setCollapsed(nextCollapsed);
    localStorage.setItem(SIDEBAR_KEY, nextCollapsed ? "yes" : "no");
    playSound("click");
  }

  function handleLogout() {
    playSound("warning");
    const confirmed = window.confirm("Logout from AURA X?");

    if (!confirmed) {
      return;
    }

    localStorage.removeItem("user");
    playSound("success");
    navigate("/login");
  }

  const sidebarContent = (
    <aside
      className={`flex min-h-screen flex-col border-r border-white/10 bg-slate-950/95 p-4 text-white shadow-2xl shadow-slate-950/40 backdrop-blur-xl transition-all duration-300 ${
        collapsed ? "w-24" : "w-72"
      }`}
    >
      <div className={`mb-8 flex items-center ${collapsed ? "justify-center" : "justify-between"}`}>
        <Link
          to="/dashboard"
          onClick={() => playSound("navigate")}
          className={`group flex items-center gap-3 ${collapsed ? "justify-center" : ""}`}
          aria-label="AURA X dashboard"
        >
          <span className="relative grid h-11 w-11 place-items-center rounded-2xl border border-cyan-300/25 bg-gradient-to-br from-violet-600 to-cyan-500 text-sm font-black shadow-lg shadow-cyan-950/30">
            AX
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-cyan-300 aura-glow-dot" />
          </span>
          {!collapsed && (
            <span className="text-2xl font-black tracking-wide aura-gradient-text">
              AURA X
            </span>
          )}
        </Link>

        {!collapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label="Collapse sidebar"
            className="rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-slate-300 transition hover:bg-white/[0.1] hover:text-white"
          >
            Hide
          </button>
        )}
      </div>

      {collapsed && (
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label="Expand sidebar"
          className="mb-5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-slate-300 transition hover:bg-white/[0.1] hover:text-white"
        >
          Show
        </button>
      )}

      <nav className="space-y-2" aria-label="Primary navigation">
        {navItems.map((item) => (
          <NavItem
            key={item.to}
            item={item}
            collapsed={collapsed}
            onNavigate={() => setMobileOpen(false)}
          />
        ))}
      </nav>

      <div className="mt-auto space-y-3">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={`group flex w-full items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-3 font-semibold text-rose-100 transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-300/45 hover:bg-rose-500/18 active:scale-[0.98] ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-rose-500/20 text-xs font-black">
            LO
          </span>
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-xl border border-white/10 bg-slate-950/90 px-4 py-3 text-sm font-bold text-white shadow-xl backdrop-blur lg:hidden"
        aria-label="Open navigation"
      >
        Menu
      </button>

      <div className="hidden lg:block">{sidebarContent}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/70"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative max-w-[86vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
