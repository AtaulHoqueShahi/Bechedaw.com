"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import type { Role } from "@/lib/types";

/** Client-side guard (backend enforces all permissions too). Shows a loader, never a wrong dashboard flash. */
export default function RouteGuard({ children, roles, requireApprovedSeller = false }: {
  children: ReactNode;
  roles?: Role[];
  requireApprovedSeller?: boolean;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) { router.replace("/login"); return; }
    if (roles && !roles.includes(user.role)) { router.replace("/unauthorized"); return; }
    if (requireApprovedSeller && !(user.role === "seller" && user.sellerStatus === "approved")) {
      router.replace("/dashboard/seller");
    }
  }, [user, loading, roles, requireApprovedSeller, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center" role="status" aria-live="polite">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-teal-600 border-t-transparent" />
        <p className="mt-4 text-sm text-slate-500">Loading your dashboard…</p>
      </div>
    );
  }
  if (roles && !roles.includes(user.role)) return null;
  return <>{children}</>;
}
