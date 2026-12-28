"use client";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import type { Listing } from "@/lib/types";
import { bdt, conditionLabel } from "@/lib/format";
import { useAuth } from "./AuthProvider";
import { apiPost, apiDelete } from "@/lib/api";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=70";

export default function ListingCard({ listing, wishlisted, onWishlistChange }: {
  listing: Listing;
  wishlisted?: boolean;
  onWishlistChange?: (id: string, on: boolean) => void;
}) {
  const { user } = useAuth();
  const [on, setOn] = useState(!!wishlisted);
  const [busy, setBusy] = useState(false);
  const img = listing.images?.[0] || FALLBACK_IMG;

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    if (!user) { toast.info("Login to save items to your wishlist"); return; }
    if (busy) return;
    setBusy(true);
    try {
      if (on) { await apiDelete(`/users/me/wishlist/${listing._id}`); setOn(false); onWishlistChange?.(listing._id, false); }
      else { await apiPost(`/users/me/wishlist/${listing._id}`); setOn(true); onWishlistChange?.(listing._id, true); toast.success("Added to wishlist"); }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update wishlist");
    } finally { setBusy(false); }
  }

  return (
    <motion.article whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <Link href={`/listings/${listing._id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={listing.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-teal-800 shadow-sm">{conditionLabel[listing.condition] || listing.condition}</span>
          {listing.isFeatured && <span className="absolute bottom-3 left-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950">Featured</span>}
          {listing.status === "sold" && <span className="absolute inset-0 flex items-center justify-center bg-slate-900/50 text-lg font-bold text-white">Sold</span>}
        </div>
        <div className="p-4">
          <h3 className="line-clamp-1 font-semibold text-slate-900 group-hover:text-teal-800">{listing.title}</h3>
          <p className="mt-0.5 line-clamp-2 min-h-10 text-sm text-slate-500">{listing.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            {listing.category?.name && <span className="font-medium text-teal-700">{listing.category.name}</span>}
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{listing.location}</span>
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <p className="text-lg font-extrabold tracking-tight text-slate-900">{bdt(listing.price)}</p>
            <span className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white group-hover:bg-teal-800">View Details</span>
          </div>
        </div>
      </Link>
      <button onClick={toggle} disabled={busy} aria-label={on ? "Remove from wishlist" : "Add to wishlist"}
        className={cn("absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition",
          on ? "bg-red-500 text-white" : "bg-white/90 text-slate-600 hover:text-red-500")}>
        <Heart className={cn("h-4.5 w-4.5 h-[18px] w-[18px]", on && "fill-current")} />
      </button>
    </motion.article>
  );
}
