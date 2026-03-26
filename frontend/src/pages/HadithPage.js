
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BookMarked, ChevronRight } from "lucide-react";
import { hadithAPI } from "../services/api";

const collectionColors = {
  "bukhari": "#059669", "muslim": "#7c3aed", "tirmidzi": "#d97706"
};

export default function HadithPage() {
  const [activeCol, setActiveCol] = useState(null);
  const [page, setPage] = useState(1);
  const [topic, setTopic] = useState("");
  

  const { data: collections } = useQuery({
    queryKey: ["collections"],
    queryFn: () => hadithAPI.getCollections().then(r => r.data.data),
  });

  const { data: hadiths, isLoading } = useQuery({
    queryKey: ["hadiths", activeCol, page, topic],
    queryFn: () => hadithAPI.getByCollection(activeCol, { page, limit: 15, topic }).then(r => r.data),
    enabled: !!activeCol,
  });

  const { data: topics } = useQuery({
    queryKey: ["topics"],
    queryFn: () => hadithAPI.getTopics().then(r => r.data.data),
  });

  const activeCollection = collections?.find(c => c.slug === activeCol);

  return (
    <div className="fade-in">
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem" }}>
          <span className="text-gradient">Kitab Hadits</span>
        </h1>
        <p style={{ color: "#718096" }}>Koleksi hadits dari 3 kitab hadits utama dalam bahasa Indonesia</p>
      </div>

      {/* Collections */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {(collections || []).map(col => {
          const color = collectionColors[col.slug] || "#059669";
          const isActive = activeCol === col.slug;
          return (
            <div key={col.slug} className="card" onClick={() => { setActiveCol(col.slug); setPage(1); setTopic(""); }}
              style={{ padding: "1.25rem", cursor: "pointer", border: isActive ? `2px solid ${color}` : "1px solid #e2e8f0", background: isActive ? color + "08" : "white" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: color + "20", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "0.75rem" }}>
                <BookMarked size={20} color={color} />
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "#1a202c", marginBottom: "0.25rem" }}>{col.name}</div>
              <div style={{ fontSize: "0.75rem", color: "#718096" }}>{col.total_hadiths.toLocaleString("id")} hadits</div>
              {col.author && <div style={{ fontSize: "0.75rem", color: "#718096", marginTop: "0.25rem" }}>{col.author}</div>}
            </div>
          );
        })}
      </div>

      {/* Hadith List */}
      {activeCol && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
            <h2 style={{ fontWeight: 800, fontSize: "1.25rem" }}>{activeCollection?.name}</h2>
            <select value={topic} onChange={e => { setTopic(e.target.value); setPage(1); }}
              style={{ padding: "0.5rem 1rem", border: "1.5px solid #e2e8f0", borderRadius: 8, fontFamily: "inherit", fontSize: "0.85rem", background: "white", cursor: "pointer" }}>
              <option value="">Semua Topik</option>
              {(topics || []).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {isLoading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}><div className="spinner" /></div>
          ) : (
            <>
              {(hadiths?.data || []).map(h => (
                <div key={h.id} className="card" style={{ padding: "1.5rem", marginBottom: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span className="badge badge-emerald">No. {h.hadith_number}</span>
                      {h.topic && <span className="badge badge-gold">{h.topic}</span>}
                      {h.grade && <span style={{ fontSize: "0.75rem", color: "#059669", fontWeight: 700 }}>● {h.grade}</span>}
                    </div>
                    <Link to={`/hadith/${h.id}`} className="btn btn-ghost" style={{ padding: "0.375rem 0.75rem", fontSize: "0.8rem" }}>
                      Detail <ChevronRight size={14} />
                    </Link>
                  </div>
                  {h.arabic_text && (
                    <p className="arabic-text" style={{ fontSize: "1.3rem", marginBottom: "1rem" }}>{h.arabic_text}</p>
                  )}
                  <p style={{ color: "#4a5568", lineHeight: 1.7, marginBottom: "0.75rem" }}>{h.text_indonesian}</p>
                  {h.narrator && <p style={{ fontSize: "0.8rem", color: "#718096" }}>Diriwayatkan oleh: <strong>{h.narrator}</strong></p>}
                  {h.source && <p style={{ fontSize: "0.75rem", color: "#059669", marginTop: "0.25rem" }}>{h.source}</p>}
                </div>
              ))}

              {/* Pagination */}
              {hadiths?.total > 15 && (
                <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", marginTop: "2rem" }}>
                  <button className="btn btn-outline" onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}>‹ Prev</button>
                  <span style={{ padding: "0.625rem 1rem", background: "#059669", color: "white", borderRadius: 8, fontWeight: 700 }}>
                    {page} / {Math.ceil(hadiths.total / 15)}
                  </span>
                  <button className="btn btn-outline" onClick={() => setPage(p => p+1)} disabled={page >= Math.ceil(hadiths.total / 15)}>Next ›</button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {!activeCol && (
        <div className="card" style={{ padding: "3rem", textAlign: "center", color: "#718096" }}>
          <BookMarked size={48} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
          <p style={{ fontWeight: 600 }}>Pilih kitab hadits di atas untuk mulai membaca</p>
        </div>
      )}
    </div>
  );
}
