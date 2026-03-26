
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [form, setForm] = useState({ username: "", email: "", password: "", full_name: "" });
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) return toast.error("Password minimal 8 karakter");
    const res = await register(form);
    if (res.success) { toast.success("Registrasi berhasil! Selamat datang."); navigate("/"); }
    else toast.error(res.message);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)", padding: "1rem" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ width: 64, height: 64, background: "linear-gradient(135deg, #d4a843, #f0c86a)", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem", fontSize: "2rem" }}>☪</div>
          <h1 style={{ color: "white", fontSize: "1.75rem", fontWeight: 800 }}>Al-Ilm</h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.9rem" }}>Bergabung dan mulai belajar Islam</p>
        </div>

        <div style={{ background: "white", borderRadius: 20, padding: "2rem", boxShadow: "0 24px 64px rgba(0,0,0,0.2)" }}>
          <h2 style={{ fontWeight: 800, fontSize: "1.5rem", marginBottom: "0.25rem" }}>Daftar Akun</h2>
          <p style={{ color: "#718096", fontSize: "0.875rem", marginBottom: "1.5rem" }}>Buat akun baru secara gratis</p>

          <form onSubmit={handleSubmit}>
            {[
              { key: "full_name", label: "Nama Lengkap", type: "text", placeholder: "Nama lengkap Anda" },
              { key: "username", label: "Username", type: "text", placeholder: "username unik" },
              { key: "email", label: "Email", type: "email", placeholder: "email@contoh.com" },
              { key: "password", label: "Password", type: "password", placeholder: "Min. 8 karakter" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: "1.1rem" }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#4a5568", marginBottom: "0.4rem" }}>{f.label}</label>
                <input className="input" type={f.type} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} required />
              </div>
            ))}
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: "0.875rem", fontSize: "1rem", marginTop: "0.5rem" }}>
              {loading ? "Mendaftar..." : "Daftar Sekarang"}
            </button>
          </form>

          <div style={{ marginTop: "1.5rem", textAlign: "center", color: "#718096", fontSize: "0.875rem" }}>
            Sudah punya akun?{" "}
            <Link to="/login" style={{ color: "#059669", fontWeight: 700, textDecoration: "none" }}>Masuk di sini</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
