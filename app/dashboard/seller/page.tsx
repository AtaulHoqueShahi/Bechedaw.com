"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Package, PackageCheck, ShoppingBag, Truck, Wallet } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { sellerItems } from "@/components/DashboardShell";
import { useAuth } from "@/components/AuthProvider";
import BecomeSeller from "@/components/BecomeSeller";
import { apiGet } from "@/lib/api";
import type { ApiResponse } from "@/lib/types";
import { Badge, StatCard, btnPrimary } from "@/components/ui";
import { bdt, fmtDate } from "@/lib/format";

interface SellerStats {
  totalListings: number; activeListings: number; pendingListings: number; soldListings: number;
  totalOrdersReceived: number; totalRevenue: number; pendingShipments: number;
  recentOrders: { _id: string; listingTitle?: string; amount: number; status: string; paymentStatus: string; createdAt?: string }[];
}

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [error, setError] = useState("");

  const approved = user?.role === "seller" && user.sellerStatus === "approved";

  useEffect(() => {
    if (!approved) return;
    apiGet<ApiResponse<SellerStats>>("/dashboard/seller").then((r) => setStats(r.data || null)).catch((e) => setError(e instanceof Error ? e.message : "Failed"));
  }, [approved]);

  return (
    <RouteGuard roles={["seller"]}>
      <DashboardShell title="Seller Dashboard" subtitle="Your listings, sales and shipments." items={sellerItems()}>
        {!approved ? (
          <div className="space-y-4">
            <div className="flex items-start gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700"><Clock className="h-6 w-6" /></span>
              <div>
                <h2 className="font-extrabold text-amber-950">Seller account {user?.sellerStatus || "pending"} review</h2>
                <p className="mt-1 text-sm leading-relaxed text-amber-900">
                  You can log in and shop as a buyer right away, but listing creation unlocks after an admin approves your application. Track it below.
                </p>
              </div>
            </div>
            <BecomeSeller />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : !stats ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard label="Total listings" value={stats.totalListings} />
              <StatCard label="Active listings" value={stats.activeListings} sub="Visible to buyers" />
              <StatCard label="Pending approval" value={stats.pendingListings} sub="Awaiting admin review" />
              <StatCard label="Sold listings" value={stats.soldListings} />
              <StatCard label="Orders received" value={stats.totalOrdersReceived} sub="Paid orders" />
              <StatCard label="Total revenue" value={bdt(stats.totalRevenue)} sub="From paid orders" />
            </div>
            <div className="mt-6 grid gap-6 xl:grid-cols-2">
              <section className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-extrabold text-slate-900"><Package className="h-5 w-5 text-teal-700" /> Quick actions</h2>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Link href="/dashboard/seller/listings/create" className="rounded-2xl bg-teal-700 p-4 text-white transition hover:bg-teal-800">
                    <PackageCheck className="h-6 w-6" /><p className="mt-2 font-bold">Create a listing</p><p className="text-xs text-teal-100">Goes live after moderation</p>
                  </Link>
                  <Link href="/dashboard/seller/sales" className="rounded-2xl border border-slate-200 p-4 transition hover:border-teal-600">
                    <Truck className="h-6 w-6 text-teal-700" /><p className="mt-2 font-bold text-slate-900">{stats.pendingShipments} shipment(s) pending</p><p className="text-xs text-slate-500">Confirmed paid orders to ship</p>
                  </Link>
                  <Link href="/dashboard/seller/listings" className="rounded-2xl border border-slate-200 p-4 transition hover:border-teal-600">
                    <Package className="h-6 w-6 text-teal-700" /><p className="mt-2 font-bold text-slate-900">Manage listings</p><p className="text-xs text-slate-500">Edit, track views & status</p>
                  </Link>
                  <Link href="/dashboard/seller/purchases" className="rounded-2xl border border-slate-200 p-4 transition hover:border-teal-600">
                    <ShoppingBag className="h-6 w-6 text-teal-700" /><p className="mt-2 font-bold text-slate-900">My purchases</p><p className="text-xs text-slate-500">Things you bought</p>
                  </Link>
                </div>
                <p className="mt-4 flex items-center gap-1.5 text-sm text-slate-500"><Wallet className="h-4 w-4" /> Revenue shown from server-verified paid orders.</p>
              </section>
              <section className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-extrabold text-slate-900">Recent Orders</h2>
                  <Link href="/dashboard/seller/sales" className="text-sm font-semibold text-teal-700 hover:underline">All sales</Link>
                </div>
                {stats.recentOrders.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">No orders received yet. Approved listings will start attracting buyers soon.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {stats.recentOrders.map((o) => (
                      <li key={o._id} className="flex flex-wrap items-center gap-2 py-3">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-slate-800">{o.listingTitle || "Order"}</span>
                          <span className="text-xs text-slate-400">{fmtDate(o.createdAt)}</span>
                        </span>
                        <Badge value={o.paymentStatus} /><Badge value={o.status} />
                        <span className="text-sm font-bold">{bdt(o.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
            <Link href="/dashboard/seller/listings/create" className={`${btnPrimary} mt-6`}>+ Create Listing</Link>
          </>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
