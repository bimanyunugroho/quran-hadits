
import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bookmark, ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import { BookOpen } from "lucide-react";
import { quranAPI, bookmarkAPI } from "../services/api";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

export default function SurahDetailPage() {
  const { id } = useParams();
  const [showLatin, setShowLatin] = useState(true);
  const [showTafsir, setShowTafsir] = useState({});
  const { isAuthenticated } = useAuthStore();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["surah", id],
    queryFn: () => quranAPI.getSurah(id).then(r => r.data.data),
  });

  const bookmarkMut = useMutation({
    mutationFn: (ayah) => bookmarkAPI.add({
      type: "ayah", surah_id: parseInt(id), ayah_number: ayah.ayah_number,
      note: `${data?.name_latin} [${id}:${ayah.ayah_number}]`
    }),
    onSuccess: () => { toast.success("Bookmark ditambahkan"); qc.invalidateQueries(["bookmarks"]); },
    onError: (e) => toast.error(e.response?.data?.message || "Gagal bookmark"),
  });

  if (isLoading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 300 }}>
      <div className="spinner" />
    </div>
  );

  if (!data) return <div>Surah tidak ditemukan</div>;

  const toggleTafsir = (num) => setShowTafsir(p => ({ ...p, [num]: !p[num] }));

  return (
    <div className="fade-in">
      {/* Back */}
      <Link to="/quran" className="btn btn-ghost" style={{ marginBottom: "1.5rem", display: "inline-flex" }}>
        <ArrowLeft size={16} /> Kembali ke Daftar Surah
      </Link>

      {/* Surah Header */}
      <div className="gradient-emerald" style={{ borderRadius: 20, padding: "2.5rem", marginBottom: "2rem", textAlign: "center", position: "relative" }}>
        <div style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: "0.5rem" }}>
          {id > 1 && <Link to={`/quran/${parseInt(id)-1}`} className="btn" style={{ background: "rgba(255,255,255,0.2)", color: "white", padding: "0.5rem 0.75rem" }}><ChevronLeft size={16} /></Link>}
          {id < 114 && <Link to={`/quran/${parseInt(id)+1}`} className="btn" style={{ background: "rgba(255,255,255,0.2)", color: "white", padding: "0.5rem 0.75rem" }}><ChevronRight size={16} /></Link>}
        </div>
        <div style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.6)", marginBottom: "0.5rem" }}>Surah ke-{data.id}</div>
        <h1 style={{ fontFamily: "Amiri, serif", fontSize: "3rem", color: "white", marginBottom: "0.5rem" }}>{data.name_arabic}</h1>
        <h2 style={{ color: "#d4a843", fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.25rem" }}>{data.name_latin}</h2>
        <p style={{ color: "rgba(255,255,255,0.8)", marginBottom: "1rem" }}>{data.name_indonesian}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: "1rem" }}>
          <span className="badge" style={{ background: "rgba(255,255,255,0.15)", color: "white" }}>{data.revelation_type}</span>
          <span className="badge" style={{ background: "rgba(255,255,255,0.15)", color: "white" }}>{data.verses_count} Ayat</span>
        </div>
        {data.description && (
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.85rem", marginTop: "1rem", maxWidth: 600, margin: "1rem auto 0" }}>{data.description}</p>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <button className="btn btn-outline" onClick={() => setShowLatin(p => !p)}>
          {showLatin ? <EyeOff size={15} /> : <Eye size={15} />}
          {showLatin ? "Sembunyikan Latin" : "Tampilkan Latin"}
        </button>
      </div>

      {/* Bismillah */}
      {data.id !== 1 && data.id !== 9 && (
        <div className="card" style={{ padding: "1.5rem", textAlign: "center", marginBottom: "1rem", background: "linear-gradient(135deg, #ecfdf5, white)" }}>
          <p className="arabic-text" style={{ fontSize: "1.8rem", color: "#064e3b" }}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        </div>
      )}

      {/* Ayahs */}
      {data.ayahs && data.ayahs.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {data.ayahs.map(ayah => (
            <div key={ayah.ayah_number} className="card" style={{ padding: "1.5rem" }}>
              {/* Ayah Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: "linear-gradient(135deg, #064e3b, #059669)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "white", fontWeight: 700, fontSize: "0.8rem",
                }}>
                  {ayah.ayah_number}
                </div>
                {isAuthenticated && (
                  <button
                    onClick={() => bookmarkMut.mutate(ayah)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#d4a843", padding: "0.5rem" }}
                    title="Bookmark ayat ini"
                  >
                    <Bookmark size={18} />
                  </button>
                )}
              </div>

              {/* Arabic */}
              <p className="arabic-text" style={{ fontSize: "clamp(1.4rem, 2.5vw, 1.8rem)", marginBottom: "1.25rem" }}>
                {ayah.text_arabic}
              </p>

              {/* Latin */}
              {showLatin && ayah.text_latin && (
                <p style={{ color: "#059669", fontSize: "0.9rem", fontStyle: "italic", marginBottom: "0.75rem", lineHeight: 1.8 }}>
                  {ayah.text_latin}
                </p>
              )}

              {/* Translation */}
              <p style={{ color: "#4a5568", fontSize: "0.95rem", lineHeight: 1.7, borderTop: "1px solid #e2e8f0", paddingTop: "0.75rem" }}>
                {ayah.translation_id}
              </p>

              {/* Tafsir */}
              {ayah.tafsir_short && (
                <div style={{ marginTop: "0.75rem" }}>
                  <button onClick={() => toggleTafsir(ayah.ayah_number)}
                    style={{ background: "none", border: "none", color: "#059669", fontSize: "0.82rem", cursor: "pointer", fontWeight: 600, padding: 0, fontFamily: "inherit" }}>
                    {showTafsir[ayah.ayah_number] ? "▲ Sembunyikan Tafsir" : "▼ Lihat Tafsir Singkat"}
                  </button>
                  {showTafsir[ayah.ayah_number] && (
                    <div style={{ marginTop: "0.75rem", padding: "1rem", background: "#ecfdf5", borderRadius: 10, borderLeft: "3px solid #059669" }}>
                      <p style={{ fontSize: "0.85rem", color: "#4a5568", lineHeight: 1.7 }}>{ayah.tafsir_short}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ padding: "3rem", textAlign: "center", color: "#718096" }}>
          <BookOpen size={40} style={{ margin: "0 auto 1rem", opacity: 0.3 }} />
          <p>Data ayat untuk surah ini belum tersedia.</p>
          <p style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>Silakan jalankan seeder untuk mengisi data Al-Quran lengkap dari API eksternal.</p>
        </div>
      )}
    </div>
  );
}
