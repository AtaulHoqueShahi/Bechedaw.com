"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath } from "@/lib/utils";

export default function DashboardIndex() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    router.replace(user ? dashboardPath(user.role) : "/login");
  }, [user, loading, router]);
  return <div className="py-24 text-center text-slate-500" role="status">Redirecting to your dashboard…</div>;
}
