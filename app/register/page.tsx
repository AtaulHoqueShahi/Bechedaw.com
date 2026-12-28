"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ShoppingBag, Store } from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { useAuth } from "@/components/AuthProvider";
import { btnPrimary, inputCls, labelCls } from "@/components/ui";
import { cn } from "@/lib/utils";

// Absolute frontend origin for OAuth return (relative "/" would resolve to the API origin :5000).
const FRONTEND_ORIGIN = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [type, setType] = useState<"buyer" | "seller">("buyer");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState("");

  async function googleLogin() {
    setError("");
    setGoogleBusy(true);
    try {
      const res = await signIn.social({ provider: "google", callbackURL: `${FRONTEND_ORIGIN}/` });
      if (res.error) {
        setError(res.error.message || "Google sign-up could not be started. Please try email registration.");
        setGoogleBusy(false);
      }
      // On success Better Auth redirects the browser to Google, then back as a normal buyer account.
    } catch {
      setError("Google sign-up could not be started. Please try email registration.");
      setGoogleBusy(false);
    }
  }

  const pwError =
    password.length > 0 && password.length < 6 ? "At least 6 characters"
    : password.length > 0 && !/[A-Z]/.test(password) ? "Needs one uppercase letter"
    : password.length > 0 && !/[a-z]/.test(password) ? "Needs one lowercase letter"
    : "";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pwError) { setError(`Password is invalid: ${pwError}`); return; }
    setBusy(true); setError("");
    const res = await signUp.email({
      name, email, password,
      image: image || undefined,
      // Custom additionalField on the server (registrationType: buyer | seller)
      registrationType: type,
    } as Parameters<typeof signUp.email>[0] & { registrationType: "buyer" | "seller" });
    if (res.error) {
      setError(res.error.message || "Registration failed");
      setBusy(false);
      return;
    }
    await refresh();
    toast.success(type === "seller" ? "Account created! Your seller application is pending admin approval." : "Account created — welcome to Bechedaw!");
    router.replace(type === "seller" ? "/dashboard/seller" : "/dashboard/user");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500">Buy finds, or sell your own — it&apos;s free.</p>

        <div className="mt-6 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
          <button type="button" onClick={() => setType("buyer")} aria-pressed={type === "buyer"}
            className={cn("flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-semibold transition",
              type === "buyer" ? "border-teal-600 bg-teal-50 text-teal-900 ring-2 ring-teal-600/20" : "border-slate-300 text-slate-600 hover:border-teal-600")}>
            <ShoppingBag className="h-4 w-4" /> I want to Buy
          </button>
          <button type="button" onClick={() => setType("seller")} aria-pressed={type === "seller"}
            className={cn("flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-semibold transition",
              type === "seller" ? "border-teal-600 bg-teal-50 text-teal-900 ring-2 ring-teal-600/20" : "border-slate-300 text-slate-600 hover:border-teal-600")}>
            <Store className="h-4 w-4" /> I want to Sell
          </button>
        </div>
        {type === "seller" && (
          <p className="mt-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
            Seller accounts can login immediately but can only list products after an admin approves you. You can also buyershop right away. Google sign-up creates a buyer account — use the email form below to register as a seller.
          </p>
        )}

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
          <span className="text-xs font-medium text-slate-400">or register with email</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}

        <form onSubmit={submit} className="mt-5 space-y-4">
          <div><label htmlFor="name" className={labelCls}>Full name</label><input id="name" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Your name" autoComplete="name" /></div>
          <div><label htmlFor="email" className={labelCls}>Email</label><input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" autoComplete="email" /></div>
          <div>
            <label htmlFor="password" className={labelCls}>Password</label>
            <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="Minimum 6 characters" autoComplete="new-password" aria-describedby="pw-hint" />
            <p id="pw-hint" className={cn("mt-1 text-xs", pwError ? "text-red-600" : "text-slate-400")}>
              {pwError || "At least 6 characters with one uppercase and one lowercase letter."}
            </p>
          </div>
          <div><label htmlFor="image" className={labelCls}>Profile image URL <span className="font-normal text-slate-400">(optional)</span></label><input id="image" value={image} onChange={(e) => setImage(e.target.value)} className={inputCls} placeholder="https://…" /></div>
          <button disabled={busy || googleBusy} className={`${btnPrimary} w-full py-3`}>{busy ? "Creating account…" : type === "seller" ? "Create Seller Account" : "Create Buyer Account"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="font-semibold text-teal-700 hover:underline">Login</Link></p>
        <p className="mt-3 text-center text-xs text-slate-400">By registering you agree to our <Link href="/terms" className="underline">Terms &amp; Conditions</Link>.</p>
      </div>
    </div>
  );
}
