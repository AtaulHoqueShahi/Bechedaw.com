
"use client";

import { useEffect, useState } from "react";

import RouteGuard from "@/components/RouteGuard";
import DashboardShell, {
  adminItems,
} from "@/components/DashboardShell";

import { apiGet } from "@/lib/api";

import type {
  ApiResponse,
  Payment,
} from "@/lib/types";

import {
  Badge,
  EmptyState,
} from "@/components/ui";

import {
  bdt,
  fmtDate,
} from "@/lib/format";

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    async function loadPayments() {
      try {
        const response = await apiGet<
          ApiResponse<Payment[]>
        >("/payments");

        if (alive) {
          setPayments(response.data || []);
        }
      } catch (e) {
        if (alive) {
          setError(
            e instanceof Error
              ? e.message
              : "Failed to load transactions"
          );
        }
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    }

    loadPayments();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell
        title="Transactions"
        subtitle="SSLCOMMERZ payment transactions and server-side verification records."
        items={adminItems()}
      >
        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        ) : payments.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            hint="Payment transactions will appear here after buyers complete checkout."
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-[860px] w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    {[
                      "Transaction ID",
                      "Order",
                      "Buyer",
                      "Seller",
                      "Amount",
                      "Method",
                      "Status",
                      "Date",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-3 font-semibold"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="max-w-44 truncate px-4 py-3 font-mono text-xs">
                        {payment.transactionId || "—"}
                      </td>

                      <td className="px-4 py-3 font-mono text-xs">
                        #{String(payment.orderId).slice(-8)}
                      </td>

                      <td className="px-4 py-3">
                        {payment.buyer?.name || "—"}

                        <span className="block text-xs text-slate-400">
                          {payment.buyer?.email}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        {payment.seller?.name || "—"}
                      </td>

                      <td className="px-4 py-3 font-bold">
                        {bdt(payment.amount)}
                      </td>

                      <td className="px-4 py-3 capitalize">
                        {payment.method || "sslcommerz"}
                      </td>

                      <td className="px-4 py-3">
                        <Badge value={payment.status} />
                      </td>

                      <td className="px-4 py-3 text-slate-500">
                        {fmtDate(payment.createdAt)}
                      </td>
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
