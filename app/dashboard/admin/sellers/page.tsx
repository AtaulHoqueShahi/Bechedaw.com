"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban, Check, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import type { ApiResponse, SellerApplication, User, Pagination } from "@/lib/types";
import { Badge, ConfirmButton, EmptyState } from "@/components/ui";
import { fmtDate, initials } from "@/lib/format";

function SellersInner() {
  const sp = useSearchParams();
  const [apps, setApps] = useState<SellerApplication[]>([]);
  const [page, setPage] = useState<Pagination | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [status, setStatus] = useState(sp.get("status") || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const q = new URLSearchParams({ page: String(pageNum), limit: "15" });
      if (status) q.set("status", status);
      const r = await apiGet<ApiResponse<SellerApplication[]>>(`/seller-applications?${q.toString()}`);
      setApps(r.data || []); setPage(r.pagination || null);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [pageNum, status]); // eslint-disable-line

  async function review(id: string, s: "approved" | "rejected") {
    try { await apiPatch(`/seller-applications/${id}`, { status: s }); toast.success(`Application ${s}`); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Sellers & Applications" subtitle="Approve or reject seller applications; suspend seller accounts." items={adminItems()}>
        <div className="mb-5 flex flex-wrap gap-2">
          {["", "pending", "approved", "rejected"].map((s) => (
            <button key={s || "all"} onClick={() => { setStatus(s); setPageNum(1); }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${status === s ? "bg-teal-700 text-white" : "border border-slate-300 bg-white text-slate-600 hover:border-teal-600"}`}>
              {s ? s[0].toUpperCase() + s.slice(1) : "All"}
            </button>
          ))}
        </div>
        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        : apps.length === 0 ? <EmptyState title="No applications in this filter" hint="Applications from buyers will appear here for review." />
        : (
          <>
            <div className="space-y-3">
              {apps.map((a) => (
                <article key={a._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 font-bold text-white">{initials(a.user?.name || a.businessName)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900">{a.businessName} <span className="font-normal text-slate-500">· {a.user?.name}</span></p>
                      <p className="text-sm text-slate-500">{a.user?.email} · Applied {fmtDate(a.createdAt)}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{a.businessDescription}</p>
                      <p className="mt-1 text-xs text-slate-400">NID/document: {a.nidOrDocument}</p>
                    </div>
                    <Badge value={a.status} />
                  </div>
                  {a.status === "pending" && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button onClick={() => review(a._id, "approved")} className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"><Check className="h-4 w-4" /> Approve Seller</button>
                      <ConfirmButton onConfirm={() => review(a._id, "rejected")} confirmText="Reject this seller application?" className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"><X className="h-4 w-4" /> Reject</ConfirmButton>
                    </div>
                  )}
                </article>
              ))}
            </div>
            <SellerAccounts />
            {page && page.totalPages > 1 && (
              <div className="mt-5 flex items-center justify-center gap-3 text-sm">
                <button disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40">Previous</button>
                <span>Page {pageNum} of {page.totalPages}</span>
                <button disabled={pageNum >= page.totalPages} onClick={() => setPageNum((p) => p + 1)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-40">Next</button>
              </div>
            )}
          </>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}

function SellerAccounts() {
  const [sellers, setSellers] = useState<User[]>([]);
  useEffect(() => {
    apiGet<ApiResponse<User[]>>("/users?role=seller&limit=30").then((r) => setSellers(r.data || [])).catch(() => {});
  }, []);
  async function patch(id: string, body: Record<string, unknown>, msg: string) {
    try { await apiPatch(`/users/${id}`, body); toast.success(msg); const r = await apiGet<ApiResponse<User[]>>("/users?role=seller&limit=30"); setSellers(r.data || []); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }
  if (!sellers.length) return null;
  return (
    <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6">
      <h2 className="font-extrabold text-slate-900">Seller Accounts</h2>
      <ul className="mt-4 divide-y divide-slate-100">
        {sellers.map((s) => (
          <li key={s._id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="flex-1 min-w-48">
              <span className="block text-sm font-semibold text-slate-900">{s.businessName || s.name} {s.isBanned && <span className="text-red-600">(banned)</span>}</span>
              <span className="block text-xs text-slate-400">{s.email}</span>
            </span>
            <Badge value={s.sellerStatus || "pending"} />
            <Link href={`/dashboard/admin/listings?search=${encodeURIComponent(s.businessName || s.name)}`} className="text-xs font-semibold text-teal-700 hover:underline">View listings</Link>
            {s.isBanned
              ? <button onClick={() => patch(s._id, { isBanned: false }, "Seller reinstated")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700"><ShieldCheck className="h-3.5 w-3.5" /> Reinstate</button>
              : <button onClick={() => patch(s._id, { isBanned: true }, "Seller suspended")} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600"><Ban className="h-3.5 w-3.5" /> Suspend</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AdminSellersPage() {
  return <Suspense fallback={<div className="py-20 text-center text-slate-500">Loading…</div>}><SellersInner /></Suspense>;
}
