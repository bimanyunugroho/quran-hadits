
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { quranAPI } from "../services/api";

const revBadge = (type) => ({
  background: type === "Makkiyah" ? "#fef3c7" : "#ede9fe",
  color: type === "Makkiyah" ? "#92400e" : "#5b21b6",
  display: "inline-flex", alignItems: "center", padding: "0.2rem 0.6rem",
  borderRadius: 999, fontSize: "0.7rem", fontWeight: 700,
});

export default function QuranPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const { data: surahs, isLoading } = useQuery({
    queryKey: ["surahs"],
    queryFn: () => quranAPI.getSurahs().then(r => r.data.data),
  });

  const filtered = (surahs || []).filter(s => {
    const matchSearch = s.name_latin.toLowerCase().includes(search.toLowerCase()) ||
      s.name_indonesian.toLowerCase().includes(search.toLowerCase()) ||
      s.name_arabic.includes(search) ||
      String(s.id).includes(search);
    const matchFilter = filter === "all" || s.revelation_type === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem" }}>
          <span className="text-gradient">Al-Quran Al-Karim</span>
        </h1>
        <p style={{ color: "#718096", fontFamily: "Amiri, serif", fontSize: "1.1rem" }}>القرآن الكريم</p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 260px" }}>
          <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#718096" }} />
          <input className="input" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cari surah..." style={{ paddingLeft: "2.5rem" }} />
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {["all", "Makkiyah", "Madaniyyah"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="btn"
              style={{
                background: filter === f ? "#059669" : "white",
                color: filter === f ? "white" : "#4a5568",
                border: "1.5px solid",
                borderColor: filter === f ? "#059669" : "#e2e8f0",
              }}>
              {f === "all" ? "Semua" : f === "Makkiyah" ? "☀ Makkiyah" : "🌙 Madaniyyah"}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1rem" }}>
          {Array(12).fill(0).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 100, borderRadius: 12 }} />
          ))}
        </div>
      ) : (
        <>
          <p style={{ fontSize: "0.85rem", color: "#718096", marginBottom: "1rem" }}>{filtered.length} surah ditemukan</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1rem" }}>
            {filtered.map(surah => (
              <Link key={surah.id} to={`/quran/${surah.id}`} style={{ textDecoration: "none" }}>
                <div className="card" style={{ padding: "1.25rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: "linear-gradient(135deg, #064e3b, #059669)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "white", fontWeight: 800, fontSize: "0.85rem",
                  }}>
                    {surah.id}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.25rem" }}>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#1a202c" }}>{surah.name_latin}</div>
                      <div style={{ fontFamily: "Amiri, serif", fontSize: "1.1rem", color: "#064e3b", fontWeight: 700, flexShrink: 0, marginLeft: "0.5rem" }}>{surah.name_arabic}</div>
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#718096", marginBottom: "0.5rem" }}>{surah.name_indonesian} • {surah.verses_count} ayat</div>
                    <span style={revBadge(surah.revelation_type)}>{surah.revelation_type}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
