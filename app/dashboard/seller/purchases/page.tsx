"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { sellerItems } from "@/components/DashboardShell";
import { apiGet } from "@/lib/api";
import type { ApiResponse, Order } from "@/lib/types";
import { Badge, EmptyState, btnPrimary } from "@/components/ui";
import { bdt, fmtDate } from "@/lib/format";
import { FALLBACK_IMG } from "@/components/ListingCard";

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiGet<ApiResponse<Order[]>>("/orders/mine?limit=50").then((r) => setOrders(r.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return (
    <RouteGuard roles={["seller"]}>
      <DashboardShell title="My Purchases" subtitle="As a seller you can also buy like any Bechedaw user." items={sellerItems()}>
        {loading ? <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        : orders.length === 0 ? <EmptyState title="No purchases yet" hint="Items you buy will appear here, just like in a buyer account." action={<Link href="/listings" className={btnPrimary}>Browse Listings</Link>} />
        : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={o.listing?.images?.[0] || o.listingImage || FALLBACK_IMG} alt="" className="h-16 w-20 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{o.listingTitle || "Listing"}</p>
                  <p className="text-xs text-slate-500">{fmtDate(o.createdAt)}</p>
                  <div className="mt-1.5 flex gap-1.5"><Badge value={o.status} /><Badge value={o.paymentStatus} /></div>
                </div>
                <p className="text-lg font-extrabold">{bdt(o.amount)}</p>
                <Link href={`/dashboard/user/orders/${o._id}`} className={btnGhostBtn}>Details</Link>
              </div>
            ))}
          </div>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
const btnGhostBtn = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50";
