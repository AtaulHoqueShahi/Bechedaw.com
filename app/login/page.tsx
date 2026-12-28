"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { signIn } from "@/lib/auth-client";
import { useAuth } from "@/components/AuthProvider";
import { btnPrimary, inputCls, labelCls } from "@/components/ui";
import { dashboardPath } from "@/lib/utils";
import { apiGet } from "@/lib/api";
import type { ApiResponse, User } from "@/lib/types";

function LoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const res = await signIn.email({ email, password, callbackURL: "/" });
    if (res.error) {
      setError(res.error.message || "Invalid email or password");
      setBusy(false);
      return;
    }
    await refresh();
    let dest = sp.get("redirect") || "/";
    try {
      const me = await apiGet<ApiResponse<User>>("/users/me");
      if (!sp.get("redirect") && me.data) dest = dashboardPath(me.data.role);
    } catch { /* stay */ }
    toast.success("Welcome back!");
    router.replace(dest.startsWith("/") ? dest : "/");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Login to buy, sell and track your orders.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label htmlFor="email" className={labelCls}>Email</label><input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" autoComplete="email" /></div>
          <div><label htmlFor="password" className={labelCls}>Password</label><input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="••••••••" autoComplete="current-password" /></div>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className={`${btnPrimary} w-full py-3`}>{busy ? "Signing in…" : "Login"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">New to Bechedaw? <Link href="/register" className="font-semibold text-teal-700 hover:underline">Create an account</Link></p>
        <div className="mt-5 rounded-2xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-500">
          <p className="font-semibold text-slate-700">Demo accounts (after running the seed script):</p>
          <p>admin@bechedaw.test · buyer@bechedaw.test · seller@bechedaw.test</p>
          <p>Password: Bechedaw@123</p>
        </div>
      </div>
    </div>
  );
}
export default function LoginPage() {
  return <Suspense fallback={<div className="py-20 text-center text-slate-500">Loading…</div>}><LoginInner /></Suspense>;
}
