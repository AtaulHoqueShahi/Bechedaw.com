
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { apiGet } from "@/lib/api";
import type {
  ApiResponse,
  Category,
  Listing,
  Pagination,
} from "@/lib/types";
import ListingCard from "@/components/ListingCard";
import {
  SkeletonCard,
  EmptyState,
  btnPrimary,
  inputCls,
  labelCls,
} from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

const CONDITIONS = ["", "new", "like-new", "used", "refurbished"];

// Three listings per page for the current pagination test.
const LISTINGS_PER_PAGE = 3;

function BrowseInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const [data, setData] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [filtersOpen, setFiltersOpen] = useState(false);

  const params = useMemo(() => {
    const p = new URLSearchParams(sp.toString());

    return {
      search: p.get("search") || "",
      category: p.get("category") || "",
      condition: p.get("condition") || "",
      location: p.get("location") || "",
      minPrice: p.get("minPrice") || "",
      maxPrice: p.get("maxPrice") || "",
      sort: p.get("sort") || "newest",
      page: p.get("page") || "1",
    };
  }, [sp]);

  // Update URL and loading state from user interactions.
  const update = (patch: Record<string, string>) => {
    setLoading(true);

    const p = new URLSearchParams(sp.toString());

    for (const [k, v] of Object.entries(patch)) {
      if (v) {
        p.set(k, v);
      } else {
        p.delete(k);
      }
    }

    if (!("page" in patch)) {
      p.delete("page");
    }

    router.replace(
      `/listings${p.toString() ? `?${p.toString()}` : ""}`,
      { scroll: false }
    );
  };

  // Fetch listings when URL filters or pagination changes.
  useEffect(() => {
    let active = true;

    const fetchListings = async () => {
      try {
        const q = new URLSearchParams({
          page: params.page,
          limit: String(LISTINGS_PER_PAGE),
        });

        if (params.search) q.set("search", params.search);
        if (params.category) q.set("category", params.category);
        if (params.condition) q.set("condition", params.condition);
        if (params.location) q.set("location", params.location);
        if (params.minPrice) q.set("minPrice", params.minPrice);
        if (params.maxPrice) q.set("maxPrice", params.maxPrice);

        q.set("sort", params.sort || "newest");

        const [res, cats] = await Promise.all([
          apiGet<ApiResponse<Listing[]>>(
            `/listings?${q.toString()}`
          ),
          apiGet<ApiResponse<Category[]>>("/categories"),
        ]);

        if (!active) return;

        setData(res.data || []);
        setPagination(res.pagination || null);
        setCategories(cats.data || []);
        setError("");
      } catch (e) {
        if (!active) return;

        setError(
          e instanceof Error
            ? e.message
            : "Failed to load listings"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchListings();

    return () => {
      active = false;
    };
  }, [params]);

  // Load wishlist only after a user is available.
  // No synchronous state updates are performed inside this effect.
  useEffect(() => {
    if (!user) return;

    let active = true;

    apiGet<ApiResponse<Listing[]>>("/users/me/wishlist")
      .then((r) => {
        if (!active) return;

        setWishlistIds(
          new Set((r.data || []).map((l) => l._id))
        );
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user]);

  const page = Math.max(1, Number(params.page) || 1);
  const totalPages = pagination?.totalPages || 1;

  const filterForm = (
    <form
      onSubmit={(e) => {
        e.preventDefault();

        const fd = new FormData(e.currentTarget);

        update({
          search: String(fd.get("search") || "").trim(),
          category: String(fd.get("category") || ""),
          condition: String(fd.get("condition") || ""),
          location: String(fd.get("location") || "").trim(),
          minPrice: String(fd.get("minPrice") || ""),
          maxPrice: String(fd.get("maxPrice") || ""),
          sort: String(fd.get("sort") || "newest"),
        });
      }}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div>
        <label htmlFor="f-search" className={labelCls}>
          Search
        </label>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            id="f-search"
            name="search"
            defaultValue={params.search}
            placeholder="Title or description…"
            className={`${inputCls} pl-9`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="f-cat" className={labelCls}>
          Category
        </label>

        <select
          id="f-cat"
          name="category"
          defaultValue={params.category}
          className={inputCls}
        >
          <option value="">All categories</option>

          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-cond" className={labelCls}>
          Condition
        </label>

        <select
          id="f-cond"
          name="condition"
          defaultValue={params.condition}
          className={inputCls}
        >
          {CONDITIONS.map((c) => (
            <option key={c || "any"} value={c}>
              {c ? c.replace("-", " ") : "Any condition"}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-loc" className={labelCls}>
          Location
        </label>

        <input
          id="f-loc"
          name="location"
          defaultValue={params.location}
          placeholder="e.g. Dhaka"
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="f-min" className={labelCls}>
            Min price (৳)
          </label>

          <input
            id="f-min"
            name="minPrice"
            type="number"
            min="0"
            defaultValue={params.minPrice}
            placeholder="0"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="f-max" className={labelCls}>
            Max price (৳)
          </label>

          <input
            id="f-max"
            name="maxPrice"
            type="number"
            min="0"
            defaultValue={params.maxPrice}
            placeholder="Any"
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label htmlFor="f-sort" className={labelCls}>
          Sort by
        </label>

        <select
          id="f-sort"
          name="sort"
          defaultValue={params.sort}
          className={inputCls}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className={`${btnPrimary} w-full`}>
        Apply Filters
      </button>

      <button
        type="button"
        onClick={() =>
          update({
            search: "",
            category: "",
            condition: "",
            location: "",
            minPrice: "",
            maxPrice: "",
            sort: "",
          })
        }
        className="w-full text-center text-sm font-medium text-slate-500 hover:text-teal-700"
      >
        Clear all filters
      </button>
    </form>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        Browse Listings
      </h1>

      <p className="mt-1 text-sm text-slate-500">
        {pagination
          ? `${pagination.total} approved listing${pagination.total === 1 ? "" : "s"} available`
          : "Approved, available listings from verified sellers."}
      </p>

      <button
        onClick={() => setFiltersOpen((v) => !v)}
        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" />
        {filtersOpen ? "Hide filters" : "Show filters"}
      </button>

      {filtersOpen && (
        <div className="mt-4 lg:hidden">
          {filterForm}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            {filterForm}
          </div>
        </aside>

        <div>
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-800">
              {error}
            </div>
          ) : data.length ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.map((l) => (
                  <ListingCard
                    key={l._id}
                    listing={l}
                    wishlisted={Boolean(
                      user && wishlistIds.has(l._id)
                    )}
                    onWishlistChange={(id, on) => {
                      setWishlistIds((prev) => {
                        const next = new Set(prev);

                        if (on) {
                          next.add(id);
                        } else {
                          next.delete(id);
                        }

                        return next;
                      });
                    }}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  className="mt-8 flex items-center justify-center gap-2"
                  aria-label="Pagination"
                >
                  <button
                    disabled={page <= 1}
                    onClick={() =>
                      update({ page: String(page - 1) })
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, i) => i + 1
                  ).map((n) => (
                    <button
                      key={n}
                      onClick={() =>
                        update({ page: String(n) })
                      }
                      aria-current={
                        n === page ? "page" : undefined
                      }
                      className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold ${
                        n === page
                          ? "bg-teal-700 text-white"
                          : "border border-slate-300 bg-white text-slate-700 hover:border-teal-600"
                      }`}
                    >
                      {n}
                    </button>
                  ))}

                  <button
                    disabled={page >= totalPages}
                    onClick={() =>
                      update({ page: String(page + 1) })
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          ) : (
            <EmptyState
              title="No listings match your filters"
              hint="Try widening the price range, removing the location, or searching a different keyword."
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-slate-500">
          Loading listings…
        </div>
      }
    >
      <BrowseInner />
    </Suspense>
  );
}
