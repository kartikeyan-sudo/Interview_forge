import { useState, useCallback, type ReactNode } from "react";
import { AuthContext, type AuthContextValue } from "./AuthContext";
import type { User } from "@/types";
import { api } from "@/lib/api";
import { useEffect } from "react";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(
    localStorage.getItem("access_token"),
  );
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem("access_token");
    api.post("/auth/logout").catch(() => {});
  }, []);

  // Fetch /me on mount if token exists
  useEffect(() => {
    if (!accessToken) {
      setIsLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.data))
      .catch(() => {
        logout();
      })
      .finally(() => setIsLoading(false));
  }, [accessToken, logout]);

  const handleSetAccessToken = useCallback((token: string | null) => {
    if (token) localStorage.setItem("access_token", token);
    else localStorage.removeItem("access_token");
    setAccessToken(token);
  }, []);

  const value: AuthContextValue = {
    user,
    accessToken,
    isAuthenticated: !!user,
    isLoading,
    setUser,
    setAccessToken: handleSetAccessToken,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
