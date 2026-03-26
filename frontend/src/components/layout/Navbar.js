
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Search, Bell } from "lucide-react";

export default function Navbar({ onMenuClick }) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header style={{
      display: "flex", alignItems: "center", gap: "1rem",
      marginBottom: "2rem", padding: "1rem 1.5rem",
      background: "white", borderRadius: 16, border: "1px solid #e2e8f0",
      boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    }}>
      <button onClick={onMenuClick} style={{ background: "none", border: "none", cursor: "pointer", color: "#4a5568", display: "none" }} className="menu-btn">
        <Menu size={22} />
      </button>

      <form onSubmit={handleSearch} style={{ flex: 1, display: "flex", position: "relative" }}>
        <Search size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#718096" }} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari ayat, hadits, kata kunci..."
          style={{
            width: "100%", padding: "0.625rem 1rem 0.625rem 2.75rem",
            border: "1.5px solid #e2e8f0", borderRadius: 10,
            fontFamily: "inherit", fontSize: "0.9rem", background: "#f8fafb",
            transition: "all 0.2s",
          }}
          onFocus={(e) => { e.target.style.borderColor = "#059669"; e.target.style.background = "white"; }}
          onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafb"; }}
        />
      </form>

      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <button style={{ background: "none", border: "none", cursor: "pointer", color: "#718096", padding: "0.5rem", borderRadius: 8 }}>
          <Bell size={20} />
        </button>
      </div>
    </header>
  );
}
