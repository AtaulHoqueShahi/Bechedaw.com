"use client";
import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { userItems } from "@/components/DashboardShell";
import { apiGet, apiDelete } from "@/lib/api";
import type { ApiResponse, Review } from "@/lib/types";
import { ConfirmButton, EmptyState } from "@/components/ui";
import { fmtDate } from "@/lib/format";

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiGet<ApiResponse<Review[]>>("/reviews/mine").then((r) => setReviews(r.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  async function remove(id: string) {
    try { await apiDelete(`/reviews/${id}`); setReviews((p) => p.filter((r) => r._id !== id)); toast.success("Review deleted"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }
  return (
    <RouteGuard>
      <DashboardShell title="My Reviews" subtitle="Reviews you wrote for delivered orders." items={userItems()}>
        {loading ? <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        : reviews.length === 0 ? <EmptyState title="No reviews yet" hint="After an order is delivered, you can review it from the order details page." />
        : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex gap-0.5 text-amber-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-current" : "text-slate-300"}`} />)}</span>
                  <span className="text-sm font-semibold text-slate-800">{r.rating}/5</span>
                  <span className="text-xs text-slate-400">{fmtDate(r.createdAt)}</span>
                  <ConfirmButton onConfirm={() => remove(r._id)} confirmText="Delete this review?" className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:underline"><Trash2 className="h-4 w-4" /> Delete</ConfirmButton>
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
