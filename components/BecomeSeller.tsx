"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiGet, apiPost } from "@/lib/api";
import type { ApiResponse, SellerApplication } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { Badge, btnPrimary, inputCls, labelCls } from "./ui";
import { fmtDate } from "@/lib/format";

export default function BecomeSeller() {
  const { user, refresh } = useAuth();
  const [apps, setApps] = useState<SellerApplication[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });

  const load = async () => {
    try { const r = await apiGet<ApiResponse<SellerApplication[]>>("/seller-applications/mine"); setApps(r.data || []); } catch { /* noop */ }
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (user) load(); }, [user]);

  if (!user) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-lg font-extrabold text-slate-900">Login to sell on Bechedaw</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">Create a free account, then apply to become a seller. Our admin team reviews every application.</p>
        <div className="mt-5 flex justify-center gap-2">
          <Link href="/register" className={btnPrimary}>Create account</Link>
          <Link href="/login" className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Login</Link>
        </div>
      </div>
    );
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <h2 className="text-lg font-extrabold text-emerald-900">You&apos;re an approved seller</h2>
        <p className="mt-2 text-sm text-emerald-800">You can create and manage listings from your seller dashboard.</p>
        <Link href="/dashboard/seller" className={`${btnPrimary} mt-5`}>Go to Seller Dashboard</Link>
      </div>
    );
  }

  const pending = apps.find((a) => a.status === "pending");
  const latest = apps[0];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.businessName.trim() || !form.businessDescription.trim()) { toast.error("Business name and description are required"); return; }
    if (!form.nidOrDocument.trim()) { toast.error("Please provide your NID number or document reference"); return; }
    setBusy(true);
    try {
      await apiPost("/seller-applications", form);
      toast.success("Application submitted! We'll review it shortly.");
      setForm({ businessName: "", businessDescription: "", nidOrDocument: "" });
      await Promise.all([load(), refresh()]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit application");
    } finally { setBusy(false); }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form onSubmit={submit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Seller Application</h2>
        <div>
          <label htmlFor="biz-name" className={labelCls}>Business name</label>
          <input id="biz-name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} required className={inputCls} placeholder="e.g. Dhaka Gadgets Corner" />
        </div>
        <div>
          <label htmlFor="biz-desc" className={labelCls}>Business description</label>
          <textarea id="biz-desc" value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} required rows={4} className={inputCls} placeholder="What do you sell? Where are you based? How do you handle delivery?" />
        </div>
        <div>
          <label htmlFor="biz-nid" className={labelCls}>NID / document</label>
          <input id="biz-nid" value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} required className={inputCls} placeholder="NID number or document reference / URL" />
          <p className="mt-1 text-xs text-slate-400">We use this only to verify sellers. Never shared publicly.</p>
        </div>
        <button disabled={busy || !!pending} className={`${btnPrimary} w-full py-3`}>
          {pending ? "Application pending review" : busy ? "Submitting…" : "Submit Application"}
        </button>
      </form>

      <aside className="space-y-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <h3 className="font-extrabold text-slate-900">Your application status</h3>
          {user.role === "seller" && user.sellerStatus === "pending" && !latest ? (
            <p className="mt-2 text-sm text-slate-600">You registered as a seller and your account is <Badge value="pending" /> awaiting admin approval. You can still browse and buy like any user.</p>
          ) : apps.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No applications yet. Submit the form to get started.</p>
          ) : apps.map((a) => (
            <div key={a._id} className="mt-3 rounded-2xl bg-slate-50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">{a.businessName}</p>
                <Badge value={a.status} />
              </div>
              <p className="mt-1 text-xs text-slate-500">Submitted {fmtDate(a.createdAt)}{a.reviewedAt ? ` · Reviewed ${fmtDate(a.reviewedAt)}` : ""}</p>
            </div>
          ))}
        </div>
        <div className="rounded-3xl bg-[#0b1e2d] p-6 text-white">
          <h3 className="font-extrabold">How approval works</h3>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-300">
            <li>Submit your business details and NID.</li>
            <li>An admin reviews your application.</li>
            <li>Once approved, create listings from your seller dashboard.</li>
            <li>Listings go live after moderation.</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
