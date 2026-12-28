"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { sellerItems } from "@/components/DashboardShell";
import { apiGet, apiDelete } from "@/lib/api";
import type { ApiResponse, Listing, Pagination } from "@/lib/types";
import { Badge, ConfirmButton, EmptyState, btnPrimary } from "@/components/ui";
import { bdt, conditionLabel } from "@/lib/format";
import { FALLBACK_IMG } from "@/components/ListingCard";

export default function SellerListingsPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [page, setPage] = useState<Pagination | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const q = new URLSearchParams({ page: String(pageNum), limit: "12" });
      if (status) q.set("status", status);
      const r = await apiGet<ApiResponse<Listing[]>>(`/listings/mine?${q.toString()}`);
      setItems(r.data || []); setPage(r.pagination || null);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [pageNum, status]); // eslint-disable-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect

  async function remove(id: string) {
    try { await apiDelete(`/listings/${id}`); toast.success("Listing removed"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <RouteGuard roles={["seller"]}>
      <DashboardShell title="My Listings" subtitle="Create, edit and track your listings." items={sellerItems()}>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPageNum(1); }} aria-label="Filter by status" className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
            <option value="">All statuses</option>
            <option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="sold">Sold</option>
          </select>
          <Link href="/dashboard/seller/listings/create" className={`${btnPrimary} ml-auto`}><PlusCircle className="h-4 w-4" /> New Listing</Link>
        </div>
        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        ) : items.length === 0 ? (
          <EmptyState title="No listings yet" hint="Create your first listing — it will go live after admin approval." action={<Link href="/dashboard/seller/listings/create" className={btnPrimary}>Create Listing</Link>} />
        ) : (
          <>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-[720px] w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>{["Listing", "Price", "Condition", "Status", "Views", "Actions"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((l) => (
                      <tr key={l._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={l.images?.[0] || FALLBACK_IMG} alt="" className="h-11 w-14 rounded-lg object-cover" />
                            <div className="min-w-0"><p className="max-w-56 truncate font-semibold text-slate-900">{l.title}</p><p className="text-xs text-slate-400">{l.location}</p></div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-bold">{bdt(l.price)}</td>
                        <td className="px-4 py-3 capitalize">{conditionLabel[l.condition] || l.condition}</td>
                        <td className="px-4 py-3"><Badge value={l.status} />{l.isFeatured && <span className="ml-1.5 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">Featured</span>}</td>
                        <td className="px-4 py-3"><span className="inline-flex items-center gap-1"><Eye className="h-4 w-4 text-slate-400" />{l.views ?? 0}</span></td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Link href={`/listings/${l._id}`} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="View listing"><Eye className="h-4 w-4" /></Link>
                            <Link href={`/dashboard/seller/listings/${l._id}/edit`} className="rounded-lg p-1.5 text-teal-700 hover:bg-teal-50" aria-label="Edit listing"><Pencil className="h-4 w-4" /></Link>
                            <ConfirmButton onConfirm={() => remove(l._id)} confirmText="Remove this listing? Past orders are kept safely." className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" ><span className="flex items-center"><Trash2 className="h-4 w-4" /></span></ConfirmButton>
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
