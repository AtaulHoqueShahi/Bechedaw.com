"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { sellerItems } from "@/components/DashboardShell";
import ListingForm from "@/components/ListingForm";
import { apiGet } from "@/lib/api";
import type { ApiResponse, Listing } from "@/lib/types";
import { EmptyState } from "@/components/ui";

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<ApiResponse<Listing>>(`/listings/${id}`)
      .then((r) => setListing(r.data || null))
      .catch((e) => setError(e instanceof Error ? e.message : "Listing not found"))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <RouteGuard roles={["seller"]} requireApprovedSeller>
      <DashboardShell title="Edit Listing" subtitle="Only your own listings can be edited." items={sellerItems()}>
        {loading ? <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
        : error || !listing ? <EmptyState title="Couldn't load this listing" hint={error || "It may have been removed."} />
        : <ListingForm listing={listing} />}
      </DashboardShell>
    </RouteGuard>
  );
}
