"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { User } from "@/types/domain";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  setAuthenticatedUser: (user: User) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const refreshUser = async () => {
    setLoading(true);
    try {
      setUser(await api.me());
    } catch {
      setUser(null);
      if (pathname !== "/login") router.replace("/login");
    } finally {
      setLoading(false);
    }
  };

  const setAuthenticatedUser = (nextUser: User) => {
    setUser(nextUser);
    setLoading(false);
  };

  useEffect(() => {
    void Promise.resolve().then(refreshUser);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = async () => {
    await api.logout().catch(() => undefined);
    setUser(null);
    router.replace("/login");
  };

  return <AuthContext.Provider value={{ user, loading, setAuthenticatedUser, refreshUser, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
