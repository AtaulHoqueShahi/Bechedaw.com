
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  apiGet,
  apiPost,
  apiDelete,
  ApiError,
} from "@/lib/api";

import type {
  ApiResponse,
  Listing,
  Review,
} from "@/lib/types";

import { useAuth } from "@/components/AuthProvider";

import {
  Badge,
  btnPrimary,
  btnGhost,
  inputCls,
  labelCls,
  EmptyState,
} from "@/components/ui";

import {
  bdt,
  conditionLabel,
  fmtDate,
  initials,
} from "@/lib/format";

import { FALLBACK_IMG } from "@/components/ListingCard";

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wish, setWish] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [buyOpen, setBuyOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const [ship, setShip] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    postcode: "",
    note: "",
  });

  // Load listing and reviews.
  useEffect(() => {
    let alive = true;

    async function loadListing() {
      try {
        const [r, rv] = await Promise.all([
          apiGet<ApiResponse<Listing>>(`/listings/${id}`),

          apiGet<ApiResponse<Review[]>>(
            `/reviews?listingId=${id}`
          ).catch(
            () =>
              ({
                success: true,
                data: [],
              }) as ApiResponse<Review[]>
          ),
        ]);

        if (!alive) return;

        setListing(r.data || null);
        setReviews(rv.data || []);

        if (user) {
          setShip((current) => ({
            ...current,
            name: user.name || current.name,
          }));
        }
      } catch (e) {
        if (alive) {
          setError(
            e instanceof ApiError
              ? e.message
              : "Listing not found"
          );
        }
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    }

    loadListing();

    return () => {
      alive = false;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.id]);

  // Check wishlist status.
  useEffect(() => {
    if (!user || !listing) return;

    apiGet<ApiResponse<Listing[]>>("/users/me/wishlist")
      .then((r) => {
        setWish(
          (r.data || []).some(
            (item) => item._id === listing._id
          )
        );
      })
      .catch(() => {});
  }, [user, listing]);

  // Add or remove wishlist item.
  async function toggleWish() {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      if (wish) {
        await apiDelete(`/users/me/wishlist/${id}`);
        setWish(false);
        toast.success("Removed from wishlist");
      } else {
        await apiPost(`/users/me/wishlist/${id}`);
        setWish(true);
        toast.success("Added to wishlist");
      }
    } catch (e) {
      toast.error(
        e instanceof Error
          ? e.message
          : "Failed to update wishlist"
      );
    }
  }

  // Start SSLCOMMERZ checkout.
  async function buy(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!user) {
      router.push("/login");
      return;
    }

    if (
      !ship.name.trim() ||
      !ship.phone.trim() ||
      !ship.address.trim() ||
      !ship.city.trim() ||
      !ship.postcode.trim()
    ) {
      toast.error("Please complete all required shipping details");
      return;
    }

    setBusy(true);

    try {
      const res = await apiPost<ApiResponse>(
        "/orders",
        {
          listingId: id,
          shippingAddress: {
            name: ship.name.trim(),
            phone: ship.phone.trim(),
            address: ship.address.trim(),
            city: ship.city.trim(),
            postcode: ship.postcode.trim(),
            note: ship.note.trim(),
          },
        }
      );

      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }

      toast.error(
        "Checkout URL was not returned. Please try again."
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not start checkout"
      );
    } finally {
      setBusy(false);
    }
  }

  // Loading state.
  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-slate-200" />

          <div className="space-y-3">
            <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-1/3 animate-pulse rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  // Listing unavailable.
  if (error || !listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Listing unavailable"
          hint={
            error ||
            "This listing may have been removed or is awaiting approval."
          }
          action={
            <Link href="/listings" className={btnPrimary}>
              Browse listings
            </Link>
          }
        />
      </div>
    );
  }

  const images = listing.images?.length
    ? listing.images
    : [FALLBACK_IMG];

  const mine =
    user && String(listing.sellerId) === user._id;

  const avg = reviews.length
    ? reviews.reduce((total, review) => {
        return total + review.rating;
      }, 0) / reviews.length
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav
        className="mb-5 text-sm text-slate-500"
        aria-label="Breadcrumb"
      >
        <Link
          href="/listings"
          className="hover:text-teal-700"
        >
          Browse
        </Link>

        {" / "}

        {listing.category && (
          <>
            <Link
              href={`/listings?category=${listing.category._id}`}
              className="hover:text-teal-700"
            >
              {listing.category.name}
            </Link>

            {" / "}
          </>
        )}

        <span className="text-slate-800">
          {listing.title}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Left column */}
        <div>
          {/* Main image */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activeImg]}
              alt={listing.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          {/* Image thumbnails */}
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`shrink-0 overflow-hidden rounded-xl ring-2 ${
                    i === activeImg
                      ? "ring-teal-600"
                      : "ring-transparent"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    className="h-16 w-20 object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Description */}
          <section
            className="mt-8 rounded-3xl border border-slate-200 bg-white p-6"
            aria-label="Description"
          >
            <h2 className="text-lg font-extrabold text-slate-900">
              Description
            </h2>

            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">
              {listing.description}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-slate-400">Condition</dt>
                <dd className="mt-0.5 font-semibold capitalize">
                  {conditionLabel[listing.condition] ||
                    listing.condition}
                </dd>
              </div>

              <div>
                <dt className="text-slate-400">Location</dt>
                <dd className="mt-0.5 font-semibold">
                  {listing.location}
                </dd>
              </div>

              <div>
                <dt className="text-slate-400">Views</dt>
                <dd className="mt-0.5 flex items-center gap-1 font-semibold">
                  <Eye className="h-4 w-4" />
                  {listing.views ?? 0}
                </dd>
              </div>

              <div>
                <dt className="text-slate-400">Listed</dt>
                <dd className="mt-0.5 font-semibold">
                  {fmtDate(listing.createdAt)}
                </dd>
              </div>
            </dl>
          </section>

          {/* Reviews */}
          <section
            className="mt-6 rounded-3xl border border-slate-200 bg-white p-6"
            aria-label="Reviews"
          >
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              Reviews

              {reviews.length > 0 && (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600">
                  <Star className="h-4 w-4 fill-current" />
                  {avg.toFixed(1)} ({reviews.length})
                </span>
              )}
            </h2>

            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No reviews yet for this listing. Reviews appear
                here after buyers receive their orders.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {reviews.slice(0, 8).map((review) => (
                  <li key={review._id} className="py-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                        {initials(review.reviewer?.name)}
                      </span>

                      <p className="text-sm font-semibold text-slate-900">
                        {review.reviewer?.name || "Buyer"}
                      </p>

                      <span
                        className="flex gap-0.5 text-amber-500"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map(
                          (_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < review.rating
                                  ? "fill-current"
                                  : "text-slate-300"
                              }`}
                            />
                          )
                        )}
                      </span>

                      <span className="ml-auto text-xs text-slate-400">
                        {fmtDate(review.createdAt)}
                      </span>
                    </div>

                    {review.comment && (
                      <p className="mt-1.5 pl-10 text-sm text-slate-600">
                        {review.comment}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right column */}
        <div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900">
                {listing.title}
              </h1>

              <Badge value={listing.status} />
            </div>

            <p className="mt-3 text-3xl font-extrabold tracking-tight text-teal-800">
              {bdt(listing.price)}
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4" />
              {listing.location} ·{" "}
              {conditionLabel[listing.condition] ||
                listing.condition}
            </p>

            {/* Seller information */}
            {listing.seller && (
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5">
                {listing.seller.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={listing.seller.image}
                    alt=""
                    className="h-11 w-11 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 font-bold text-white">
                    {initials(
                      listing.seller.businessName ||
                        listing.seller.name
                    )}
                  </span>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {listing.seller.businessName ||
                      listing.seller.name}
                  </p>

                  <p className="flex items-center gap-1 text-xs text-teal-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Seller on Bechedaw
                  </p>
                </div>
              </div>
            )}

            {/* Buy and wishlist buttons */}
            {(listing.status === "approved" ||
              listing.status === "active") ? (
              mine ? (
                <Link
                  href="/dashboard/seller/listings"
                  className={`${btnGhost} mt-5 w-full`}
                >
                  This is your listing — manage it
                </Link>
              ) : (
                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => {
                      if (user) {
                        setBuyOpen(true);
                      } else {
                        router.push("/login");
                      }
                    }}
                    className={`${btnPrimary} flex-1 py-3`}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Buy Now
                  </button>

                  <button
                    onClick={toggleWish}
                    aria-label="Toggle wishlist"
                    className={`flex h-[46px] w-12 items-center justify-center rounded-xl border transition ${
                      wish
                        ? "border-red-200 bg-red-50 text-red-500"
                        : "border-slate-300 text-slate-600 hover:border-red-300 hover:text-red-500"
                    }`}
                  >
                    <Heart
                      className={
                        wish
                          ? "fill-current h-5 w-5"
                          : "h-5 w-5"
                      }
                    />
                  </button>
                </div>
              )
            ) : listing.status === "sold" ? (
              <p className="mt-5 rounded-xl bg-slate-100 px-4 py-3 text-center text-sm font-semibold text-slate-600">
                This item has been sold.
              </p>
            ) : (
              <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800">
                This listing is {listing.status} and not yet
                available to buy.
              </p>
            )}

            {/* Security information */}
            <ul className="mt-5 space-y-2 text-sm text-slate-600">
              <li className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                Payment is verified securely on our server
                through SSLCOMMERZ.
              </li>

              <li className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                Moderated listing from an approved seller.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Checkout modal */}
      {buyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Checkout"
        >
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Checkout
                </h2>

                <p className="text-sm text-slate-500">
                  {listing.title} ·{" "}
                  <span className="font-bold text-teal-800">
                    {bdt(listing.price)}
                  </span>
                </p>
              </div>

              <button
                onClick={() => setBuyOpen(false)}
                aria-label="Close checkout"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={buy}
              className="mt-5 space-y-3.5"
            >
              {/* Full name */}
              <div>
                <label
                  htmlFor="ship-name"
                  className={labelCls}
                >
                  Full name
                </label>

                <input
                  id="ship-name"
                  value={ship.name}
                  onChange={(e) =>
                    setShip({
                      ...ship,
                      name: e.target.value,
                    })
                  }
                  required
                  className={inputCls}
                  autoComplete="name"
                />
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="ship-phone"
                  className={labelCls}
                >
                  Phone
                </label>

                <input
                  id="ship-phone"
                  type="tel"
                  value={ship.phone}
                  onChange={(e) =>
                    setShip({
                      ...ship,
                      phone: e.target.value,
                    })
                  }
                  required
                  placeholder="01XXXXXXXXX"
                  className={inputCls}
                  autoComplete="tel"
                />
              </div>

              {/* Shipping address */}
              <div>
                <label
                  htmlFor="ship-addr"
                  className={labelCls}
                >
                  Shipping address
                </label>

                <textarea
                  id="ship-addr"
                  value={ship.address}
                  onChange={(e) =>
                    setShip({
                      ...ship,
                      address: e.target.value,
                    })
                  }
                  required
                  rows={2}
                  className={inputCls}
                  placeholder="House, road, area"
                  autoComplete="street-address"
                />
              </div>

              {/* City */}
              <div>
                <label
                  htmlFor="ship-city"
                  className={labelCls}
                >
                  City
                </label>

                <input
                  id="ship-city"
                  value={ship.city}
                  onChange={(e) =>
                    setShip({
                      ...ship,
                      city: e.target.value,
                    })
                  }
                  required
                  className={inputCls}
                  autoComplete="address-level2"
                />
              </div>

              {/* Postcode */}
              <div>
                <label
                  htmlFor="ship-postcode"
                  className={labelCls}
                >
                  Postal / ZIP code
                </label>

                <input
                  id="ship-postcode"
                  type="text"
                  inputMode="numeric"
                  value={ship.postcode}
                  onChange={(e) =>
                    setShip({
                      ...ship,
                      postcode: e.target.value,
                    })
                  }
                  required
                  placeholder="Example: 1000"
                  className={inputCls}
                  autoComplete="postal-code"
                />
              </div>

              {/* Optional delivery note */}
              <div>
                <label
                  htmlFor="ship-note"
                  className={labelCls}
                >
                  Delivery note (optional)
                </label>

                <input
                  id="ship-note"
                  value={ship.note}
                  onChange={(e) =>
                    setShip({
                      ...ship,
                      note: e.target.value,
                    })
                  }
                  className={inputCls}
                  placeholder="Any additional instructions"
                />
              </div>

              {/* Payment information */}
              <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-500">
                You&apos;ll be redirected to the secure
                SSLCOMMERZ payment page. The price (
                {bdt(listing.price)}) is confirmed from our
                database. Your order is marked paid only after
                server-side payment verification.
              </p>

              <button
                type="submit"
                disabled={busy}
                className={`${btnPrimary} w-full py-3`}
              >
                {busy
                  ? "Creating secure checkout..."
                  : `Continue to payment — ${bdt(listing.price)}`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
