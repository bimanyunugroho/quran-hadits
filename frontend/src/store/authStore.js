
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authAPI } from "../services/api";

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      loading: false,

      login: async (credentials) => {
        set({ loading: true });
        try {
          const res = await authAPI.login(credentials);
          const { user, access_token, refresh_token } = res.data.data;
          localStorage.setItem("access_token", access_token);
          localStorage.setItem("refresh_token", refresh_token);
          set({ user, isAuthenticated: true, loading: false });
          return { success: true };
        } catch (err) {
          set({ loading: false });
          return { success: false, message: err.response?.data?.message || "Login gagal" };
        }
      },

      register: async (data) => {
        set({ loading: true });
        try {
          const res = await authAPI.register(data);
          const { user, access_token, refresh_token } = res.data.data;
          localStorage.setItem("access_token", access_token);
          localStorage.setItem("refresh_token", refresh_token);
          set({ user, isAuthenticated: true, loading: false });
          return { success: true };
        } catch (err) {
          set({ loading: false });
          return { success: false, message: err.response?.data?.message || "Registrasi gagal" };
        }
      },

      logout: () => {
        localStorage.clear();
        set({ user: null, isAuthenticated: false });
      },

      fetchProfile: async () => {
        try {
          const res = await authAPI.profile();
          set({ user: res.data.data });
        } catch {}
      },
    }),
    { name: "auth-store", partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }) }
  )
);

export default useAuthStore;
