
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import {
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCcw,
  XCircle,
} from "lucide-react";

import {
  apiGet,
  ApiError,
} from "@/lib/api";

import { useAuth } from "@/components/AuthProvider";

import {
  btnPrimary,
  btnGhost,
} from "@/components/ui";

import type {
  ApiResponse,
  Order,
} from "@/lib/types";

import { bdt } from "@/lib/format";

type PaymentState =
  | "checking"
  | "paid"
  | "pending"
  | "error"
  | "missing";

function SuccessInner() {
  const sp = useSearchParams();
  const { user, loading } = useAuth();

  const orderId = sp.get("orderId");
  const reviewPending = sp.get("review") === "1";

  const [state, setState] = useState<PaymentState>(
    orderId ? "checking" : "missing"
  );

  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (loading) return;

    if (!orderId) {
      setState("missing");
      setMessage(
        "No order reference was provided. Please check your orders."
      );
      return;
    }

    if (!user) {
      setState("error");
      setMessage(
        "Please sign in with the account used to place this order."
      );
      return;
    }

    let cancelled = false;

    let timer: ReturnType<typeof setTimeout> | undefined;

    async function checkPaymentStatus() {
      try {
        const response = await apiGet<
          ApiResponse<{ order: Order }>
        >(`/payments/status/${orderId}`);

        if (cancelled) return;

        const currentOrder = response.data?.order;

        if (!currentOrder) {
          setState("error");
          setMessage(
            "The order information could not be found."
          );
          return;
        }

        setOrder(currentOrder);

        if (currentOrder.paymentStatus === "paid") {
          setState("paid");
          setMessage("");
          return;
        }

        setState("pending");

        if (reviewPending) {
          setMessage(
            "Your payment has been received by the gateway and is undergoing additional verification. We will update your order after verification."
          );
        } else {
          setMessage(
            "Your payment is being verified by SSLCOMMERZ. The order will be marked as paid only after server-side verification."
          );
        }

        // Retry automatically while the gateway callback/IPN
        // is being processed.
        if (attempt < 8) {
          timer = setTimeout(() => {
            if (!cancelled) {
              setAttempt((previous) => previous + 1);
            }
          }, 2500);
        }
      } catch (error) {
        if (cancelled) return;

        setState("pending");

        setMessage(
          error instanceof ApiError
            ? error.message
            : "We could not check the payment status right now. Please try again."
        );

        if (attempt < 8) {
          timer = setTimeout(() => {
            if (!cancelled) {
              setAttempt((previous) => previous + 1);
            }
          }, 3000);
        }
      }
    }

    checkPaymentStatus();

    return () => {
      cancelled = true;

      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [
    orderId,
    user,
    loading,
    attempt,
    reviewPending,
  ]);

  function retryCheck() {
    setState("checking");
    setAttempt((previous) => previous + 1);
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <div
        className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"
        role="status"
        aria-live="polite"
      >
        {/* Checking */}
        {state === "checking" && (
          <>
            <Loader2 className="mx-auto h-14 w-14 animate-spin text-teal-700" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Verifying your payment...
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Please wait while we confirm your payment
              securely with SSLCOMMERZ.
            </p>
          </>
        )}

        {/* Payment successful */}
        {state === "paid" && (
          <>
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Payment successful!
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Your payment has been verified successfully.
              Your order is now marked as paid.
            </p>

            {order && (
              <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-left">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Order summary
                </p>

                <div className="mt-3 flex justify-between gap-4">
                  <span className="text-sm text-slate-500">
                    Item
                  </span>

                  <span className="text-right text-sm font-bold text-slate-900">
                    {order.listingTitle ||
                      order.listing?.title ||
                      "Your item"}
                  </span>
                </div>

                <div className="mt-3 flex justify-between gap-4">
                  <span className="text-sm text-slate-500">
                    Amount
                  </span>

                  <span className="text-sm font-bold text-teal-800">
                    {bdt(order.amount)}
                  </span>
                </div>

                <div className="mt-3 flex justify-between gap-4">
                  <span className="text-sm text-slate-500">
                    Payment status
                  </span>

                  <span className="text-sm font-bold capitalize text-emerald-700">
                    {order.paymentStatus}
                  </span>
                </div>

                <div className="mt-3 flex justify-between gap-4">
                  <span className="text-sm text-slate-500">
                    Order ID
                  </span>

                  <span className="break-all text-right text-xs font-medium text-slate-700">
                    {order._id}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/dashboard/user/orders"
                className={btnPrimary}
              >
                View My Orders
              </Link>

              <Link
                href="/listings"
                className={btnGhost}
              >
                Continue Shopping
              </Link>
            </div>
          </>
        )}

        {/* Payment pending */}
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

                <div className="mt-2 flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Amount
                  </span>

                  <span className="text-sm font-bold text-teal-800">
                    {bdt(order.amount)}
                  </span>
                </div>

                <div className="mt-2 flex justify-between gap-3">
                  <span className="text-sm text-slate-500">
                    Status
                  </span>

                  <span className="text-sm font-semibold capitalize text-amber-700">
                    {order.paymentStatus}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={retryCheck}
                className={btnPrimary}
              >
                <RefreshCcw className="h-4 w-4" />
                Check Payment Again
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
              Unable to verify payment
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {message}
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/dashboard/user/orders"
                className={btnPrimary}
              >
                View My Orders
              </Link>

              <Link
                href="/login"
                className={btnGhost}
              >
                Sign In
              </Link>
            </div>
          </>
        )}

        {/* Missing order reference */}
        {state === "missing" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-amber-500" />

            <h1 className="mt-4 text-xl font-extrabold text-slate-900">
              Order reference missing
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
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
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex max-w-xl items-center justify-center px-4 py-24">
          <Loader2 className="h-10 w-10 animate-spin text-teal-700" />
        </div>
      }
    >
      <SuccessInner />
    </Suspense>
  );
}
