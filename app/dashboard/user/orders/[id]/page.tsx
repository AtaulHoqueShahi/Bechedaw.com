"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Check, CreditCard, Download, Package, RefreshCcw, Star, Truck } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { userItems } from "@/components/DashboardShell";
import { apiGet, apiPatch, apiPost } from "@/lib/api";
import type { ApiResponse, Order, Payment } from "@/lib/types";
import { Badge, btnPrimary, btnGhost, EmptyState, inputCls, labelCls } from "@/components/ui";
import { bdt, fmtDate } from "@/lib/format";
import { FALLBACK_IMG } from "@/components/ListingCard";

const STEPS = ["pending", "confirmed", "shipped", "delivered"];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await apiGet<ApiResponse<Order> & { payment?: Payment }>(`/orders/${id}`);
      setOrder(r.data || null);
      setPayment(r.payment || null);
      const rv = await apiGet<ApiResponse<{ _id: string }[]>>(`/reviews/mine`).catch(() => null);
      if (rv?.data?.some((x) => String((x as unknown as { orderId: string }).orderId) === id)) setReviewed(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load order");
    } finally { setLoading(false); }
  }, [id]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  async function markDelivered() {
    setBusy("delivered");
    try {
      const r = await apiPatch<ApiResponse<Order>>(`/orders/${id}/status`, { status: "delivered" });
      setOrder(r.data || order);
      toast.success("Marked as delivered. You can now leave a review.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(""); }
  }

  async function retryPay() {
    setBusy("pay");
    try {
      const r = await apiPost<{ checkoutUrl?: string }>(`/orders/${id}/checkout`, {});
      if (r.checkoutUrl) window.location.href = r.checkoutUrl;
      else toast.error("Checkout couldn't be created");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(""); }
  }

  async function syncStatus() {
    setBusy("sync");
    try {
      const r = await apiGet<ApiResponse<{ order: Order; payment: Payment }>>(`/payments/status/${id}`);
      if (r.data) { setOrder(r.data.order); setPayment(r.data.payment); }
      if (r.data?.order?.paymentStatus === "paid") toast.success("Payment confirmed with Stripe");
      else toast.info("Still pending — Stripe hasn't confirmed payment yet.");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(""); }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setBusy("review");
    try {
      await apiPost("/reviews", { orderId: id, rating, comment });
      setReviewed(true);
      toast.success("Thanks! Your review was submitted.");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not submit review"); }
    finally { setBusy(""); }
  }

  function downloadReceipt() {
    if (!order) return;
    const lines = [
      "BECHEDAW.COM — PAYMENT RECEIPT",
      "==============================",
      `Order ID     : ${order._id}`,
      `Item         : ${order.listingTitle || order.listing?.title || ""}`,
      `Amount       : ${bdt(order.amount)} (${order.paymentStatus})`,
      `Transaction  : ${payment?.transactionId || "—"}`,
      `Buyer        : ${order.buyer?.name || ""} <${order.buyer?.email || ""}>`,
      `Seller       : ${order.seller?.name || ""}`,
      `Order status : ${order.status}`,
      `Ordered on   : ${fmtDate(order.createdAt)}`,
      "",
      "Thank you for shopping on Bechedaw.com",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `bechedaw-receipt-${order._id.slice(-8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <RouteGuard><DashboardShell title="Order Details" items={userItems()}><div className="h-64 animate-pulse rounded-3xl bg-slate-200" /></DashboardShell></RouteGuard>;
  if (error || !order) return <RouteGuard><DashboardShell title="Order Details" items={userItems()}><EmptyState title="Order not found" hint={error} action={<Link href="/dashboard/user/orders" className={btnGhost}>Back to orders</Link>} /></DashboardShell></RouteGuard>;

  const stepIdx = STEPS.indexOf(order.status);
  const addr = order.shippingAddress || {};

  return (
    <RouteGuard>
      <DashboardShell title="Order Details" subtitle={`Order #${order._id.slice(-8)} · Placed ${fmtDate(order.createdAt)}`} items={userItems()}>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-6">
              <h2 className="font-extrabold text-slate-900">Timeline</h2>
              <ol className="mt-5 flex flex-wrap gap-y-3" aria-label="Order progress">
                {STEPS.map((s, i) => {
                  const done = stepIdx >= i || order.status === "delivered";
                  const current = s === order.status;
                  return (
                    <li key={s} className="flex items-center">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-500"} ${current ? "ring-4 ring-teal-600/20" : ""}`}>
                        {done ? <Check className="h-4 w-4" /> : i + 1}
                      </span>
                      <span className={`ml-2 mr-3 text-sm font-semibold capitalize ${done ? "text-slate-900" : "text-slate-400"}`}>{s}</span>
                      {i < STEPS.length - 1 && <span className={`mr-3 h-0.5 w-8 ${stepIdx > i ? "bg-teal-600" : "bg-slate-200"}`} />}
                    </li>
                  );
                })}
              </ol>
              {order.status === "cancelled" && <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">This order was cancelled.</p>}
              {order.status === "refunded" && <p className="mt-4 rounded-xl bg-violet-50 px-3.5 py-2.5 text-sm font-semibold text-violet-800">This order was refunded.</p>}
              <div className="mt-6 flex flex-wrap gap-2">
                {order.status === "shipped" && <button disabled={busy === "delivered"} onClick={markDelivered} className={btnPrimary}><Package className="h-4 w-4" /> {busy === "delivered" ? "Updating…" : "Mark as Delivered"}</button>}
                {order.paymentStatus !== "paid" && order.status === "pending" && (
                  <>
                    <button disabled={busy === "pay"} onClick={retryPay} className={btnPrimary}><CreditCard className="h-4 w-4" /> {busy === "pay" ? "Creating checkout…" : "Retry Payment"}</button>
                    <button disabled={busy === "sync"} onClick={syncStatus} className={btnGhost}><RefreshCcw className="h-4 w-4" /> Check payment status</button>
                  </>
                )}
                {order.paymentStatus === "paid" && <button onClick={downloadReceipt} className={btnGhost}><Download className="h-4 w-4" /> Download Receipt</button>}
              </div>
            </section>

            {order.status === "delivered" && (
              <section className="rounded-3xl border border-slate-200 bg-white p-6" aria-label="Leave a review">
                <h2 className="font-extrabold text-slate-900">Leave a Review</h2>
                {reviewed ? (
                  <p className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-700"><Check className="h-4 w-4" /> You already reviewed this order. Thank you!</p>
                ) : (
                  <form onSubmit={submitReview} className="mt-4 space-y-3">
                    <div>
                      <span className={labelCls}>Your rating</span>
                      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={rating === n}
                            className={n <= rating ? "text-amber-500" : "text-slate-300 hover:text-amber-400"}>
                            <Star className={`h-7 w-7 ${n <= rating ? "fill-current" : ""}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div><label htmlFor="rv-comment" className={labelCls}>Comment</label><textarea id="rv-comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} className={inputCls} placeholder="How was the item and seller?" /></div>
                    <button disabled={busy === "review"} className={btnPrimary}>{busy === "review" ? "Submitting…" : "Submit Review"}</button>
                  </form>
                )}
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={order.listing?.images?.[0] || order.listingImage || FALLBACK_IMG} alt="" className="aspect-[16/9] w-full object-cover" />
              <div className="p-5">
                <h2 className="font-bold text-slate-900">{order.listingTitle || order.listing?.title}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><Truck className="h-4 w-4" /> Seller: {order.seller?.businessName || order.seller?.name || "—"}</p>
                <p className="text-sm text-slate-500">{order.seller?.email}</p>
                <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
                  <Row k="Amount" v={bdt(order.amount)} bold />
                  <Row k="Order status" v={<Badge value={order.status} />} />
                  <Row k="Payment" v={<Badge value={order.paymentStatus} />} />
                  {payment?.transactionId && <Row k="Transaction" v={payment.transactionId} />}
                </div>
              </div>
            </section>
            <section className="rounded-3xl border border-slate-200 bg-white p-5">
              <h3 className="font-extrabold text-slate-900">Shipping address</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {addr.name && <>{addr.name}<br /></>}
                {addr.address}<br />{addr.city}{addr.phone ? ` · ${addr.phone}` : ""}
              </p>
            </section>
          </aside>
        </div>
      </DashboardShell>
    </RouteGuard>
  );
}
function Row({ k, v, bold }: { k: string; v: React.ReactNode; bold?: boolean }) {
  return <div className="flex items-center justify-between gap-3"><span className="text-slate-500">{k}</span><span className={bold ? "font-extrabold text-slate-900" : "font-medium text-slate-800"}>{v}</span></div>;
}
