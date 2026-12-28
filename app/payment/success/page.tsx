"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2, RefreshCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { apiPost, apiGet, ApiError } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { btnPrimary, btnGhost } from "@/components/ui";
import type { ApiResponse, Order } from "@/lib/types";
import { bdt } from "@/lib/format";

type State = "verifying" | "done" | "failed" | "needsession";

function SuccessInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const sessionId = sp.get("session_id");
  const [state, setState] = useState<State>(sessionId ? "verifying" : "needsession");
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const ran = useRef(false);

  useEffect(() => {
    if (loading || !sessionId || ran.current) return;
    if (!user) return; // wait for session restore after redirect — never logs out
    ran.current = true;
    (async () => {
      try {
        const res = await apiPost<ApiResponse<{ order: Order }>>("/payments/verify", { sessionId });
        setOrder(res.data?.order || null);
        setState("done");
        toast.success("Payment verified successfully");
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Verification failed";
        setMessage(msg);
        // Not paid / amount mismatch etc. Keep session intact; offer retry + check status.
        if (e instanceof ApiError && (e.status === 402)) setState("failed");
        else setState("failed");
      }
    })();
  }, [sessionId, user, loading, attempt]);

  async function retry() {
    if (!sessionId) return;
    setState("verifying");
    ran.current = false;
    setAttempt((a) => a + 1);
    // reset guard so effect reruns
    ran.current = false;
    try {
      const res = await apiPost<ApiResponse<{ order: Order }>>("/payments/verify", { sessionId });
      setOrder(res.data?.order || null);
      setState("done");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Verification failed");
      setState("failed");
    }
  }

  async function checkStatus() {
    if (!order?._id) { router.push("/dashboard/user/orders"); return; }
    try {
      const r = await apiGet<ApiResponse<{ order: Order }>>(`/payments/status/${order._id}`);
      if (r.data?.order?.paymentStatus === "paid") { setOrder(r.data.order); setState("done"); }
      else toast.info("Payment is still pending with Stripe. Please wait a moment and check again.");
    } catch { toast.error("Couldn't check payment status right now"); }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm" role="status" aria-live="polite">
        {state === "verifying" && (
          <>
            <Loader2 className="mx-auto h-14 w-14 animate-spin text-teal-700" />
            <h1 className="mt-4 text-xl font-extrabold text-slate-900">Verifying your payment…</h1>
            <p className="mt-2 text-sm text-slate-500">We&apos;re confirming directly with Stripe on the server. Please don&apos;t close this tab — your login stays intact either way.</p>
          </>
        )}
        {state === "done" && (
          <>
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h1 className="mt-4 text-xl font-extrabold text-slate-900">Payment successful</h1>
            <p className="mt-2 text-sm text-slate-500">
              {order ? `Your order for “${order.listingTitle || order.listing?.title || "your item"}” (${bdt(order.amount)}) is confirmed. The seller will ship it soon.` : "Your payment has been verified and your order is confirmed."}
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <Link href="/dashboard/user/orders" className={btnPrimary}>View My Orders</Link>
              <Link href="/listings" className={btnGhost}>Continue Browsing</Link>
            </div>
          </>
        )}
        {state === "failed" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-red-500" />
            <h1 className="mt-4 text-xl font-extrabold text-slate-900">Payment not confirmed yet</h1>
            <p className="mt-2 text-sm text-slate-500">{message || "Stripe hasn't confirmed this payment."} Your order has <strong>not</strong> been marked paid, and you are still logged in. You can safely retry verification.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <button onClick={retry} className={`${btnPrimary} gap-2`}><RefreshCcw className="h-4 w-4" /> Verify again</button>
              <button onClick={checkStatus} className={btnGhost}>Check payment status</button>
              <Link href="/dashboard/user/orders" className={btnGhost}>My Orders</Link>
            </div>
          </>
        )}
        {state === "needsession" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-amber-500" />
            <h1 className="mt-4 text-xl font-extrabold text-slate-900">Missing payment session</h1>
            <p className="mt-2 text-sm text-slate-500">We couldn&apos;t find a Stripe session ID in this link. If you just paid, check My Orders — pending payments are re-verified automatically.</p>
            <Link href="/dashboard/user/orders" className={`${btnPrimary} mt-6`}>Check My Orders</Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense fallback={<div className="py-20 text-center text-slate-500">Loading…</div>}><SuccessInner /></Suspense>;
}
