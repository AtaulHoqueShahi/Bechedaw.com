"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { ApiResponse, Category } from "@/lib/types";
import { EmptyState, btnPrimary } from "@/components/ui";
import { FALLBACK_IMG } from "@/components/ListingCard";

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiGet<ApiResponse<Category[]>>("/categories").then((r) => setCats(r.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Categories</h1>
      <p className="mt-1 text-slate-500">Browse pre-loved treasures by category — from electronics to books.</p>
      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-48 animate-pulse rounded-3xl bg-slate-200" />)}
        </div>
      ) : cats.length === 0 ? (
        <div className="mt-8"><EmptyState title="No categories yet" hint="The admin hasn't added categories. Check back soon." action={<Link href="/listings" className={btnPrimary}>Browse Listings</Link>} /></div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <Link key={c._id} href={`/listings?category=${c._id}`} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="relative h-36 overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image || FALLBACK_IMG} alt={c.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
                <span className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-teal-800 shadow"><Tag className="h-4 w-4" /></span>
              </div>
              <div className="flex items-center justify-between gap-3 p-5">
                <div className="min-w-0">
                  <h2 className="font-bold text-slate-900">{c.name}</h2>
                  <p className="line-clamp-1 text-sm text-slate-500">{c.description || "Explore listings"}</p>
                  <p className="mt-1 text-xs font-semibold text-teal-700">{c.listingCount ?? 0} available</p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-700" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
