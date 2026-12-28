"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Truck } from "lucide-react";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { sellerItems } from "@/components/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import type { ApiResponse, Order } from "@/lib/types";
import { Badge, EmptyState, btnPrimary } from "@/components/ui";
import { bdt, fmtDate, initials } from "@/lib/format";

export default function SellerSalesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const r = await apiGet<ApiResponse<Order[]>>("/orders/seller?limit=50");
      setOrders(r.data || []);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, []);

  async function ship(id: string) {
    try {
      await apiPatch(`/orders/${id}/status`, { status: "shipped" });
      toast.success("Marked as shipped. The buyer can confirm delivery.");
      load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <RouteGuard roles={["seller"]}>
      <DashboardShell title="My Sales" subtitle="Orders for your listings. Ship confirmed, paid orders promptly." items={sellerItems()}>
        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        : orders.length === 0 ? <EmptyState title="No sales yet" hint="When a buyer pays for your listing, the order appears here." action={<Link href="/dashboard/seller/listings/create" className={btnPrimary}>Create a Listing</Link>} />
        : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">{initials(o.buyer?.name)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{o.listingTitle || "Listing"}</p>
                  <p className="text-xs text-slate-500">Buyer: {o.buyer?.name} · {o.buyer?.email} · {fmtDate(o.createdAt)}</p>
                  <div className="mt-1.5 flex gap-1.5"><Badge value={o.status} /><Badge value={o.paymentStatus} /></div>
                </div>
                <p className="text-lg font-extrabold">{bdt(o.amount)}</p>
                {o.status === "confirmed" && o.paymentStatus === "paid" && (
                  <button onClick={() => ship(o._id)} className={`${btnPrimary} gap-1.5`}><Truck className="h-4 w-4" /> Mark Shipped</button>
                )}
              </div>
            ))}
          </div>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
