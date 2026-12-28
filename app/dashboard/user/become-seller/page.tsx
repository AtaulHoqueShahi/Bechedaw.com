"use client";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { userItems } from "@/components/DashboardShell";
import BecomeSeller from "@/components/BecomeSeller";

export default function BecomeSellerDashboardPage() {
  return (
    <RouteGuard>
      <DashboardShell title="Become a Seller" subtitle="Apply to sell on Bechedaw and track your application." items={userItems()}>
        <BecomeSeller />
      </DashboardShell>
    </RouteGuard>
  );
}
