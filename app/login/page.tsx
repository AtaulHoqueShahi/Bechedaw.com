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

// Absolute frontend origin for OAuth return (relative "/" would resolve to the API origin :5000).
const FRONTEND_ORIGIN = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000";

function LoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState("");

  async function googleLogin() {
    setError("");
    setGoogleBusy(true);
    try {
      const res = await signIn.social({ provider: "google", callbackURL: `${FRONTEND_ORIGIN}/` });
      if (res.error) {
        setError(res.error.message || "Google sign-in could not be started. Please try email login.");
        setGoogleBusy(false);
      }
      // On success Better Auth redirects the browser to Google.
    } catch {
      setError("Google sign-in could not be started. Please try email login.");
      setGoogleBusy(false);
    }
  }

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
        <button
          type="button"
          onClick={googleLogin}
          disabled={googleBusy || busy}
          className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l-.02.15 3.5 2.7.24.02c2.2-2 3.5-5 3.5-8.8z" />
            <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.8-2.9c-1 .7-2.4 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5l-.14.01-3.7 2.9-.05.13C3.4 21.3 7.3 24 12 24z" />
            <path fill="#FBBC05" d="M5.3 14.4c-.24-.7-.38-1.5-.38-2.4s.14-1.7.37-2.4l-.01-.16-3.76-2.9-.12.06C.5 8.4 0 10.1 0 12s.5 3.6 1.4 5.4l3.9-3z" />
            <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.4 2.7 1.4 6.6l3.9 3c.9-2.8 3.6-4.9 6.7-4.9z" />
          </svg>
          {googleBusy ? "Redirecting to Google…" : "Continue with Google"}
        </button>
        <div className="my-4 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-slate-400">or continue with email</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div><label htmlFor="email" className={labelCls}>Email</label><input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" autoComplete="email" /></div>
          <div><label htmlFor="password" className={labelCls}>Password</label><input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="••••••••" autoComplete="current-password" /></div>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}
          <button disabled={busy || googleBusy} className={`${btnPrimary} w-full py-3`}>{busy ? "Signing in…" : "Login"}</button>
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
