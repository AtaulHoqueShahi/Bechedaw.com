"use client";
import { useEffect, useState } from "react";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import { apiGet } from "@/lib/api";
import type { ApiResponse, Payment } from "@/lib/types";
import { Badge, EmptyState } from "@/components/ui";
import { bdt, fmtDate } from "@/lib/format";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    apiGet<ApiResponse<Payment[]>>("/payments").then((r) => setPayments(r.data || [])).catch((e) => setError(e instanceof Error ? e.message : "Failed")).finally(() => setLoading(false));
  }, []);
  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Transactions" subtitle="Stripe payment records verified on the server (no webhooks)." items={adminItems()}>
        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        : payments.length === 0 ? <EmptyState title="No transactions yet" hint="Payments will appear here after buyers check out." />
        : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-[860px] w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Transaction ID", "Order", "Buyer", "Seller", "Amount", "Method", "Status", "Date"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="max-w-44 truncate px-4 py-3 font-mono text-xs">{p.transactionId || "—"}</td>
                      <td className="px-4 py-3 font-mono text-xs">#{String(p.orderId).slice(-8)}</td>
                      <td className="px-4 py-3">{p.buyer?.name || "—"}<span className="block text-xs text-slate-400">{p.buyer?.email}</span></td>
                      <td className="px-4 py-3">{p.seller?.name || "—"}</td>
                      <td className="px-4 py-3 font-bold">{bdt(p.amount)}</td>
                      <td className="px-4 py-3 capitalize">{p.method || "stripe"}</td>
                      <td className="px-4 py-3"><Badge value={p.status} /></td>
                      <td className="px-4 py-3 text-slate-500">{fmtDate(p.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
