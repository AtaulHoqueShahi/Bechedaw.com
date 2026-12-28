"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { userItems } from "@/components/DashboardShell";
import { apiGet } from "@/lib/api";
import type { ApiResponse, Listing } from "@/lib/types";
import ListingCard from "@/components/ListingCard";
import { EmptyState, btnPrimary } from "@/components/ui";

export default function WishlistPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiGet<ApiResponse<Listing[]>>("/users/me/wishlist").then((r) => setItems(r.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return (
    <RouteGuard>
      <DashboardShell title="Wishlist" subtitle="Saved listings, still available." items={userItems()}>
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        ) : items.length === 0 ? (
          <EmptyState title="Your wishlist is empty" hint="Tap the heart on any listing to save it here for later." action={<Link href="/listings" className={btnPrimary}>Browse Listings</Link>} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((l) => <ListingCard key={l._id} listing={l} wishlisted onWishlistChange={(id, on) => { if (!on) setItems((p) => p.filter((x) => x._id !== id)); }} />)}
          </div>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
