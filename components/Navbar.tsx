"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, LogOut, Menu, Search, ShoppingBag, Store, UserRound, X, LayoutDashboard, Settings, ListOrdered, Tag } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { dashboardPath } from "@/lib/utils";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/listings?search=${encodeURIComponent(q.trim())}` : "/listings");
    setOpen(false);
  };

  const dest = dashboardPath(user?.role);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Bechedaw.com home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-amber-400">
            <Tag className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            bechedaw<span className="text-teal-700">.com</span>
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-teal-800">
              {l.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden min-w-0 flex-1 max-w-xs items-center md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products…"
              className="w-full rounded-full border border-slate-300 bg-slate-50 py-2 pl-9 pr-4 text-sm outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/20"
              aria-label="Product search"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {loading ? (
            <span className="h-9 w-20 animate-pulse rounded-xl bg-slate-200" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-2.5 shadow-sm transition hover:border-teal-600"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">{initials(user.name)}</span>
                )}
                <span className="hidden max-w-24 truncate text-sm font-medium text-slate-800 sm:block">{user.name.split(" ")[0]}</span>
              </button>
              {menuOpen && (
                <div role="menu" className="absolute right-0 top-[calc(100%+8px)] w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <p className="mt-1 inline-block rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-teal-800">{user.role}{user.role === "seller" ? ` · ${user.sellerStatus}` : ""}</p>
                  </div>
                  <MenuLink href={dest} icon={<LayoutDashboard className="h-4 w-4" />} onClick={() => setMenuOpen(false)}>Dashboard</MenuLink>
                  {user.role === "seller" && <MenuLink href="/dashboard/seller/listings" icon={<Store className="h-4 w-4" />} onClick={() => setMenuOpen(false)}>My Listings</MenuLink>}
                  <MenuLink href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"} icon={<ListOrdered className="h-4 w-4" />} onClick={() => setMenuOpen(false)}>My Orders</MenuLink>
                  <MenuLink href="/dashboard/user/wishlist" icon={<Heart className="h-4 w-4" />} onClick={() => setMenuOpen(false)}>Wishlist</MenuLink>
                  <MenuLink href={dest === "/dashboard/admin" ? "/dashboard/admin" : `${dest}/profile`} icon={<Settings className="h-4 w-4" />} onClick={() => setMenuOpen(false)}>Profile Settings</MenuLink>
                  <button
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
                    onClick={async () => { setMenuOpen(false); await logout(); router.push("/"); }}
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="hidden rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:block">Login</Link>
              <Link href="/register" className="hidden items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 sm:inline-flex">
                <UserRound className="h-4 w-4" /> Register
              </Link>
            </>
          )}
          <button className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 lg:hidden">
          <form onSubmit={submitSearch} className="mb-3 md:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-teal-600" aria-label="Product search" />
            </div>
          </form>
          <nav className="grid gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-slate-700 hover:bg-slate-100">{l.label}</Link>
            ))}
            {!user && !loading && (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-slate-700 hover:bg-slate-100">Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="rounded-lg bg-teal-700 px-3 py-2.5 text-[15px] font-semibold text-white">Register</Link>
              </>
            )}
            {user && (
              <>
                <Link href={dest} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-[15px] font-medium text-slate-700 hover:bg-slate-100"><ShoppingBag className="h-4 w-4" /> My Dashboard</Link>
                <button onClick={async () => { setOpen(false); await logout(); router.push("/"); }} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[15px] font-medium text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Logout</button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, icon, children, onClick }: { href: string; icon: React.ReactNode; children: React.ReactNode; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className={cn("flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50")}>
      {icon} {children}
    </Link>
  );
}
