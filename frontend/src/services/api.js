
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      const refresh = localStorage.getItem("refresh_token");
      if (refresh) {
        try {
          const res = await axios.post(`${API_URL}/auth/refresh`, { refresh_token: refresh });
          localStorage.setItem("access_token", res.data.data.access_token);
          localStorage.setItem("refresh_token", res.data.data.refresh_token);
          err.config.headers.Authorization = `Bearer ${res.data.data.access_token}`;
          return api(err.config);
        } catch {
          localStorage.clear();
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  profile: () => api.get("/auth/profile"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (data) => api.put("/auth/change-password", data),
};

export const quranAPI = {
  getSurahs: () => api.get("/quran/surahs"),
  getSurah: (id) => api.get(`/quran/surahs/${id}`),
  getAyah: (surahId, ayahNum) => api.get(`/quran/surahs/${surahId}/ayahs/${ayahNum}`),
  search: (q, type) => api.get("/quran/search", { params: { q, type } }),
  getDailyVerse: () => api.get("/quran/daily-verse"),
};

export const hadithAPI = {
  getCollections: () => api.get("/hadith/collections"),
  getByCollection: (slug, params) => api.get(`/hadith/collections/${slug}`, { params }),
  getById: (id) => api.get(`/hadith/hadiths/${id}`),
  search: (q, collection) => api.get("/hadith/search", { params: { q, collection } }),
  getTopics: () => api.get("/hadith/topics"),
  getRandom: () => api.get("/hadith/random"),
};

export const bookmarkAPI = {
  getAll: (type) => api.get("/bookmarks", { params: { type } }),
  add: (data) => api.post("/bookmarks", data),
  remove: (id) => api.delete(`/bookmarks/${id}`),
};

export const statsAPI = {
  getStats: () => api.get("/stats"),
};

export default api;
