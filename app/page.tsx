
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CreditCard,
  Eye,
  MessageSquareQuote,
  MousePointerClick,
  PackageSearch,
  ShieldCheck,
  Star,
  Store,
  Truck,
} from "lucide-react";

import { apiGet } from "@/lib/api";
import type {
  ApiResponse,
  Category,
  Listing,
} from "@/lib/types";

import ListingCard from "@/components/ListingCard";

import {
  SkeletonCard,
  EmptyState,
  btnAmber,
  btnPrimary,
} from "@/components/ui";

import { FALLBACK_IMG } from "@/components/ListingCard";

const CATEGORY_ICONS = [
  "Smartphone",
  "Armchair",
  "Car",
  "BookOpen",
  "Shirt",
  "Refrigerator",
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    async function loadHomePage() {
      try {
        const [featuredResponse, categoryResponse] =
          await Promise.all([
            apiGet<ApiResponse<Listing[]>>(
              "/listings/featured"
            ),
            apiGet<ApiResponse<Category[]>>(
              "/categories"
            ),
          ]);

        if (!alive) return;

        setFeatured(featuredResponse.data || []);

        setCategories(
          (categoryResponse.data || []).slice(0, 6)
        );
      } catch {
        if (alive) {
          setError(
            "Couldn't load listings right now. Please refresh in a moment."
          );
        }
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    }

    loadHomePage();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0b1e2d] text-white">
        <div
          className="absolute inset-y-0 right-0 hidden w-1/2 lg:block"
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=70"
            alt=""
            className="h-full w-full object-cover opacity-70"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#0b1e2d] via-[#0b1e2d]/55 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-teal-200 ring-1 ring-white/15">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified sellers · Moderated listings · Secure payments
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Good things deserve a second home.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Bechedaw is Bangladesh&apos;s community marketplace
              for pre-loved finds — phones, furniture, vehicles
              and more, sold by verified local sellers with
              secure SSLCOMMERZ payment processing.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/listings" className={btnAmber}>
                Explore Listings
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/become-seller"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"
              >
                <Store className="h-4 w-4" />
                Start Selling
              </Link>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="sr-only">Listings</dt>
                <dd className="text-2xl font-extrabold text-amber-400">
                  {featured.length
                    ? `${featured.length}+`
                    : "Live"}
                </dd>
                <dd className="text-xs text-slate-400">
                  Featured finds today
                </dd>
              </div>

              <div>
                <dd className="text-2xl font-extrabold text-amber-400">
                  64 districts
                </dd>
                <dd className="text-xs text-slate-400">
                  Sellers across Bangladesh
                </dd>
              </div>

              <div>
                <dd className="flex items-center gap-1 text-2xl font-extrabold text-amber-400">
                  <Star className="h-5 w-5 fill-current" />
                  4.8
                </dd>
                <dd className="text-xs text-slate-400">
                  Community rating
                </dd>
              </div>
            </dl>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section
        className="mx-auto max-w-7xl px-4 pt-12 sm:px-6"
        aria-label="Popular categories"
      >
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Popular Categories
          </h2>

          <Link
            href="/categories"
            className="shrink-0 text-sm font-semibold text-teal-700 hover:underline"
          >
            All categories
          </Link>
        </div>

        {loading ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : categories.length ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category, i) => (
              <Link
                key={category._id}
                href={`/listings?category=${category._id}`}
                className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-teal-600 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-lg font-bold text-teal-800 group-hover:bg-teal-700 group-hover:text-white">
                  {category.image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={category.image}
                      alt=""
                      className="h-11 w-11 rounded-xl object-cover"
                    />
                  ) : (
                    <CategoryGlyph index={i} />
                  )}
                </span>

                <p className="mt-3 text-sm font-semibold text-slate-900">
                  {category.name}
                </p>

                <p className="text-xs text-slate-500">
                  {category.listingCount ?? 0} listing
                  {(category.listingCount ?? 0) === 1
                    ? ""
                    : "s"}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            Categories will appear here once the admin adds them.
          </p>
        )}
      </section>

      {/* Featured Listings */}
      <section
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6"
        aria-label="Featured listings"
      >
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Featured Listings
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Hand-picked, approved and available right now.
            </p>
          </div>

          <Link
            href="/listings"
            className="shrink-0 text-sm font-semibold text-teal-700 hover:underline"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-4 text-sm text-amber-900">
            {error}
          </div>
        ) : featured.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="No featured listings yet"
              hint="New approved listings will show up here. Browse everything available meanwhile."
              action={
                <Link
                  href="/listings"
                  className={btnPrimary}
                >
                  Browse Listings
                </Link>
              }
            />
          </div>
        )}
      </section>

      {/* How it works */}
      <section
        className="border-y border-slate-200 bg-white"
        aria-label="How it works"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How Bechedaw Works
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Step
              icon={<MousePointerClick className="h-6 w-6" />}
              title="Create an account"
              text="Sign up as a buyer in seconds, or register as a seller and get approved by our team."
            />

            <Step
              icon={<PackageSearch className="h-6 w-6" />}
              title="Browse or list a product"
              text="Search thousands of moderated listings, or publish yours with photos, condition and price."
            />

            <Step
              icon={<CreditCard className="h-6 w-6" />}
              title="Secure transaction"
              text="Pay securely through SSLCOMMERZ checkout. Our server validates every transaction before confirming the order."
            />

            <Step
              icon={<Truck className="h-6 w-6" />}
              title="Receive & review"
              text="The seller ships your item, you confirm delivery, then leave a review to help the community."
            />
          </div>
        </div>
      </section>

      {/* Why choose Bechedaw */}
      <section
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6"
        aria-label="Why choose Bechedaw"
      >
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Why Choose Bechedaw?
        </h2>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Why
            icon={<BadgeCheck className="h-6 w-6" />}
            title="Verified Sellers"
            text="Sellers pass an admin approval check before they can list anything."
          />

          <Why
            icon={<ShieldCheck className="h-6 w-6" />}
            title="Moderated Listings"
            text="Every listing is reviewed before it becomes publicly visible."
          />

          <Why
            icon={<CreditCard className="h-6 w-6" />}
            title="Secure Payments"
            text="SSLCOMMERZ-powered checkout with server-side transaction validation."
          />

          <Why
            icon={<MessageSquareQuote className="h-6 w-6" />}
            title="Community Reviews"
            text="Only delivered orders can be reviewed — honest ratings, no fakes."
          />

          <Why
            icon={<Bot className="h-6 w-6" />}
            title="AI Shopping Assistant"
            text="Describe what you need and get real matching listings instantly."
          />
        </div>

        {/* Seller CTA */}
        <div className="mt-10 grid items-center gap-8 overflow-hidden rounded-3xl bg-[#0b1e2d] text-white lg:grid-cols-2">
          <div className="p-8 sm:p-12">
            <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Turn your unused things into someone&apos;s treasure.
            </h3>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              A phone in a drawer, a chair gathering dust — list
              it in minutes and reach buyers in every district.
              Approved sellers get a full dashboard for listings,
              sales and payouts tracking.
            </p>

            <Link
              href="/become-seller"
              className={`${btnAmber} mt-6`}
            >
              Become a Seller
              <ArrowRight className="h-4 w-4" />
            </Link>

            <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <Eye className="h-4 w-4" />
              Popular listings attract hundreds of views every week.
            </p>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={FALLBACK_IMG}
            alt="Seller handing over a package"
            className="h-64 w-full object-cover lg:h-full lg:min-h-[320px]"
            loading="lazy"
          />
        </div>
      </section>
    </div>
  );
}

function CategoryGlyph({ index }: { index: number }) {
  const name =
    CATEGORY_ICONS[index % CATEGORY_ICONS.length];

  return (
    <span aria-hidden="true">
      {name.slice(0, 1)}
    </span>
  );
}

function Step({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#f5f6f3] p-5">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-700 text-white">
        {icon}
      </span>

      <h3 className="mt-4 font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm leading-relaxed text-slate-500">
        {text}
      </p>
    </div>
  );
}

function Why({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-600 hover:shadow-sm">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
        {icon}
      </span>

      <h3 className="mt-3 text-sm font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm leading-relaxed text-slate-500">
        {text}
      </p>
    </div>
  );
}
