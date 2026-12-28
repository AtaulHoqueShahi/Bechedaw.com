"use client";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { btnPrimary, btnGhost } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";
import { dashboardPath } from "@/lib/utils";

export default function UnauthorizedPage() {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600"><ShieldAlert className="h-8 w-8" /></span>
      <h1 className="mt-5 text-2xl font-extrabold text-slate-900">403 — Access denied</h1>
      <p className="mt-2 text-slate-500">Your account doesn&apos;t have permission to view this page. This can happen when visiting an admin or seller area with a different role.</p>
      <div className="mt-6 flex justify-center gap-2">
        {user ? <Link href={dashboardPath(user.role)} className={btnPrimary}>Go to my dashboard</Link> : <Link href="/login" className={btnPrimary}>Login</Link>}
        <Link href="/" className={btnGhost}>Home</Link>
      </div>
    </div>
  );
}
