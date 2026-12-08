"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/api/axios";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Helper membaca role sesuai RoleSeeder (1: Administrator, 2: Organizer, 3: Participant, 4: Checker)
  const getUserRole = (userData) => {
    if (!userData) return null;

    const rawRoleName = typeof userData.role === "string" ? userData.role : userData.role?.role_name || userData.role?.name;

    if (rawRoleName) {
      const normalized = rawRoleName.toLowerCase();
      if (normalized === "administrator" || normalized === "admin") return "admin";
      if (normalized === "organizer") return "organizer";
      if (normalized === "participant") return "participant";
      if (normalized === "checker") return "checker";
    }

    const roleId = Number(userData.role_id);
    if (roleId === 1) return "admin";
    if (roleId === 2) return "organizer";
    if (roleId === 3) return "participant";
    if (roleId === 4) return "checker";

    return "participant";
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");

      if (token) {
        if (savedUser && savedUser !== "undefined") {
          try {
            setUser(JSON.parse(savedUser));
          } catch {
            localStorage.removeItem("user");
          }
        }
        try {
          // Disesuaikan dengan routes/api.php backend Arya (/profile)
          const res = await api.get("/profile");
          const userData = res.data.data || res.data.user || res.data;
          setUser(userData);
          localStorage.setItem("user", JSON.stringify(userData));
        } catch (error) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // const login = async (email, password, captchaToken) => {
  const login = async (email, password) => {
    // 1. Kirim kredensial ke POST /api/login untuk mendapatkan token
    // const res = await api.post('/login', { email, password });
    const res = await api.post("/login", {
      email,
      password,
      // captcha_token: captchaToken,
    });
    const token = res.data.token || res.data.access_token || res.data.data?.token;

    if (!token) {
      throw new Error("Token autentikasi tidak ditemukan pada respons server.");
    }

    // Simpan token lebih dulu agar Axios interceptor otomatis menyertakan Bearer token
    localStorage.setItem("token", token);

    // 2. Ambil data user dari GET /api/profile karena POST /login hanya mengembalikan token
    let userData = res.data.user || res.data.data?.user;
    if (!userData) {
      const profileRes = await api.get("/profile");
      userData = profileRes.data.data || profileRes.data.user || profileRes.data;
    }

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    const role = getUserRole(userData);
    if (role === "admin") router.push("/admin/users");
    else if (role === "organizer") router.push("/organizer/events");
    else if (role === "checker") router.push("/checker/events");
    else router.push("/");
  };

  const register = async (formData) => {
    const res = await api.post("/register", formData);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      // Tetap lanjut hapus sesi lokal meski token sudah kedaluwarsa
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      router.push("/login");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: getUserRole(user),
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
