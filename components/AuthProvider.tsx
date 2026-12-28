"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useSession, signOut as baSignOut } from "@/lib/auth-client";
import { apiGet } from "@/lib/api";
import type { ApiResponse, User } from "@/lib/types";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}
const Ctx = createContext<AuthCtx>({ user: null, loading: true, refresh: async () => {}, logout: async () => {} });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await apiGet<ApiResponse<User>>("/users/me");
      setUser(res.data ?? null);
    } catch {
      // A transient API failure must never destroy a valid session display:
      // fall back to the Better Auth session profile while keeping state.
      setUser((prev) => prev);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await apiGet<ApiResponse<User>>("/users/me");
        if (!cancelled) setUser(res.data ?? null);
      } catch {
        if (!cancelled)
          setUser({
            _id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            image: session.user.image ?? null,
            role: ((session.user as unknown as Record<string, unknown>).role as User["role"]) || "user",
            sellerStatus: ((session.user as unknown as Record<string, unknown>).sellerStatus as User["sellerStatus"]) ?? null,
          });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, isPending]);

  const logout = useCallback(async () => {
    await baSignOut({ fetchOptions: { credentials: "include" } }).catch(() => {});
    setUser(null);
  }, []);

  return <Ctx.Provider value={{ user, loading: loading || isPending, refresh, logout }}>{children}</Ctx.Provider>;
}
