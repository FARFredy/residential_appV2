import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/store/authStore";
import { Buildings, SignOut, List } from "@phosphor-icons/react";
import { useState } from "react";

export default function Shell({ title, nav }) {
  const { user, logout } = useAuth();
  const nav_ = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    // Hard redirect to ensure full state reset (caches, zustand subscribers, ProtectedRoute)
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg)" }}>
      {/* Sidebar */}
      <aside
        className={`${open ? "block" : "hidden"} md:block fixed md:static z-40 w-64 h-screen md:h-auto border-r bg-white`}
        style={{ borderColor: "var(--ph-border)" }}
        data-testid="sidebar"
      >
        <div className="p-6 border-b" style={{ borderColor: "var(--ph-border)" }}>
          <div className="flex items-center gap-2">
            <Buildings size={26} weight="duotone" color="#2A4B3C" />
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em]" style={{ color: "var(--text-soft)" }}>
                Propiedad Horizontal
              </div>
              <div className="font-bold text-lg" style={{ fontFamily: "'Cabinet Grotesk'" }}>
                {title}
              </div>
            </div>
          </div>
        </div>
        <nav className="p-3 space-y-1">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              data-testid={`nav-${item.key}`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  isActive
                    ? "text-white"
                    : "hover:bg-[#F7F5F0]"
                }`
              }
              style={({ isActive }) => isActive ? { background: "#2A4B3C" } : { color: "var(--text)" }}
            >
              <item.icon size={20} weight="duotone" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-0 w-full p-4 border-t bg-white" style={{ borderColor: "var(--ph-border)" }}>
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{user?.name}</div>
              <div className="text-xs capitalize" style={{ color: "var(--text-soft)" }}>{user?.role}</div>
            </div>
            <button
              onClick={handleLogout}
              data-testid="logout-btn"
              className="p-2 rounded-md hover:bg-[#F7F5F0]"
              title="Cerrar sesión"
            >
              <SignOut size={18} weight="duotone" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile topbar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-30 bg-white border-b flex items-center justify-between px-4 h-14"
           style={{ borderColor: "var(--ph-border)" }}>
        <button onClick={() => setOpen(!open)} data-testid="mobile-menu-btn" className="p-2">
          <List size={22} weight="duotone" />
        </button>
        <div className="font-bold" style={{ fontFamily: "'Cabinet Grotesk'" }}>{title}</div>
        <button onClick={handleLogout} className="p-2"><SignOut size={20} weight="duotone" /></button>
      </div>

      {/* Main */}
      <main className="flex-1 md:ml-0 mt-14 md:mt-0 p-6 md:p-8 max-w-full overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
