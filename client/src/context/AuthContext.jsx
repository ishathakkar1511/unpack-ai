import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("unpackai_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem("unpackai_token"))
      .finally(() => setLoading(false));
  }, []);

  // No longer logs the user in - the account is unverified until the OTP step.
  // Returns the response data so the Register page knows where to send the user next.
  async function register(name, email, password) {
    const res = await api.post("/auth/register", { name, email, password });
    return res.data;
  }

  // This is the new "real" login moment for a freshly registered account -
  // a correct code is what actually issues the token now.
  async function verifyOtp(email, code) {
    const res = await api.post("/auth/verify-otp", { email, code });
    localStorage.setItem("unpackai_token", res.data.token);
    setUser(res.data.user);
  }

  async function resendOtp(email) {
    const res = await api.post("/auth/resend-otp", { email });
    return res.data;
  }

  async function forgotPassword(email) {
    const res = await api.post("/auth/forgot-password", { email });
    return res.data;
  }

  async function resetPassword(email, code, newPassword) {
    const res = await api.post("/auth/reset-password", {
      email,
      code,
      newPassword,
    });
    return res.data;
  }

  async function login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("unpackai_token", res.data.token);
    setUser(res.data.user);
  }

  function logout() {
    localStorage.removeItem("unpackai_token");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, register, verifyOtp, resendOtp, login, logout, forgotPassword, resetPassword }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
