import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import SoundToggle from "./ui/SoundToggle";
import { playSound } from "../services/soundManager";

const routeTitles = {
  "/dashboard": "Dashboard",
  "/chat": "AI Assistant",
  "/resume": "Resume Builder",
  "/interview": "Mock Interview",
  "/learning": "Learning Hub",
  "/job-match": "Job Match",
  "/virtual-lab": "Virtual Lab",
  "/aura-xp": "AURA XP",
  "/aptitude": "Aptitude Arena",
  "/hackathon": "Hackathon Hub",
  "/project-scanner": "Project Scanner",
  "/study-buddy": "Study Buddy",
};

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null") || {};
  } catch {
    return {};
  }
}

export default function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const user = getStoredUser();
  const displayName = user.name || user.email?.split("@")[0] || "Student";
  const initial = displayName.trim().charAt(0).toUpperCase() || "A";
  const currentTitle = useMemo(() => {
    if (location.pathname.startsWith("/virtual-lab")) return "Virtual Lab";
    return routeTitles[location.pathname] || "AURA X";
  }, [location.pathname]);
  const notifications = [];

  useEffect(() => {
    function closeMenus(event) {
      const insideProfile = profileRef.current?.contains(event.target);
      const insideNotifications = notificationRef.current?.contains(event.target);

      if (!insideProfile && !insideNotifications) {
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    }

    document.addEventListener("mousedown", closeMenus);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", closeMenus);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function handleLogout() {
    playSound("warning");
    const confirmed = window.confirm("Logout from AURA X?");

    if (!confirmed) {
      return;
    }

    localStorage.removeItem("user");
    setProfileOpen(false);
    playSound("success");
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/82 px-5 py-4 text-white shadow-xl shadow-slate-950/20 backdrop-blur-xl md:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="pl-24 lg:pl-0">
          <h2 className="text-2xl font-bold md:text-3xl">{currentTitle}</h2>
          <p className="mt-1 text-sm text-slate-400">
            Welcome back to AURA X
          </p>
        </div>

        <div className="flex items-center justify-end gap-3">
          <SoundToggle compact />

          <div className="relative" ref={notificationRef}>
            <button
              type="button"
              aria-label="Open notifications"
              aria-expanded={notificationsOpen}
              onClick={() => {
                playSound("notification");
                setNotificationsOpen((open) => !open);
                setProfileOpen(false);
              }}
              className="relative grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-xs font-black text-cyan-100 transition hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-white/[0.1] active:scale-[0.98]"
            >
              BN
              {notifications.length > 0 && (
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-cyan-300 aura-glow-dot" />
              )}
            </button>

            {notificationsOpen && (
              <div className="aura-dropdown absolute right-0 mt-3 w-72 rounded-2xl border border-white/10 bg-slate-950/95 p-4 shadow-2xl shadow-slate-950/50 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">Notifications</h3>
                  <span className="rounded-full bg-white/[0.07] px-2 py-1 text-xs text-slate-400">
                    {notifications.length}
                  </span>
                </div>
                <div className="mt-4 rounded-xl border border-dashed border-white/10 bg-white/[0.04] p-5 text-center text-sm text-slate-400">
                  No new notifications
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              onClick={() => {
                playSound("click");
                setProfileOpen((open) => !open);
                setNotificationsOpen(false);
              }}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-2 pr-4 text-left transition hover:-translate-y-0.5 hover:border-cyan-300/35 hover:bg-white/[0.1] active:scale-[0.98]"
              title={displayName}
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-lg font-black text-white shadow-lg shadow-cyan-950/30">
                {initial}
              </span>
              <span className="hidden sm:block">
                <span className="block max-w-36 truncate font-semibold">
                  {displayName}
                </span>
                <span className="block text-xs text-slate-400">
                  AI Developer
                </span>
              </span>
            </button>

            {profileOpen && (
              <div className="aura-dropdown absolute right-0 mt-3 w-64 rounded-2xl border border-white/10 bg-slate-950/95 p-2 shadow-2xl shadow-slate-950/50 backdrop-blur-xl">
                <div className="border-b border-white/10 p-3">
                  <p className="truncate font-bold">{displayName}</p>
                  {user.email && <p className="truncate text-sm text-slate-400">{user.email}</p>}
                </div>
                <Link
                  to="/profile"
                  onClick={() => {
                    playSound("navigate");
                    setProfileOpen(false);
                  }}
                  className="block rounded-xl px-3 py-3 text-sm text-slate-200 transition hover:bg-white/[0.07]"
                >
                  Profile
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => {
                    playSound("navigate");
                    setProfileOpen(false);
                  }}
                  className="block rounded-xl px-3 py-3 text-sm text-slate-200 transition hover:bg-white/[0.07]"
                >
                  Activity
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 w-full rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-200 transition hover:bg-rose-500/10"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
