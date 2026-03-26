
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { BookOpen, BookMarked, Home, Search, User, LogOut, Star, X } from "lucide-react";
import useAuthStore from "../../store/authStore";
import toast from "react-hot-toast";

const navItems = [
  { to: "/", icon: Home, label: "Beranda" },
  { to: "/quran", icon: BookOpen, label: "Al-Quran" },
  { to: "/hadith", icon: BookMarked, label: "Hadits" },
  { to: "/search", icon: Search, label: "Pencarian" },
  { to: "/bookmarks", icon: Star, label: "Bookmark" },
  { to: "/profile", icon: User, label: "Profil" },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Berhasil keluar");
    navigate("/login");
  };

  return (
    <>
      {isOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 40 }} onClick={onClose} />
      )}
      <aside style={{
        position: "fixed", left: 0, top: 0, bottom: 0, width: 280,
        background: "linear-gradient(180deg, #064e3b 0%, #065f46 50%, #047857 100%)",
        color: "white", zIndex: 50, display: "flex", flexDirection: "column",
        transform: isOpen ? "translateX(0)" : undefined,
        transition: "transform 0.3s",
        boxShadow: "4px 0 24px rgba(0,0,0,0.15)",
      }}>
        {/* Close btn mobile */}
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, padding: 6, cursor: "pointer", color: "white", display: "none" }} className="sidebar-close">
          <X size={18} />
        </button>

        {/* Logo */}
        <div style={{ padding: "2rem 1.5rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
            <div style={{ width: 44, height: 44, background: "linear-gradient(135deg, #d4a843, #f0c86a)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
              ☪
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "1.2rem", letterSpacing: "-0.02em" }}>Al-Ilm</div>
              <div style={{ fontSize: "0.7rem", opacity: 0.7, fontWeight: 400 }}>Sistem Informasi Islami</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "1rem 0.75rem", overflowY: "auto" }}>
          <p style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.1em", opacity: 0.5, textTransform: "uppercase", padding: "0.5rem 0.75rem", marginBottom: "0.25rem" }}>MENU UTAMA</p>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === "/"} style={({ isActive }) => ({
              display: "flex", alignItems: "center", gap: "0.75rem",
              padding: "0.75rem", borderRadius: 10, marginBottom: 2,
              color: isActive ? "#d4a843" : "rgba(255,255,255,0.8)",
              background: isActive ? "rgba(212,168,67,0.15)" : "transparent",
              fontWeight: isActive ? 700 : 500, fontSize: "0.9rem",
              textDecoration: "none", transition: "all 0.2s",
              borderLeft: isActive ? "3px solid #d4a843" : "3px solid transparent",
            })}
              onClick={onClose}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User Footer */}
        <div style={{ padding: "1rem", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          {isAuthenticated ? (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem", background: "rgba(255,255,255,0.08)", borderRadius: 10, marginBottom: "0.5rem" }}>
                <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #d4a843, #f0c86a)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.9rem", color: "#064e3b" }}>
                  {user?.full_name?.[0] || user?.username?.[0] || "U"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.85rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.full_name || user?.username}</div>
                  <div style={{ fontSize: "0.7rem", opacity: 0.6 }}>{user?.role === "admin" ? "Administrator" : "Pengguna"}</div>
                </div>
              </div>
              <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "0.5rem", width: "100%", padding: "0.625rem 0.75rem", background: "rgba(239,68,68,0.15)", border: "none", borderRadius: 8, color: "#fca5a5", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, fontFamily: "inherit" }}>
                <LogOut size={15} /> Keluar
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <NavLink to="/login" style={{ flex: 1, textAlign: "center", padding: "0.625rem", background: "rgba(255,255,255,0.1)", borderRadius: 8, color: "white", textDecoration: "none", fontSize: "0.85rem", fontWeight: 600 }}>Masuk</NavLink>
              <NavLink to="/register" style={{ flex: 1, textAlign: "center", padding: "0.625rem", background: "#d4a843", borderRadius: 8, color: "#064e3b", textDecoration: "none", fontSize: "0.85rem", fontWeight: 700 }}>Daftar</NavLink>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
