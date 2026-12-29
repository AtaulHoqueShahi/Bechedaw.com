
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Eye,
  Pencil,
  Search,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import RouteGuard from "@/components/RouteGuard";
import DashboardShell, {
  adminItems,
} from "@/components/DashboardShell";
import ImageUpload from "@/components/ImageUpload";

import { apiGet, apiPatch } from "@/lib/api";
import type {
  ApiResponse,
  Listing,
  Pagination,
} from "@/lib/types";

import {
  Badge,
  ConfirmButton,
  EmptyState,
  btnGhost,
  inputCls,
} from "@/components/ui";

import { bdt, conditionLabel } from "@/lib/format";
import { FALLBACK_IMG } from "@/components/ListingCard";

function AdminListingsInner() {
  const sp = useSearchParams();

  const [items, setItems] = useState<Listing[]>([]);
  const [page, setPage] = useState<Pagination | null>(null);

  const [pageNum, setPageNum] = useState(1);
  const [q, setQ] = useState(sp.get("search") || "");
  const [status, setStatus] = useState(sp.get("status") || "");
  const [sort, setSort] = useState(
    sp.get("sort") === "price-asc" ? "price-asc" : "newest"
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Admin edit modal state
  const [editing, setEditing] = useState<Listing | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editCondition, setEditCondition] =
    useState<Listing["condition"]>("used");
  const [editImages, setEditImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(pageNum),
        limit: "15",
      });

      if (q) params.set("search", q);
      if (status) params.set("status", status);
      if (sort !== "newest") params.set("sort", sort);

      const response = await apiGet<ApiResponse<Listing[]>>(
        `/listings/admin/all?${params.toString()}`
      );

      setItems(response.data || []);
      setPage(response.pagination || null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to load listings"
      );
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    load();
  }, [pageNum, status, sort]); // eslint-disable-line

  function openEdit(listing: Listing) {
    if (listing.status === "sold") {
      toast.error("Sold listings cannot be edited.");
      return;
    }

    setEditing(listing);
    setEditTitle(listing.title || "");
    setEditDescription(listing.description || "");
    setEditPrice(String(listing.price ?? ""));
    setEditLocation(listing.location || "");
    setEditCondition(listing.condition || "used");
    setEditImages(
      Array.isArray(listing.images) ? [...listing.images] : []
    );
  }

  function closeEdit() {
    if (saving) return;

    setEditing(null);
    setEditTitle("");
    setEditDescription("");
    setEditPrice("");
    setEditLocation("");
    setEditCondition("used");
    setEditImages([]);
  }

  async function saveEdit() {
    if (!editing || saving) return;

    const title = editTitle.trim();
    const description = editDescription.trim();
    const location = editLocation.trim();
    const price = Number(editPrice);

    if (!title) {
      toast.error("Product title is required.");
      return;
    }

    if (!description) {
      toast.error("Product description is required.");
      return;
    }

    if (!location) {
      toast.error("Product location is required.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Enter a valid product price.");
      return;
    }

    if (editImages.length === 0) {
      toast.error("Please upload at least one product image.");
      return;
    }

    setSaving(true);

    try {
      await apiPatch(`/listings/${editing._id}`, {
        title,
        description,
        price,
        location,
        condition: editCondition,
        images: editImages,
      });

      toast.success("Product updated successfully!");

      setEditing(null);
      setEditImages([]);

      await load();
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Failed to update product"
      );
    } finally {
      setSaving(false);
    }
  }

  async function moderate(id: string, action: string) {
    try {
      await apiPatch(`/listings/${id}/moderate`, { action });

      toast.success(`Listing ${action}ed`);
      await load();
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Moderation failed"
      );
    }
  }

  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell
        title="Manage Listings"
        subtitle="Edit products, update images, approve, reject, feature or remove listings."
        items={adminItems()}
      >
        {/* Edit product modal */}
        {editing && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-4">
            <div className="flex min-h-full items-center justify-center">
              <div className="my-6 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Edit Product
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Update product information and images.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeEdit}
                    disabled={saving}
                    aria-label="Close editor"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void saveEdit();
                  }}
                  className="max-h-[75vh] space-y-5 overflow-y-auto p-5"
                >
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Product Title
                    </label>

                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      maxLength={150}
                      required
                      className={inputCls}
                      placeholder="Product title"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Description
                    </label>

                    <textarea
                      value={editDescription}
                      onChange={(e) =>
                        setEditDescription(e.target.value)
                      }
                      required
                      rows={4}
                      className={`${inputCls} resize-y`}
                      placeholder="Product description"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Price (BDT)
                      </label>

                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        required
                        className={inputCls}
                        placeholder="Product price"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Location
                      </label>

                      <input
                        value={editLocation}
                        onChange={(e) =>
                          setEditLocation(e.target.value)
                        }
                        required
                        className={inputCls}
                        placeholder="Dhaka"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Product Condition
                    </label>

                    <select
                      value={editCondition}
                      onChange={(e) =>
                        setEditCondition(
                          e.target.value as Listing["condition"]
                        )
                      }
                      className={inputCls}
                    >
                      <option value="new">New</option>
                      <option value="like-new">Like New</option>
                      <option value="used">Used</option>
                      <option value="refurbished">Refurbished</option>
                    </select>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="mb-1 text-sm font-bold text-slate-800">
                      Product Images
                    </h3>

                    <p className="mb-4 text-xs text-slate-500">
                      Remove the old images and upload the correct
                      product photos. The first image is the cover.
                    </p>

                    <ImageUpload
                      value={editImages}
                      onChange={setEditImages}
                      multiple
                      max={6}
                      label="Manage product photos"
                    />
                  </div>

                  <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={closeEdit}
                      disabled={saving}
                      className={`${btnGhost} disabled:opacity-50`}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Search and filters */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPageNum(1);
            void load();
          }}
          className="mb-5 flex flex-wrap gap-2"
        >
          <div className="relative min-w-56 flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, description, location..."
              aria-label="Search listings"
              className={`${inputCls} pl-9`}
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPageNum(1);
            }}
            aria-label="Filter status"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price ↑</option>
            <option value="price-desc">Price ↓</option>
            <option value="popular">Most viewed</option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Search
          </button>
        </form>

        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No listings match"
            hint="Try another search or status filter."
          />
        ) : (
          <>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-[950px] w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      {[
                        "Listing",
                        "Seller",
                        "Price",
                        "Condition",
                        "Status",
                        "Views",
                        "Actions",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-4 py-3 font-semibold"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {items.map((listing) => (
                      <tr
                        key={listing._id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                listing.images?.[0] || FALLBACK_IMG
                              }
                              alt={listing.title}
                              className="h-11 w-14 rounded-lg object-cover"
                            />

                            <div>
                              <p className="max-w-52 truncate font-semibold text-slate-900">
                                {listing.title}
                              </p>

                              <p className="text-xs text-slate-400">
                                {listing.category?.name || "—"} ·{" "}
                                {listing.location}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          {listing.seller?.businessName ||
                            listing.seller?.name ||
                            "—"}
                        </td>

                        <td className="px-4 py-3 font-bold">
                          {bdt(listing.price)}
                        </td>

                        <td className="px-4 py-3 capitalize">
                          {conditionLabel[listing.condition] ||
                            listing.condition}
                        </td>

                        <td className="px-4 py-3">
                          <Badge value={listing.status} />

                          {listing.isFeatured && (
                            <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                              Featured
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          {listing.views ?? 0}
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1">
                            <a
                              href={`/listings/${listing._id}`}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                              aria-label="View listing"
                            >
                              <Eye className="h-4 w-4" />
                            </a>

                            <button
                              type="button"
                              onClick={() => openEdit(listing)}
                              disabled={listing.status === "sold"}
                              title={
                                listing.status === "sold"
                                  ? "Sold listings cannot be edited"
                                  : "Edit product and images"
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>

                            {listing.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    moderate(listing._id, "approve")
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  Approve
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    moderate(listing._id, "reject")
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Reject
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                moderate(
                                  listing._id,
                                  listing.isFeatured
                                    ? "unfeature"
                                    : "feature"
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                            >
                              <Star className="h-3.5 w-3.5" />
                              {listing.isFeatured
                                ? "Unfeature"
                                : "Feature"}
                            </button>

                            <ConfirmButton
                              onConfirm={() =>
                                moderate(listing._id, "remove")
                              }
                              confirmText="Remove this listing?"
                              className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </ConfirmButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {page && page.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3 text-sm">
                <button
                  disabled={pageNum <= 1}
                  onClick={() => setPageNum((p) => p - 1)}
                  className={`${btnGhost} disabled:opacity-40`}
                >
                  Previous
                </button>

                <span>
                  Page {pageNum} of {page.totalPages} ({page.total})
                </span>

                <button
                  disabled={pageNum >= page.totalPages}
                  onClick={() => setPageNum((p) => p + 1)}
                  className={`${btnGhost} disabled:opacity-40`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}

export default function AdminListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-slate-500">
          Loading...
        </div>
      }
    >
      <AdminListingsInner />
    </Suspense>
  );
}
