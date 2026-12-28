
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import {
  XCircle,
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCcw,
} from "lucide-react";

import { apiGet, apiPost, ApiError } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { btnPrimary, btnGhost } from "@/components/ui";

import type { ApiResponse, Order } from "@/lib/types";

type PaymentInfo = {
  status?: string;
  method?: string;
  transactionId?: string | null;
};

type PageState =
  | "loading"
  | "paid"
  | "pending"
  | "retryable"
  | "error"
  | "missing"
  | "unauthenticated";

function CancelledInner() {
  const sp = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const orderId = sp.get("orderId");

  const [state, setState] = useState<PageState>(
    orderId ? "loading" : "missing"
  );

  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkVersion, setCheckVersion] = useState(0);

  // Always check payment status with the backend.
  useEffect(() => {
    if (authLoading) return;

    if (!orderId) {
      setState("missing");
      setMessage("No order reference was provided.");
      return;
    }

    if (!user) {
      setState("unauthenticated");
      return;
    }

    let cancelled = false;

    async function checkPayment() {
      setState("loading");

      try {
        const response = await apiGet<
          ApiResponse<{
            order: Order;
            payment: PaymentInfo | null;
          }>
        >(`/payments/status/${orderId}`);

        if (cancelled) return;

        const currentOrder = response.data?.order;
        const payment = response.data?.payment;

        if (!currentOrder) {
          setState("error");
          setMessage("Order information could not be found.");
          return;
        }

        setOrder(currentOrder);

        if (currentOrder.paymentStatus === "paid") {
          setState("paid");
          setMessage(
            "Your payment has already been verified successfully."
          );
          return;
        }

        const paymentStatus = String(
          payment?.status || ""
        ).toLowerCase();

        if (
          paymentStatus === "failed" ||
          paymentStatus === "cancelled" ||
          paymentStatus === "canceled"
        ) {
          setState("retryable");
          setMessage(
            "The previous payment attempt was not completed. You can try checkout again."
          );
          return;
        }

        setState("pending");
        setMessage(
          "Your payment is still awaiting confirmation from SSLCOMMERZ. Please check the status before attempting another payment."
        );
      } catch (error) {
        if (cancelled) return;

        setState("error");

        setMessage(
          error instanceof ApiError
            ? error.message
            : "Could not retrieve the payment status."
        );
      }
    }

    checkPayment();

    return () => {
      cancelled = true;
    };
  }, [orderId, user, authLoading, checkVersion]);

  // Retry payment only when backend reports a failed/cancelled attempt.
  async function retry() {
    if (!orderId || busy || state !== "retryable") {
      return;
    }

    setBusy(true);

    try {
      const response = await apiPost<{
        checkoutUrl?: string;
        transactionId?: string;
      }>(
        `/orders/${orderId}/checkout`,
        {}
      );

      if (response.checkoutUrl) {
        window.location.href = response.checkoutUrl;
        return;
      }

      setMessage(
        "A new checkout URL was not returned. Please check your order status."
      );

      setState("error");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not restart checkout."
      );

      setState("error");
    } finally {
      setBusy(false);
    }
  }

  function refreshStatus() {
    setCheckVersion((version) => version + 1);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <div
        className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"
        role="status"
        aria-live="polite"
      >
        {/* Loading */}
        {state === "loading" && (
          <>
            <Loader2 className="mx-auto h-14 w-14 animate-spin text-teal-700" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Checking payment status...
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Please wait while we check your order with our server.
            </p>
          </>
        )}

        {/* Payment already successful */}
        {state === "paid" && (
          <>
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Payment already successful
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {message}
            </p>

            {order && (
              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left">
                <div className="flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Item
                  </span>

                  <span className="text-right text-sm font-semibold text-slate-900">
                    {order.listingTitle ||
                      order.listing?.title ||
                      "Your item"}
                  </span>
                </div>

                <div className="mt-3 flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Amount
                  </span>

                  <span className="text-sm font-bold text-teal-800">
                    ৳{Number(order.amount).toLocaleString("en-BD")}
                  </span>
                </div>

                <div className="mt-3 flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Payment status
                  </span>

                  <span className="text-sm font-bold text-emerald-700">
                    Paid
                  </span>
                </div>
              </div>
            )}

            <div className="mt-7">
              <Link
                href="/dashboard/user/orders"
                className={btnPrimary}
              >
                View My Orders
              </Link>
            </div>
          </>
        )}

        {/* Payment still pending */}
        {state === "pending" && (
          <>
            <Clock3 className="mx-auto h-14 w-14 text-amber-500" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Payment verification pending
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {message}
            </p>

            {order && (
              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left">
                <div className="flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Order
                  </span>

                  <span className="text-right text-sm font-semibold text-slate-900">
                    {order.listingTitle ||
                      order.listing?.title ||
                      "Your item"}
                  </span>
                </div>

                <div className="mt-3 flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Amount
                  </span>

                  <span className="text-sm font-bold text-teal-800">
                    ৳{Number(order.amount).toLocaleString("en-BD")}
                  </span>
                </div>
              </div>
            )}

            <p className="mt-4 text-xs leading-relaxed text-amber-700">
              Do not start another payment while the previous
              transaction is still pending. If money appears
              to have been deducted, contact the marketplace
              support before retrying.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={refreshStatus}
                className={btnPrimary}
              >
                <RefreshCcw className="h-4 w-4" />
                Check Again
              </button>

              <Link
                href="/dashboard/user/orders"
                className={btnGhost}
              >
                View My Orders
              </Link>
            </div>
          </>
        )}

        {/* Previous payment failed or cancelled */}
        {state === "retryable" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-amber-500" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Checkout not completed
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {message}
            </p>

            {order && (
              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left">
                <div className="flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Item
                  </span>

                  <span className="text-right text-sm font-semibold text-slate-900">
                    {order.listingTitle ||
                      order.listing?.title ||
                      "Your item"}
                  </span>
                </div>

                <div className="mt-3 flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Payment status
                  </span>

                  <span className="text-sm font-semibold capitalize text-amber-700">
                    {order.paymentStatus}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={retry}
                disabled={busy}
                className={btnPrimary}
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Restarting...
                  </>
                ) : (
                  <>
                    <RefreshCcw className="h-4 w-4" />
                    Retry Payment
                  </>
                )}
              </button>

              <Link
                href="/dashboard/user/orders"
                className={btnGhost}
              >
                View My Orders
              </Link>
            </div>
          </>
        )}

        {/* Error */}
        {state === "error" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-red-500" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Unable to check payment
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {message}
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={refreshStatus}
                className={btnPrimary}
              >
                <RefreshCcw className="h-4 w-4" />
                Try Again
              </button>

              <Link
                href="/dashboard/user/orders"
                className={btnGhost}
              >
                View My Orders
              </Link>
            </div>
          </>
        )}

        {/* Missing order */}
        {state === "missing" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-amber-500" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Order reference missing
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {message}
            </p>

            <div className="mt-7">
              <Link
                href="/dashboard/user/orders"
                className={btnPrimary}
              >
                View My Orders
              </Link>
            </div>
          </>
        )}

        {/* Not signed in */}
        {state === "unauthenticated" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-amber-500" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Sign in required
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Sign in with the account used to place this order
              to check its payment status.
            </p>

            <div className="mt-7">
              <Link
                href="/login"
                className={btnPrimary}
              >
                Sign In
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-teal-700" />
        </div>
      }
    >
      <CancelledInner />
    </Suspense>
  );
}
