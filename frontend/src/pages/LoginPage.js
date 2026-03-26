
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [form, setForm] = useState({ username: "", password: "" });
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await login(form);
    if (res.success) { toast.success("Selamat datang kembali!"); navigate("/"); }
    else toast.error(res.message);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)", padding: "1rem" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ width: 64, height: 64, background: "linear-gradient(135deg, #d4a843, #f0c86a)", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem", fontSize: "2rem" }}>☪</div>
          <h1 style={{ color: "white", fontSize: "1.75rem", fontWeight: 800 }}>Al-Ilm</h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.9rem" }}>Sistem Informasi Quran & Hadits</p>
        </div>

        <div style={{ background: "white", borderRadius: 20, padding: "2rem", boxShadow: "0 24px 64px rgba(0,0,0,0.2)" }}>
          <h2 style={{ fontWeight: 800, fontSize: "1.5rem", marginBottom: "0.25rem" }}>Masuk</h2>
          <p style={{ color: "#718096", fontSize: "0.875rem", marginBottom: "1.5rem" }}>Masuk ke akun Anda</p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#4a5568", marginBottom: "0.5rem" }}>Username atau Email</label>
              <input className="input" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} placeholder="username / email" required />
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#4a5568", marginBottom: "0.5rem" }}>Password</label>
              <input className="input" type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "0.875rem", fontSize: "1rem" }}>
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <div style={{ marginTop: "1.5rem", textAlign: "center", color: "#718096", fontSize: "0.875rem" }}>
            Belum punya akun?{" "}
            <Link to="/register" style={{ color: "#059669", fontWeight: 700, textDecoration: "none" }}>Daftar sekarang</Link>
          </div>

          <div style={{ marginTop: "1rem", padding: "0.875rem", background: "#ecfdf5", borderRadius: 10, fontSize: "0.8rem", color: "#4a5568" }}>
            <strong>Demo Admin:</strong> username: admin | password: Admin@1234
          </div>
        </div>
      </div>
    </div>
  );
}
