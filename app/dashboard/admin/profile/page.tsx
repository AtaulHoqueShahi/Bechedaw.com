"use client";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import ProfileForm from "@/components/ProfileForm";

export default function AdminProfilePage() {
  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Profile Settings" items={adminItems()}>
        <ProfileForm />
      </DashboardShell>
    </RouteGuard>
  );
}
