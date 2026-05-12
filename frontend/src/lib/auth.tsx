import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/api";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
};

type AuthState = {
  user: SessionUser | null;
  token: string | null;
};

type AuthContextValue = AuthState & {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<SessionUser>;
  register: (name: string, email: string, password: string) => Promise<SessionUser>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_TOKEN = "acme.token";
const STORAGE_USER = "acme.user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const token = localStorage.getItem(STORAGE_TOKEN);
    const userRaw = localStorage.getItem(STORAGE_USER);
    return {
      token,
      user: userRaw ? (JSON.parse(userRaw) as SessionUser) : null,
    };
  });

  useEffect(() => {
    if (state.token) {
      localStorage.setItem(STORAGE_TOKEN, state.token);
    } else {
      localStorage.removeItem(STORAGE_TOKEN);
    }
    if (state.user) {
      localStorage.setItem(STORAGE_USER, JSON.stringify(state.user));
    } else {
      localStorage.removeItem(STORAGE_USER);
    }
  }, [state]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });
    setState({ token: data.token, user: data.user });
    return data.user as SessionUser;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { data } = await api.post("/auth/register", { name, email, password });
    setState({ token: data.token, user: data.user });
    return data.user as SessionUser;
  }, []);

  const logout = useCallback(() => {
    setState({ token: null, user: null });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      isAuthenticated: !!state.token,
      login,
      register,
      logout,
    }),
    [state, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
