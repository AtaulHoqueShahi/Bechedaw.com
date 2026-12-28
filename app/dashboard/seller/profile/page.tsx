"use client";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { sellerItems } from "@/components/DashboardShell";
import ProfileForm from "@/components/ProfileForm";

export default function SellerProfilePage() {
  return (
    <RouteGuard roles={["seller"]}>
      <DashboardShell title="Seller Profile" subtitle="Update your business name, description and contact details." items={sellerItems()}>
        <ProfileForm sellerMode />
      </DashboardShell>
    </RouteGuard>
  );
}
