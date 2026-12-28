"use client";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { sellerItems } from "@/components/DashboardShell";
import ListingForm from "@/components/ListingForm";

export default function CreateListingPage() {
  return (
    <RouteGuard roles={["seller"]} requireApprovedSeller>
      <DashboardShell title="Create Listing" subtitle="New listings are reviewed by an admin before going public." items={sellerItems()}>
        <ListingForm />
      </DashboardShell>
    </RouteGuard>
  );
}
