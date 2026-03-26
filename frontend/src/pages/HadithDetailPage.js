
import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Share2 } from "lucide-react";
import { hadithAPI } from "../services/api";
import toast from "react-hot-toast";

export default function HadithDetailPage() {
  const { id } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["hadith", id],
    queryFn: () => hadithAPI.getById(id).then(r => r.data.data),
  });

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link disalin!");
  };

  if (isLoading) return <div style={{ display: "flex", justifyContent: "center", padding: "3rem" }}><div className="spinner" /></div>;
  if (!data) return <div>Hadits tidak ditemukan</div>;

  return (
    <div className="fade-in" style={{ maxWidth: 800, margin: "0 auto" }}>
      <Link to="/hadith" className="btn btn-ghost" style={{ marginBottom: "1.5rem", display: "inline-flex" }}>
        <ArrowLeft size={16} /> Kembali ke Hadits
      </Link>

      <div className="card" style={{ padding: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>{data.collection_name}</h1>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <span className="badge badge-emerald">Hadits No. {data.hadith_number}</span>
              {data.topic && <span className="badge badge-gold">{data.topic}</span>}
              {data.grade && <span style={{ fontSize: "0.8rem", color: "#059669", fontWeight: 700 }}>● {data.grade}</span>}
            </div>
          </div>
          <button onClick={handleShare} className="btn btn-outline" style={{ padding: "0.5rem 0.75rem" }}>
            <Share2 size={15} /> Bagikan
          </button>
        </div>

        {data.arabic_text && (
          <div style={{ background: "linear-gradient(135deg, #ecfdf5, #d1fae5)", borderRadius: 16, padding: "2rem", marginBottom: "1.5rem" }}>
            <p className="arabic-text" style={{ fontSize: "1.8rem", color: "#064e3b" }}>{data.arabic_text}</p>
          </div>
        )}

        <div style={{ padding: "1.5rem", background: "#f8fafb", borderRadius: 12, marginBottom: "1.5rem", borderLeft: "4px solid #059669" }}>
          <p style={{ fontSize: "1.05rem", color: "#1a202c", lineHeight: 1.8 }}>{data.text_indonesian}</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          {data.narrator && (
            <div style={{ padding: "1rem", background: "#f8fafb", borderRadius: 10 }}>
              <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#718096", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>PERAWI</div>
              <div style={{ fontWeight: 600, color: "#1a202c" }}>{data.narrator}</div>
            </div>
          )}
          {data.source && (
            <div style={{ padding: "1rem", background: "#f8fafb", borderRadius: 10 }}>
              <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#718096", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>SUMBER</div>
              <div style={{ fontWeight: 600, color: "#1a202c" }}>{data.source}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
