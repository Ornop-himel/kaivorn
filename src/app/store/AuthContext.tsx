import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authApi, setToken, ApiUser, ApiError } from "../lib/api";

interface AuthContextType {
  user: ApiUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, referralCode?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("kv_token");
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    setError(null);
    try {
      const { token, user } = await authApi.login(email, password);
      setToken(token);
      setUser(user);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not connect to the server.");
      throw e;
    }
  }

  async function register(name: string, email: string, password: string, referralCode?: string) {
    setError(null);
    try {
      const { token, user } = await authApi.register(name, email, password, referralCode);
      setToken(token);
      setUser(user);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not connect to the server.");
      throw e;
    }
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  // Re-fetches the current user — used after actions that change server-side user state
  // (e.g. spending/earning loyalty points at checkout) so the UI reflects the new balance
  // without requiring a full page reload.
  async function refreshUser() {
    if (!localStorage.getItem("kv_token")) return;
    try {
      const { user } = await authApi.me();
      setUser(user);
    } catch {
      // ignore — non-critical background refresh
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
