
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import RouteGuard from "@/components/RouteGuard";
import DashboardShell, {
  userItems,
} from "@/components/DashboardShell";

import { apiGet } from "@/lib/api";

import type {
  ApiResponse,
  Order,
  Pagination,
} from "@/lib/types";

import {
  Badge,
  EmptyState,
  btnGhost,
  btnPrimary,
} from "@/components/ui";

import {
  bdt,
  fmtDate,
} from "@/lib/format";

import { FALLBACK_IMG } from "@/components/ListingCard";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pageNum, setPageNum] = useState(1);

  useEffect(() => {
    let alive = true;

    async function loadOrders() {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(true);
      setError("");

      try {
        const response = await apiGet<ApiResponse<Order[]>>(
          `/orders/mine?page=${pageNum}&limit=10`
        );

        if (!alive) return;

        setOrders(response.data || []);
        setPage(response.pagination || null);
      } catch (e) {
        if (!alive) return;

        setError(
          e instanceof Error
            ? e.message
            : "Failed to load orders"
        );
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      alive = false;
    };
  }, [pageNum]);

  return (
    <RouteGuard>
      <DashboardShell
        title="My Orders"
        subtitle="Orders you placed as a buyer. Track your SSLCOMMERZ payment status and delivery progress."
        items={userItems()}
      >
        {/* Error message */}
        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          /* Empty state */
          <EmptyState
            title="No orders yet"
            hint="When you buy something, it will show up here with payment and delivery status."
            action={
              <Link
                href="/listings"
                className={btnPrimary}
              >
                Browse Listings
              </Link>
            }
          />
        ) : (
          <>
            {/* Order list */}
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  {/* Listing image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      order.listing?.images?.[0] ||
                      order.listingImage ||
                      FALLBACK_IMG
                    }
                    alt=""
                    className="h-16 w-20 rounded-xl object-cover"
                  />

                  {/* Order information */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">
                      {order.listingTitle ||
                        order.listing?.title ||
                        "Listing"}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Order #{order._id.slice(-8)}
                      {" · "}
                      {fmtDate(order.createdAt)}

                      {order.seller && (
                        <>
                          {" · Seller: "}
                          {order.seller.businessName ||
                            order.seller.name}
                        </>
                      )}
                    </p>

                    {/* Status badges */}
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge value={order.status} />
                      <Badge value={order.paymentStatus} />
                    </div>
                  </div>

                  {/* Price */}
                  <p className="text-lg font-extrabold text-slate-900">
                    {bdt(order.amount)}
                  </p>

                  {/* Details */}
                  <Link
                    href={`/dashboard/user/orders/${order._id}`}
                    className={btnGhost}
                  >
                    Order Details
                  </Link>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {page && page.totalPages > 1 && (
              <div className="mt-5 flex items-center justify-center gap-2">
                <button
                  disabled={pageNum <= 1}
                  onClick={() =>
                    setPageNum((current) => current - 1)
                  }
                  className={`${btnGhost} disabled:opacity-40`}
                >
                  Previous
                </button>

                <span className="text-sm text-slate-600">
                  Page {pageNum} of {page.totalPages}
                </span>

                <button
                  disabled={pageNum >= page.totalPages}
                  onClick={() =>
                    setPageNum((current) => current + 1)
                  }
                  className={`${btnGhost} disabled:opacity-40`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
