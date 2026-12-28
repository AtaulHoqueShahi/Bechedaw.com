"use client";
import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import { apiGet, apiDelete } from "@/lib/api";
import type { ApiResponse, Review } from "@/lib/types";
import { ConfirmButton, EmptyState } from "@/components/ui";
import { fmtDate, initials } from "@/lib/format";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiGet<ApiResponse<Review[]>>("/reviews").then((r) => setReviews(r.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  async function remove(id: string) {
    try { await apiDelete(`/reviews/${id}`); setReviews((p) => p.filter((r) => r._id !== id)); toast.success("Review removed"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }
  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Manage Reviews" subtitle="Remove abusive or fraudulent reviews." items={adminItems()}>
        {loading ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        : reviews.length === 0 ? <EmptyState title="No reviews yet" hint="Buyer reviews will appear here." />
        : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">{initials(r.reviewer?.name)}</span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{r.reviewer?.name || "Buyer"}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-400">
                      <span className="flex gap-0.5 text-amber-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-current" : "text-slate-300"}`} />)}</span>
                      · {fmtDate(r.createdAt)}
                    </p>
                  </div>
                  <ConfirmButton onConfirm={() => remove(r._id)} confirmText="Remove this review permanently?" className="ml-auto inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Remove</ConfirmButton>
                </div>
                {r.comment && <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
