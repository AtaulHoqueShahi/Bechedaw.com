"use client";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { XCircle } from "lucide-react";
import { apiPost } from "@/lib/api";
import { btnPrimary, btnGhost } from "@/components/ui";
import { useState } from "react";

function CancelledInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const orderId = sp.get("orderId");
  const [busy, setBusy] = useState(false);

  async function retry() {
    if (!orderId) { router.push("/listings"); return; }
    setBusy(true);
    try {
      const res = await apiPost<{ checkoutUrl?: string }>("/orders/" + orderId + "/checkout", {});
      if (res.checkoutUrl) window.location.href = res.checkoutUrl;
      else toast.error("Checkout couldn't be restarted. Open the order to try again.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't restart checkout");
    } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <XCircle className="mx-auto h-14 w-14 text-amber-500" />
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">Checkout cancelled</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          No payment was taken. You&apos;re still logged in, and your order is saved as pending — you can retry payment from My Orders whenever you&apos;re ready. We won&apos;t create a duplicate order.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={retry} disabled={busy} className={btnPrimary}>{busy ? "Restarting…" : "Retry Payment"}</button>
          <Link href="/dashboard/user/orders" className={btnGhost}>View My Orders</Link>
          <Link href="/listings" className={btnGhost}>Browse More</Link>
        </div>
      </div>
    </div>
  );
}
export default function PaymentCancelledPage() {
  return <Suspense fallback={<div className="py-20 text-center text-slate-500">Loading…</div>}><CancelledInner /></Suspense>;
}
