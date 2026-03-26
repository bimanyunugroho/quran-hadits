
import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, BookMarked, Search, Star, TrendingUp, Clock } from "lucide-react";
import { statsAPI, quranAPI, hadithAPI } from "../services/api";

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="card" style={{ padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
    <div style={{ width: 52, height: 52, borderRadius: 14, background: color + "20", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon size={24} color={color} />
    </div>
    <div>
      <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#1a202c", lineHeight: 1 }}>{value?.toLocaleString("id") || "—"}</div>
      <div style={{ fontSize: "0.8rem", color: "#718096", marginTop: "0.25rem" }}>{label}</div>
    </div>
  </div>
);

const QuickAction = ({ to, icon: Icon, label, desc, color }) => (
  <Link to={to} style={{ textDecoration: "none" }}>
    <div className="card" style={{ padding: "1.5rem", textAlign: "center", cursor: "pointer", height: "100%" }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: `linear-gradient(135deg, ${color}22, ${color}44)`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
        <Icon size={26} color={color} />
      </div>
      <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "0.25rem", color: "#1a202c" }}>{label}</div>
      <div style={{ fontSize: "0.8rem", color: "#718096" }}>{desc}</div>
    </div>
  </Link>
);

export default function HomePage() {
  const { data: stats } = useQuery({ queryKey: ["stats"], queryFn: () => statsAPI.getStats().then(r => r.data.data) });
  const { data: daily } = useQuery({ queryKey: ["daily-verse"], queryFn: () => quranAPI.getDailyVerse().then(r => r.data.data) });
  const { data: randomHadith } = useQuery({ queryKey: ["random-hadith"], queryFn: () => hadithAPI.getRandom().then(r => r.data.data) });

  return (
    <div className="fade-in">
      {/* Hero */}
      <div className="gradient-emerald" style={{ borderRadius: 20, padding: "3rem 2rem", marginBottom: "2rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -40, top: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
        <div style={{ position: "absolute", right: 60, bottom: -60, width: 150, height: 150, borderRadius: "50%", background: "rgba(212,168,67,0.15)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(212,168,67,0.2)", padding: "0.375rem 0.875rem", borderRadius: 999, marginBottom: "1rem" }}>
            <span style={{ color: "#d4a843", fontSize: "0.8rem", fontWeight: 700 }}>☪ Bismillahirrahmanirrahim</span>
          </div>
          <h1 style={{ color: "white", fontSize: "clamp(1.75rem, 4vw, 2.5rem)", fontWeight: 800, lineHeight: 1.2, marginBottom: "1rem" }}>
            Referensi Islam Lengkap<br />
            <span style={{ color: "#d4a843" }}>dalam Bahasa Indonesia</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "1rem", maxWidth: 500, marginBottom: "1.5rem" }}>
            Akses Al-Quran dengan tafsir, hadits dari 6 kitab shahih, pencarian canggih, dan fitur lengkap untuk belajar Islam.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link to="/quran" className="btn btn-gold">Buka Al-Quran</Link>
            <Link to="/hadith" className="btn" style={{ background: "rgba(255,255,255,0.15)", color: "white" }}>Baca Hadits</Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        <StatCard icon={BookOpen} label="Total Surah" value={stats?.total_surahs} color="#059669" />
        <StatCard icon={Star} label="Total Ayat (tersedia)" value={stats?.total_ayahs} color="#d4a843" />
        <StatCard icon={BookMarked} label="Total Hadits" value={stats?.total_hadiths} color="#7c3aed" />
        <StatCard icon={TrendingUp} label="Kitab Hadits" value={stats?.total_collections} color="#dc2626" />
      </div>

      {/* Quick Actions */}
      <h2 style={{ fontWeight: 800, fontSize: "1.25rem", marginBottom: "1rem" }}>Akses Cepat</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        <QuickAction to="/quran" icon={BookOpen} label="Al-Quran" desc="114 Surah lengkap" color="#059669" />
        <QuickAction to="/quran/1" icon={Star} label="Al-Fatihah" desc="Pembuka Al-Quran" color="#d4a843" />
        <QuickAction to="/hadith" icon={BookMarked} label="Hadits" desc="6 Kitab Shahih" color="#7c3aed" />
        <QuickAction to="/search" icon={Search} label="Pencarian" desc="Cari ayat & hadits" color="#2563eb" />
      </div>

      {/* Daily Verse */}
      {daily && (
        <div style={{ marginBottom: "2rem" }}>
          <h2 style={{ fontWeight: 800, fontSize: "1.25rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Clock size={20} color="#059669" /> Ayat Hari Ini
          </h2>
          <div className="card" style={{ padding: "2rem", background: "linear-gradient(135deg, #ecfdf5, #d1fae5)" }}>
            <p className="arabic-text" style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)", marginBottom: "1.5rem", color: "#064e3b" }}>
              {daily.text_arabic}
            </p>
            <p style={{ fontSize: "0.9rem", color: "#4a5568", fontStyle: "italic", marginBottom: "1rem" }}>{daily.text_latin}</p>
            <p style={{ fontSize: "1rem", color: "#1a202c", fontWeight: 500, marginBottom: "1rem" }}>"{daily.translation_id}"</p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span className="badge badge-emerald">{daily.name_latin || daily.name_indonesian}</span>
              <span style={{ fontSize: "0.8rem", color: "#718096" }}>Ayat {daily.ayah_number}</span>
            </div>
            {daily.tafsir_short && (
              <div style={{ marginTop: "1rem", padding: "1rem", background: "rgba(5,150,105,0.08)", borderRadius: 10, borderLeft: "3px solid #059669" }}>
                <p style={{ fontSize: "0.85rem", color: "#4a5568" }}><strong>Tafsir:</strong> {daily.tafsir_short}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Random Hadith */}
      {randomHadith && (
        <div>
          <h2 style={{ fontWeight: 800, fontSize: "1.25rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <BookMarked size={20} color="#7c3aed" /> Hadits Pilihan
          </h2>
          <div className="card" style={{ padding: "2rem" }}>
            {randomHadith.arabic_text && (
              <p className="arabic-text" style={{ fontSize: "1.4rem", marginBottom: "1rem", color: "#064e3b" }}>
                {randomHadith.arabic_text}
              </p>
            )}
            <p style={{ fontSize: "1rem", color: "#1a202c", lineHeight: 1.7, marginBottom: "1rem" }}>"{randomHadith.text_indonesian}"</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
              <span className="badge badge-emerald">{randomHadith.collection_name}</span>
              {randomHadith.topic && <span className="badge badge-gold">{randomHadith.topic}</span>}
              {randomHadith.narrator && <span style={{ fontSize: "0.8rem", color: "#718096" }}>Diriwayatkan oleh {randomHadith.narrator}</span>}
              {randomHadith.grade && <span style={{ fontSize: "0.8rem", color: "#059669", fontWeight: 600 }}>● {randomHadith.grade}</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
