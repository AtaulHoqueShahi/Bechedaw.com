"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ShoppingBag, Store } from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { useAuth } from "@/components/AuthProvider";
import { btnPrimary, inputCls, labelCls } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [type, setType] = useState<"buyer" | "seller">("buyer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
            Seller accounts can login immediately but can only list products after an admin approves you. You can also buyershop right away.
          </p>
        )}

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
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className={`${btnPrimary} w-full py-3`}>{busy ? "Creating account…" : type === "seller" ? "Create Seller Account" : "Create Buyer Account"}</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="font-semibold text-teal-700 hover:underline">Login</Link></p>
        <p className="mt-3 text-center text-xs text-slate-400">By registering you agree to our <Link href="/terms" className="underline">Terms &amp; Conditions</Link>.</p>
      </div>
    </div>
  );
}
