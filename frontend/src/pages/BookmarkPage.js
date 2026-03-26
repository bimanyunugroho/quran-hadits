
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Trash2, BookOpen } from "lucide-react";
import { bookmarkAPI } from "../services/api";
import toast from "react-hot-toast";

export default function BookmarkPage() {
  const [tab, setTab] = useState("ayah");
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["bookmarks", tab],
    queryFn: () => bookmarkAPI.getAll(tab).then(r => r.data.data),
  });

  const removeMut = useMutation({
    mutationFn: (id) => bookmarkAPI.remove(id),
    onSuccess: () => { toast.success("Bookmark dihapus"); qc.invalidateQueries(["bookmarks"]); },
  });

  return (
    <div className="fade-in">
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "1.5rem" }}>
        <span className="text-gradient">Bookmark Saya</span>
      </h1>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
        {["ayah", "hadith"].map(t => (
          <button key={t} onClick={() => setTab(t)} className="btn"
            style={{ background: tab === t ? "#059669" : "white", color: tab === t ? "white" : "#4a5568", border: "1.5px solid", borderColor: tab === t ? "#059669" : "#e2e8f0" }}>
            {t === "ayah" ? "Ayat Al-Quran" : "Hadits"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}><div className="spinner" /></div>
      ) : (data || []).length === 0 ? (
        <div className="card" style={{ padding: "3rem", textAlign: "center", color: "#718096" }}>
          <Bookmark size={48} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
          <p style={{ fontWeight: 600 }}>Belum ada bookmark {tab === "ayah" ? "ayat" : "hadits"}</p>
          <p style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>Mulai membaca dan simpan yang menarik</p>
          <Link to={tab === "ayah" ? "/quran" : "/hadith"} className="btn btn-primary" style={{ marginTop: "1rem", display: "inline-flex" }}>
            <BookOpen size={15} /> {tab === "ayah" ? "Buka Al-Quran" : "Buka Hadits"}
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {(data || []).map(b => (
            <div key={b.id} className="card" style={{ padding: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <span className="badge badge-emerald">
                    {b.type === "ayah" ? `${b.name_latin || "Quran"} [${b.surah_id}:${b.ayah_number}]` : "Hadits"}
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "#718096" }}>
                    {new Date(b.created_at).toLocaleDateString("id-ID")}
                  </span>
                </div>
                {b.note && <p style={{ fontSize: "0.9rem", color: "#4a5568" }}>{b.note}</p>}
                {b.type === "ayah" && b.surah_id && (
                  <Link to={`/quran/${b.surah_id}`} style={{ fontSize: "0.8rem", color: "#059669", textDecoration: "none", fontWeight: 600 }}>
                    Buka Surah →
                  </Link>
                )}
              </div>
              <button onClick={() => removeMut.mutate(b.id)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#dc2626", padding: "0.5rem", borderRadius: 8 }}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
