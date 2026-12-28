"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiGet, apiPost, apiPatch } from "@/lib/api";
import type { ApiResponse, Category, Listing } from "@/lib/types";
import { btnPrimary, btnGhost, inputCls, labelCls } from "./ui";

const CONDITIONS = [
  { v: "new", label: "New" },
  { v: "like-new", label: "Like New" },
  { v: "used", label: "Used" },
  { v: "refurbished", label: "Refurbished" },
];

export default function ListingForm({ listing }: { listing?: Listing }) {
  const router = useRouter();
  const editing = !!listing;
  const [cats, setCats] = useState<Category[]>([]);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    title: listing?.title || "",
    description: listing?.description || "",
    categoryId: listing?.categoryId || "",
    condition: listing?.condition || "used",
    price: listing ? String(listing.price) : "",
    location: listing?.location || "",
    imagesText: (listing?.images || []).join("\n"),
  });

  useEffect(() => {
    apiGet<ApiResponse<Category[]>>("/categories").then((r) => setCats(r.data || [])).catch(() => toast.error("Couldn't load categories"));
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.description.trim()) errs.description = "Description is required";
    if (!form.categoryId) errs.categoryId = "Pick a category";
    const p = Number(form.price);
    if (!Number.isFinite(p) || p <= 0) errs.price = "Enter a valid price";
    if (!form.location.trim()) errs.location = "Location is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) { toast.error("Please fix the highlighted fields"); return; }
    setBusy(true);
    const payload = {
      title: form.title.trim(), description: form.description.trim(),
      categoryId: form.categoryId, condition: form.condition,
      price: Number(form.price), location: form.location.trim(),
      images: form.imagesText.split("\n").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing) { await apiPatch(`/listings/${listing._id}`, payload); toast.success("Listing updated"); }
      else { await apiPost("/listings", payload); toast.success("Listing submitted for admin approval"); }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save listing");
    } finally { setBusy(false); }
  }

  const errMsg = (k: string) => (errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6" noValidate>
      <div><label htmlFor="lf-title" className={labelCls}>Title *</label><input id="lf-title" value={form.title} onChange={set("title")} className={inputCls} placeholder="e.g. iPhone 12 (128GB) — battery 89%" />{errMsg("title")}</div>
      <div><label htmlFor="lf-desc" className={labelCls}>Description *</label><textarea id="lf-desc" value={form.description} onChange={set("description")} rows={5} className={inputCls} placeholder="Condition, accessories included, reason for selling, defects…" />{errMsg("description")}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lf-cat" className={labelCls}>Category *</label>
          <select id="lf-cat" value={form.categoryId} onChange={set("categoryId")} className={inputCls}>
            <option value="">Select category</option>
            {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          {errMsg("categoryId")}
        </div>
        <div>
          <label htmlFor="lf-cond" className={labelCls}>Condition *</label>
          <select id="lf-cond" value={form.condition} onChange={set("condition")} className={inputCls}>
            {CONDITIONS.map((c) => <option key={c.v} value={c.v}>{c.label}</option>)}
          </select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="lf-price" className={labelCls}>Price (BDT) *</label><input id="lf-price" type="number" min="1" value={form.price} onChange={set("price")} className={inputCls} placeholder="e.g. 28500" />{errMsg("price")}</div>
        <div><label htmlFor="lf-loc" className={labelCls}>Location *</label><input id="lf-loc" value={form.location} onChange={set("location")} className={inputCls} placeholder="e.g. Dhaka" />{errMsg("location")}</div>
      </div>
      <div>
        <label htmlFor="lf-imgs" className={labelCls}>Image URLs <span className="font-normal text-slate-400">(one per line)</span></label>
        <textarea id="lf-imgs" value={form.imagesText} onChange={set("imagesText")} rows={3} className={inputCls} placeholder={"https://…\nhttps://…"} />
        <p className="mt-1 text-xs text-slate-400">Paste image links (e.g. from ImgBB). The first image is used as the cover.</p>
      </div>
      {!editing && <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">New listings start as <strong>pending</strong> and become public only after admin approval.</p>}
      <div className="flex gap-2 pt-1">
        <button disabled={busy} className={`${btnPrimary} px-6 py-3`}>{busy ? "Saving…" : editing ? "Save Changes" : "Submit Listing"}</button>
        <button type="button" onClick={() => router.push("/dashboard/seller/listings")} className={btnGhost}>Cancel</button>
      </div>
    </form>
  );
}
