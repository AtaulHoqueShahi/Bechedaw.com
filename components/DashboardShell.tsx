"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell, Heart, LayoutDashboard, ListOrdered, Package, PlusCircle, ShoppingBag, Star,
  Store, Tag, UserRound, Users, Wallet, ClipboardList, Banknote, Settings,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { cn } from "@/lib/utils";
import NotificationsBell from "./NotificationsBell";

interface Item { href: string; label: string; icon: React.ReactNode }

export function userItems(): Item[] {
  return [
    { href: "/dashboard/user", label: "Overview", icon: <LayoutDashboard className="h-4.5 w-4.5 h-[18px] w-[18px]" /> },
    { href: "/dashboard/user/orders", label: "My Orders", icon: <ListOrdered className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: <Heart className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: <Star className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: <Store className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: <UserRound className="h-[18px] w-[18px]" /> },
  ];
}
export function sellerItems(): Item[] {
  return [
    { href: "/dashboard/seller", label: "Overview", icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: <Package className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: <PlusCircle className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: <Wallet className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: <ShoppingBag className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/seller/profile", label: "Profile Settings", icon: <UserRound className="h-[18px] w-[18px]" /> },
  ];
}
export function adminItems(): Item[] {
  return [
    { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/admin/users", label: "Users", icon: <Users className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/admin/sellers", label: "Sellers & Applications", icon: <ClipboardList className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/admin/listings", label: "Listings", icon: <Package className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/admin/categories", label: "Categories", icon: <Tag className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/admin/orders", label: "Orders", icon: <ListOrdered className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: <Banknote className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: <Star className="h-[18px] w-[18px]" /> },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: <Settings className="h-[18px] w-[18px]" /> },
  ];
}

export default function DashboardShell({ title, subtitle, items, children }: {
  title: string; subtitle?: string; items: Item[]; children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const isActive = (href: string) =>
    href === pathname || (href !== items[0].href && pathname.startsWith(href) && !items.some((i) => i.href !== href && pathname.startsWith(i.href) && i.href.length > href.length));

  const sidebar = (
    <nav className="space-y-1" aria-label="Dashboard">
      {items.map((it) => (
        <Link key={it.href} href={it.href}
          className={cn("flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
            isActive(it.href) ? "bg-teal-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-teal-800")}>
          {it.icon} {it.label}
        </Link>
      ))}
      <div className="mt-5 rounded-2xl bg-[#0b1e2d] p-4 text-white">
        <Bell className="h-5 w-5 text-amber-400" />
        <p className="mt-2 text-sm font-semibold">Stay on top of orders</p>
        <p className="mt-0.5 text-xs text-slate-400">Notifications appear in your dashboard bell.</p>
      </div>
    </nav>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          <NotificationsBell />
          {user && (
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="text-xs capitalize text-slate-500">{user.role}{user.role === "seller" ? ` · ${user.sellerStatus}` : ""}</p>
            </div>
          )}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden lg:block"><div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-3">{sidebar}</div></aside>
        <div className="min-w-0">
          <details className="mb-5 rounded-2xl border border-slate-200 bg-white p-2 lg:hidden">
            <summary className="cursor-pointer px-2 py-1.5 text-sm font-semibold text-slate-800">Dashboard menu</summary>
            <div className="mt-2">{sidebar}</div>
          </details>
          {children}
        </div>
      </div>
    </div>
  );
}
