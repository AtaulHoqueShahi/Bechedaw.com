
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Heart,
  ListOrdered,
  Star,
  Wallet,
} from "lucide-react";

import RouteGuard from "@/components/RouteGuard";
import DashboardShell, {
  userItems,
} from "@/components/DashboardShell";

import { apiGet } from "@/lib/api";

import type { ApiResponse } from "@/lib/types";

import {
  Badge,
  StatCard,
  btnPrimary,
} from "@/components/ui";

import {
  bdt,
  fmtDate,
} from "@/lib/format";

interface Stats {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;

  recentOrders: {
    _id: string;
    listingTitle?: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt?: string;
  }[];

  recentReviews: {
    _id: string;
    rating: number;
    comment: string;
    createdAt?: string;
  }[];
}

export default function UserDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    async function loadDashboard() {
      try {
        const response = await apiGet<ApiResponse<Stats>>(
          "/dashboard/user"
        );

        if (alive) {
          setStats(response.data || null);
        }
      } catch (e) {
        if (alive) {
          setError(
            e instanceof Error
              ? e.message
              : "Failed to load dashboard"
          );
        }
      }
    }

    loadDashboard();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <RouteGuard>
      <DashboardShell
        title="Buyer Dashboard"
        subtitle="Your orders, wishlist and reviews at a glance."
        items={userItems()}
      >
        {/* Error */}
        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!stats ? (
          /* Loading */
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Dashboard statistics */}
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard
                label="Total orders"
                value={stats.totalOrders}
                sub="All time"
              />

              <StatCard
                label="Total spent"
                value={bdt(stats.totalSpent)}
                sub="Paid orders only"
              />

              <StatCard
                label="Wishlist items"
                value={stats.wishlistCount}
                sub="Saved for later"
              />
            </div>

            {/* Recent orders and reviews */}
            <div className="mt-6 grid gap-6 xl:grid-cols-2">

              {/* Recent Orders */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-extrabold text-slate-900">
                    <ListOrdered className="h-5 w-5 text-teal-700" />
                    Recent Orders
                  </h2>

                  <Link
                    href="/dashboard/user/orders"
                    className="text-sm font-semibold text-teal-700 hover:underline"
                  >
                    View all
                  </Link>
                </div>

                {stats.recentOrders.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    No orders yet.{" "}
                    <Link
                      href="/listings"
                      className="font-semibold text-teal-700 hover:underline"
                    >
                      Find something you love
                    </Link>
                    .
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {stats.recentOrders.map((order) => (
                      <li
                        key={order._id}
                        className="flex flex-wrap items-center gap-2 py-3"
                      >
                        <Link
                          href={`/dashboard/user/orders/${order._id}`}
                          className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800 hover:text-teal-800"
                        >
                          {order.listingTitle || "Order"}
                        </Link>

                        <Badge value={order.paymentStatus} />
                        <Badge value={order.status} />

                        <span className="text-sm font-bold text-slate-900">
                          {bdt(order.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Recent Reviews */}
              <section className="rounded-3xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-extrabold text-slate-900">
                    <Star className="h-5 w-5 text-teal-700" />
                    Recent Reviews
                  </h2>

                  <Link
                    href="/dashboard/user/reviews"
                    className="text-sm font-semibold text-teal-700 hover:underline"
                  >
                    All reviews
                  </Link>
                </div>

                {stats.recentReviews.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Reviews you write after delivery will appear here.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {stats.recentReviews.map((review) => (
                      <li
                        key={review._id}
                        className="rounded-2xl bg-slate-50 p-3.5"
                      >
                        <p className="flex items-center gap-1 text-amber-500">
                          {Array.from({ length: 5 }).map(
                            (_, i) => (
                              <Star
                                key={i}
                                className={`h-3.5 w-3.5 ${
                                  i < review.rating
                                    ? "fill-current"
                                    : "text-slate-300"
                                }`}
                              />
                            )
                          )}

                          <span className="ml-1 text-xs text-slate-400">
                            {fmtDate(review.createdAt)}
                          </span>
                        </p>

                        <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                          {review.comment}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Quick actions and payment information */}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="/listings"
                className={btnPrimary}
              >
                Browse Listings
              </Link>

              <span className="inline-flex items-center gap-1.5 px-2 text-sm text-slate-500">
                <Wallet className="h-4 w-4" />
                Secure SSLCOMMERZ checkout
              </span>

              <span className="inline-flex items-center gap-1.5 px-2 text-sm text-slate-500">
                <Heart className="h-4 w-4" />
                Wishlist
              </span>
            </div>
          </>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
