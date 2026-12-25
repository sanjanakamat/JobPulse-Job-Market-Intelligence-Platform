import { useState } from "react";
import {
  Activity,
  LayoutDashboard,
  BriefcaseBusiness,
  Target,
  GitCompareArrows,
  Bookmark,
  UserRound,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  ChevronRight,
  Database,
} from "lucide-react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/session";
import { Button } from "./ui/button";
const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/jobs", label: "Explore jobs", icon: BriefcaseBusiness },
  { to: "/compare", label: "Compare roles", icon: GitCompareArrows },
  { to: "/skill-gap", label: "Skill gap", icon: Target },
  { to: "/saved", label: "Saved jobs", icon: Bookmark },
  { to: "/profile", label: "My profile", icon: UserRound },
];
export default function Layout() {
  const { session, signOut } = useAuth(),
    location = useLocation();
  const [open, setOpen] = useState(false);
  const title =
    nav.find((n) => location.pathname === n.to)?.label ??
    (location.pathname.startsWith("/jobs/") ? "Job details" : "Administration");
  return (
    <div className="app-shell">
      {open && (
        <button
          className="mobile-overlay"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <aside className={"sidebar " + (open ? "sidebar-open" : "")}>
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Activity size={23} />
          </span>
          <span>
            JobPulse<small>Market intelligence</small>
          </span>
        </Link>
        <button
          className="mobile-close"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        >
          <X />
        </button>
        <nav className="nav">
          <p>WORKSPACE</p>
          {nav.slice(0, 3).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setOpen(false)}
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
          <p>YOUR CAREER</p>
          {nav.slice(3).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
          {session?.user.role === "ADMIN" && (
            <NavLink to="/admin" onClick={() => setOpen(false)}>
              <ShieldCheck size={19} />
              Admin
            </NavLink>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="dataset-info">
            <Database size={16} />
            <div>
              <strong>Historical dataset</strong>
              <small>Collected 18 May 2026</small>
            </div>
          </div>
          {session ? (
            <>
              <div className="account">
                <span className="avatar">
                  {session.user.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <strong className="truncate block">
                    {session.user.name}
                  </strong>
                  <small>
                    {session.user.role === "ADMIN" ? "Administrator" : "Member"}
                  </small>
                </div>
              </div>
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={signOut}
              >
                <LogOut />
                Sign out
              </Button>
            </>
          ) : (
            <Button asChild className="w-full">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="menu-toggle"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </button>
            <span className="hidden sm:inline muted">Workspace</span>
            <ChevronRight className="hidden sm:block muted" size={14} />
            <strong>{title}</strong>
          </div>
          {session ? (
            <Link to="/profile" aria-label="My profile" className="avatar">
              {session.user.name.slice(0, 2).toUpperCase()}
            </Link>
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
        </header>
        <main className="main">
          <Outlet />
        </main>
        <footer className="footer">
          JobPulse · Historical listings, not verified live vacancies
        </footer>
      </div>
    </div>
  );
}
