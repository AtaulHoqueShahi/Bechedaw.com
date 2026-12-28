"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import { apiGet } from "@/lib/api";
import type { ApiResponse } from "@/lib/types";
import { StatCard, btnPrimary, btnGhost } from "@/components/ui";
import { bdt } from "@/lib/format";

interface AdminStats {
  totalUsers: number; totalSellers: number; pendingSellers: number; approvedSellers: number;
  totalListings: number; totalOrders: number; totalRevenue: number; paidOrders: number;
  monthlyOrders: { _id: string; count: number }[];
  monthlyListings: { _id: string; count: number }[];
  monthlyRevenue: { _id: string; revenue: number; count: number }[];
  popularCategories: { categoryId: string; name: string; count: number }[];
  listingStatusDistribution: { _id: string; count: number }[];
}

function MiniBars({ data, label, color }: { data: { _id: string; count?: number; revenue?: number }[]; label: string; color: string }) {
  const max = Math.max(1, ...data.map((d) => d.count ?? d.revenue ?? 0));
  return (
    <div>
      <p className="text-sm font-semibold text-slate-700">{label}</p>
      {data.length === 0 ? <p className="mt-3 text-sm text-slate-400">No data in the last 6 months yet.</p> : (
        <div className="mt-3 flex h-28 items-end gap-1.5" role="img" aria-label={label}>
          {data.map((d) => {
            const v = d.count ?? d.revenue ?? 0;
            return (
              <div key={d._id} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-semibold text-slate-500">{v}</span>
                <div className={`w-full rounded-t-md ${color}`} style={{ height: `${Math.max(6, (v / max) * 72)}px` }} />
                <span className="truncate text-[10px] text-slate-400">{d._id.slice(5)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiGet<ApiResponse<AdminStats>>("/dashboard/admin").then((r) => setStats(r.data || null)).catch((e) => setError(e instanceof Error ? e.message : "Failed"));
  }, []);
  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Admin Dashboard" subtitle="Platform-wide analytics, computed with MongoDB aggregations." items={adminItems()}>
        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {!stats ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Total users" value={stats.totalUsers} />
              <StatCard label="Total sellers" value={stats.totalSellers} sub={`${stats.approvedSellers} approved · ${stats.pendingSellers} pending`} />
              <StatCard label="Total listings" value={stats.totalListings} />
              <StatCard label="Total orders" value={stats.totalOrders} />
              <StatCard label="Total revenue" value={bdt(stats.totalRevenue)} sub={`${stats.paidOrders} paid orders`} />
              <StatCard label="Pending sellers" value={stats.pendingSellers} sub="Awaiting review" />
              <StatCard label="Approved sellers" value={stats.approvedSellers} />
              <StatCard label="Listing statuses" value={stats.listingStatusDistribution.map((s) => `${s._id}: ${s.count}`).join(" · ") || "—"} />
            </div>
            <div className="mt-6 grid gap-6 xl:grid-cols-3">
              <section className="rounded-3xl border border-slate-200 bg-white p-6"><MiniBars data={stats.monthlyListings} label="Monthly listing trends" color="bg-teal-600" /></section>
              <section className="rounded-3xl border border-slate-200 bg-white p-6"><MiniBars data={stats.monthlyOrders} label="Monthly order trends" color="bg-amber-500" /></section>
              <section className="rounded-3xl border border-slate-200 bg-white p-6"><MiniBars data={stats.monthlyRevenue.map((m) => ({ _id: m._id, revenue: m.revenue }))} label="Monthly revenue (৳)" color="bg-slate-800" /></section>
            </div>
            <div className="mt-6 grid gap-6 xl:grid-cols-2">
              <section className="rounded-3xl border border-slate-200 bg-white p-6">
                <h2 className="font-extrabold text-slate-900">Popular Categories</h2>
                {stats.popularCategories.length === 0 ? <p className="mt-3 text-sm text-slate-400">No approved listings yet.</p> : (
                  <ul className="mt-4 space-y-2.5">
                    {stats.popularCategories.map((c) => (
                      <li key={c.categoryId} className="flex items-center justify-between text-sm"><span className="font-medium text-slate-800">{c.name || "Uncategorized"}</span><span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-bold text-teal-800">{c.count}</span></li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="rounded-3xl border border-slate-200 bg-white p-6">
                <h2 className="font-extrabold text-slate-900">Moderation queue</h2>
                <p className="mt-2 text-sm text-slate-500">Review pending seller applications and listings awaiting approval.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/dashboard/admin/sellers?status=pending" className={btnPrimary}>Review Sellers ({stats.pendingSellers})</Link>
                  <Link href="/dashboard/admin/listings?status=pending" className={btnGhost}>Review Listings</Link>
                </div>
              </section>
            </div>
          </>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
