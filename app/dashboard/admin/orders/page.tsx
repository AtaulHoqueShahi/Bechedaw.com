"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import type { ApiResponse, Order, Pagination } from "@/lib/types";
import { Badge, ConfirmButton, EmptyState, btnGhost } from "@/components/ui";
import { bdt, fmtDate } from "@/lib/format";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState<Pagination | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [status, setStatus] = useState("");
  const [payStatus, setPayStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const q = new URLSearchParams({ page: String(pageNum), limit: "15" });
      if (status) q.set("status", status);
      if (payStatus) q.set("paymentStatus", payStatus);
      const r = await apiGet<ApiResponse<Order[]>>(`/orders/admin/all?${q.toString()}`);
      setOrders(r.data || []); setPage(r.pagination || null);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [pageNum, status, payStatus]); // eslint-disable-line

  async function refund(id: string) {
    try { await apiPatch(`/orders/${id}/status`, { status: "refunded" }); toast.success("Order marked refunded"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Manage Orders" subtitle="All platform orders. Filter by status and payment state." items={adminItems()}>
        <div className="mb-5 flex flex-wrap gap-2">
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPageNum(1); }} aria-label="Order status" className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
            <option value="">All order statuses</option>
            {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
          <select value={payStatus} onChange={(e) => { setPayStatus(e.target.value); setPageNum(1); }} aria-label="Payment status" className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
            <option value="">All payment statuses</option>
            {["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        : orders.length === 0 ? <EmptyState title="No orders match" hint="Try different filters." />
        : (
          <>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-[860px] w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Order", "Listing", "Buyer", "Seller", "Amount", "Statuses", "Actions"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((o) => (
                      <tr key={o._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3"><p className="font-mono text-xs">#{o._id.slice(-8)}</p><p className="text-xs text-slate-400">{fmtDate(o.createdAt)}</p></td>
                        <td className="px-4 py-3 font-medium">{o.listingTitle || "Listing"}</td>
                        <td className="px-4 py-3">{o.buyer?.name || "—"}<span className="block text-xs text-slate-400">{o.buyer?.email}</span></td>
                        <td className="px-4 py-3">{o.seller?.businessName || o.seller?.name || "—"}</td>
                        <td className="px-4 py-3 font-bold">{bdt(o.amount)}</td>
                        <td className="px-4 py-3"><span className="flex gap-1"><Badge value={o.status} /><Badge value={o.paymentStatus} /></span></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {o.status === "delivered" && o.paymentStatus === "paid" && (
                              <ConfirmButton onConfirm={() => refund(o._id)} confirmText="Mark this order as refunded?" className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100">Refund</ConfirmButton>
                            )}
                            <Link href={`/dashboard/user/orders/${o._id}`} className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200">Details</Link>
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
