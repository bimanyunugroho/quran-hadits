
import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { User, Lock, Save } from "lucide-react";
import useAuthStore from "../store/authStore";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, fetchProfile } = useAuthStore();
  const [tab, setTab] = useState("profile");
  const [form, setForm] = useState({ full_name: user?.full_name || "", avatar_url: user?.avatar_url || "" });
  const [pwForm, setPwForm] = useState({ old_password: "", new_password: "", confirm: "" });

  const profileMut = useMutation({
    mutationFn: (data) => authAPI.updateProfile(data),
    onSuccess: () => { toast.success("Profil diperbarui"); fetchProfile(); },
    onError: (e) => toast.error(e.response?.data?.message || "Gagal update"),
  });

  const pwMut = useMutation({
    mutationFn: (data) => authAPI.changePassword(data),
    onSuccess: () => { toast.success("Password berhasil diubah"); setPwForm({ old_password: "", new_password: "", confirm: "" }); },
    onError: (e) => toast.error(e.response?.data?.message || "Gagal ubah password"),
  });

  const handleProfileSubmit = (e) => { e.preventDefault(); profileMut.mutate(form); };
  const handlePwSubmit = (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm) return toast.error("Password baru tidak cocok");
    pwMut.mutate({ old_password: pwForm.old_password, new_password: pwForm.new_password });
  };

  return (
    <div className="fade-in" style={{ maxWidth: 600, margin: "0 auto" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "1.5rem" }}>
        <span className="text-gradient">Profil Saya</span>
      </h1>

      {/* Avatar Card */}
      <div className="card" style={{ padding: "2rem", textAlign: "center", marginBottom: "1.5rem" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #064e3b, #059669)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem", fontSize: "2rem", fontWeight: 800, color: "white" }}>
          {user?.full_name?.[0] || user?.username?.[0] || "U"}
        </div>
        <div style={{ fontWeight: 800, fontSize: "1.25rem" }}>{user?.full_name || user?.username}</div>
        <div style={{ color: "#718096", fontSize: "0.85rem" }}>{user?.email}</div>
        <div style={{ marginTop: "0.5rem" }}>
          <span className="badge badge-emerald">{user?.role === "admin" ? "Administrator" : "Pengguna"}</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
        {[{ id: "profile", label: "Edit Profil", icon: User }, { id: "password", label: "Ubah Password", icon: Lock }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className="btn"
            style={{ background: tab === t.id ? "#059669" : "white", color: tab === t.id ? "white" : "#4a5568", border: "1.5px solid", borderColor: tab === t.id ? "#059669" : "#e2e8f0" }}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="card" style={{ padding: "2rem" }}>
          <form onSubmit={handleProfileSubmit}>
            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#4a5568", marginBottom: "0.5rem" }}>Nama Lengkap</label>
              <input className="input" value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} placeholder="Nama lengkap Anda" />
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#4a5568", marginBottom: "0.5rem" }}>URL Avatar</label>
              <input className="input" value={form.avatar_url} onChange={e => setForm(p => ({ ...p, avatar_url: e.target.value }))} placeholder="https://..." />
            </div>
            <button type="submit" className="btn btn-primary" disabled={profileMut.isPending} style={{ width: "100%", justifyContent: "center" }}>
              <Save size={15} /> {profileMut.isPending ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>
        </div>
      )}

      {tab === "password" && (
        <div className="card" style={{ padding: "2rem" }}>
          <form onSubmit={handlePwSubmit}>
            {[
              { key: "old_password", label: "Password Lama" },
              { key: "new_password", label: "Password Baru" },
              { key: "confirm", label: "Konfirmasi Password Baru" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#4a5568", marginBottom: "0.5rem" }}>{f.label}</label>
                <input className="input" type="password" value={pwForm[f.key]} onChange={e => setPwForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder="••••••••" required />
              </div>
            ))}
            <button type="submit" className="btn btn-primary" disabled={pwMut.isPending} style={{ width: "100%", justifyContent: "center" }}>
              <Lock size={15} /> {pwMut.isPending ? "Mengubah..." : "Ubah Password"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
