"use client";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { userItems } from "@/components/DashboardShell";
import ProfileForm from "@/components/ProfileForm";

export default function ProfilePage() {
  return (
    <RouteGuard>
      <DashboardShell title="Profile Settings" subtitle="Update your name, contact details and address." items={userItems()}>
        <ProfileForm />
      </DashboardShell>
    </RouteGuard>
  );
}
