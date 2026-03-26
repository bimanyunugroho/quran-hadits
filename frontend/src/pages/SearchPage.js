
import React, { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, BookOpen, BookMarked } from "lucide-react";
import { quranAPI, hadithAPI } from "../services/api";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [tab, setTab] = useState("quran");

  const { data: quranResults, isLoading: loadingQ } = useQuery({
    queryKey: ["search-quran", searchParams.get("q")],
    queryFn: () => quranAPI.search(searchParams.get("q")).then(r => r.data.data),
    enabled: !!searchParams.get("q"),
  });

  const { data: hadithResults, isLoading: loadingH } = useQuery({
    queryKey: ["search-hadith", searchParams.get("q")],
    queryFn: () => hadithAPI.search(searchParams.get("q")).then(r => r.data.data),
    enabled: !!searchParams.get("q"),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (q.trim()) setSearchParams({ q: q.trim() });
  };

  const query = searchParams.get("q");

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "1.5rem" }}>
        <span className="text-gradient">Pencarian</span>
      </h1>

      <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.75rem", marginBottom: "2rem" }}>
        <div style={{ position: "relative", flex: 1 }}>
          <Search size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#718096" }} />
          <input className="input" value={q} onChange={e => setQ(e.target.value)}
            placeholder="Cari ayat Al-Quran atau hadits..." style={{ paddingLeft: "2.75rem", fontSize: "1rem" }} />
        </div>
        <button type="submit" className="btn btn-primary">Cari</button>
      </form>

      {query && (
        <>
          {/* Tabs */}
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
            {[
              { id: "quran", label: "Al-Quran", count: quranResults?.length, icon: BookOpen },
              { id: "hadith", label: "Hadits", count: hadithResults?.length, icon: BookMarked },
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} className="btn"
                style={{
                  background: tab === t.id ? "#059669" : "white",
                  color: tab === t.id ? "white" : "#4a5568",
                  border: "1.5px solid", borderColor: tab === t.id ? "#059669" : "#e2e8f0",
                }}>
                <t.icon size={15} />
                {t.label}
                {t.count !== undefined && (
                  <span style={{ background: tab === t.id ? "rgba(255,255,255,0.2)" : "#e2e8f0", borderRadius: 999, padding: "0.1rem 0.5rem", fontSize: "0.75rem", marginLeft: "0.25rem" }}>
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Results */}
          {tab === "quran" && (
            loadingQ ? <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}><div className="spinner" /></div> : (
              <div>
                <p style={{ fontSize: "0.85rem", color: "#718096", marginBottom: "1rem" }}>{quranResults?.length || 0} hasil untuk "{query}"</p>
                {(quranResults || []).map((a, i) => (
                  <Link key={i} to={`/quran/${a.surah_id}`} style={{ textDecoration: "none" }}>
                    <div className="card" style={{ padding: "1.25rem", marginBottom: "0.75rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                        <span className="badge badge-emerald">{a.name_latin} [{a.surah_id}:{a.ayah_number}]</span>
                      </div>
                      <p className="arabic-text" style={{ fontSize: "1.3rem", marginBottom: "0.75rem" }}>{a.text_arabic}</p>
                      <p style={{ color: "#4a5568", fontSize: "0.9rem" }}>{a.translation_id}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )
          )}

          {tab === "hadith" && (
            loadingH ? <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}><div className="spinner" /></div> : (
              <div>
                <p style={{ fontSize: "0.85rem", color: "#718096", marginBottom: "1rem" }}>{hadithResults?.length || 0} hasil untuk "{query}"</p>
                {(hadithResults || []).map((h, i) => (
                  <Link key={i} to={`/hadith/${h.id}`} style={{ textDecoration: "none" }}>
                    <div className="card" style={{ padding: "1.25rem", marginBottom: "0.75rem" }}>
                      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
                        <span className="badge badge-emerald">{h.collection_name} No. {h.hadith_number}</span>
                        {h.topic && <span className="badge badge-gold">{h.topic}</span>}
                      </div>
                      <p style={{ color: "#4a5568", fontSize: "0.9rem", lineHeight: 1.6 }}>{h.text_indonesian}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )
          )}
        </>
      )}

      {!query && (
        <div className="card" style={{ padding: "3rem", textAlign: "center", color: "#718096" }}>
          <Search size={48} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
          <p style={{ fontWeight: 600 }}>Masukkan kata kunci untuk mencari ayat Al-Quran atau hadits</p>
          <p style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>Contoh: "sabar", "shalat", "rezeki", "ikhlas"</p>
        </div>
      )}
    </div>
  );
}
