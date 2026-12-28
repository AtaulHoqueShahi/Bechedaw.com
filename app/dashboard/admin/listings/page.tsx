"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Eye, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import type { ApiResponse, Listing, Pagination } from "@/lib/types";
import { Badge, ConfirmButton, EmptyState, btnGhost, inputCls } from "@/components/ui";
import { bdt, conditionLabel } from "@/lib/format";
import { FALLBACK_IMG } from "@/components/ListingCard";

function AdminListingsInner() {
  const sp = useSearchParams();
  const [items, setItems] = useState<Listing[]>([]);
  const [page, setPage] = useState<Pagination | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [q, setQ] = useState(sp.get("search") || "");
  const [status, setStatus] = useState(sp.get("status") || "");
  const [sort, setSort] = useState(sp.get("sort") === "price-asc" ? "price-asc" : "newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(pageNum), limit: "15" });
      if (q) params.set("search", q);
      if (status) params.set("status", status);
      if (sort !== "newest") params.set("sort", sort);
      const r = await apiGet<ApiResponse<Listing[]>>(`/listings/admin/all?${params.toString()}`);
      setItems(r.data || []); setPage(r.pagination || null);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [pageNum, status, sort]); // eslint-disable-line

  async function moderate(id: string, action: string) {
    try { await apiPatch(`/listings/${id}/moderate`, { action }); toast.success(`Listing ${action}ed`); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Manage Listings" subtitle="Approve, reject, feature or remove any listing." items={adminItems()}>
        <form onSubmit={(e) => { e.preventDefault(); setPageNum(1); load(); }} className="mb-5 flex flex-wrap gap-2">
          <div className="relative min-w-56 flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, description, location…" aria-label="Search listings" className={`${inputCls} pl-9`} />
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPageNum(1); }} aria-label="Filter status" className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
            <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="sold">Sold</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
            <option value="newest">Newest</option><option value="price-asc">Price ↑</option><option value="price-desc">Price ↓</option><option value="popular">Most viewed</option>
          </select>
          <button type="submit" className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">Search</button>
        </form>
        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        : items.length === 0 ? <EmptyState title="No listings match" hint="Try another search or status filter." />
        : (
          <>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-[820px] w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Listing", "Seller", "Price", "Condition", "Status", "Views", "Moderation"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((l) => (
                      <tr key={l._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3"><div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={l.images?.[0] || FALLBACK_IMG} alt="" className="h-11 w-14 rounded-lg object-cover" />
                          <div><p className="max-w-52 truncate font-semibold text-slate-900">{l.title}</p><p className="text-xs text-slate-400">{l.category?.name || "—"} · {l.location}</p></div>
                        </div></td>
                        <td className="px-4 py-3">{l.seller?.businessName || l.seller?.name || "—"}</td>
                        <td className="px-4 py-3 font-bold">{bdt(l.price)}</td>
                        <td className="px-4 py-3 capitalize">{conditionLabel[l.condition] || l.condition}</td>
                        <td className="px-4 py-3"><Badge value={l.status} />{l.isFeatured && <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">Featured</span>}</td>
                        <td className="px-4 py-3">{l.views ?? 0}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1">
                            <a href={`/listings/${l._id}`} target="_blank" rel="noreferrer" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="View"><Eye className="h-4 w-4" /></a>
                            {l.status === "pending" && <><button onClick={() => moderate(l._id, "approve")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"><Check className="h-3.5 w-3.5" /> Approve</button>
                            <button onClick={() => moderate(l._id, "reject")} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"><X className="h-3.5 w-3.5" /> Reject</button></>}
                            <button onClick={() => moderate(l._id, l.isFeatured ? "unfeature" : "feature")} className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"><Star className="h-3.5 w-3.5" /> {l.isFeatured ? "Unfeature" : "Feature"}</button>
                            <ConfirmButton onConfirm={() => moderate(l._id, "remove")} confirmText="Remove this listing permanently?" className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Remove</ConfirmButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            {page && page.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3 text-sm">
                <button disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)} className={`${btnGhost} disabled:opacity-40`}>Previous</button>
                <span>Page {pageNum} of {page.totalPages} ({page.total})</span>
                <button disabled={pageNum >= page.totalPages} onClick={() => setPageNum((p) => p + 1)} className={`${btnGhost} disabled:opacity-40`}>Next</button>
              </div>
            )}
          </>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
export default function AdminListingsPage() {
  return <Suspense fallback={<div className="py-20 text-center text-slate-500">Loading…</div>}><AdminListingsInner /></Suspense>;
}
