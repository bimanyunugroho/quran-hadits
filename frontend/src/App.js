
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import useAuthStore from "./store/authStore";
import Layout from "./components/layout/Layout";
import HomePage from "./pages/HomePage";
import QuranPage from "./pages/QuranPage";
import SurahDetailPage from "./pages/SurahDetailPage";
import HadithPage from "./pages/HadithPage";
import HadithDetailPage from "./pages/HadithDetailPage";
import BookmarkPage from "./pages/BookmarkPage";
import ProfilePage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SearchPage from "./pages/SearchPage";
import "./App.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 5 * 60 * 1000, retry: 1 } },
});

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Toaster position="top-right" toastOptions={{ style: { fontFamily: "Plus Jakarta Sans, sans-serif", fontSize: "0.875rem" } }} />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="quran" element={<QuranPage />} />
            <Route path="quran/:id" element={<SurahDetailPage />} />
            <Route path="hadith" element={<HadithPage />} />
            <Route path="hadith/:id" element={<HadithDetailPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="bookmarks" element={<ProtectedRoute><BookmarkPage /></ProtectedRoute>} />
            <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          </Route>
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}
