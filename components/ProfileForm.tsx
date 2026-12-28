"use client";
import { useState } from "react";
import { toast } from "sonner";
import { apiPatch } from "@/lib/api";
import { useAuth } from "./AuthProvider";
import { btnPrimary, inputCls, labelCls } from "./ui";
import ImageUpload from "./ImageUpload";
import type { User } from "@/lib/types";

export default function ProfileForm({ sellerMode = false }: { sellerMode?: boolean }) {
  const { user, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "", phone: user?.phone || "", address: user?.address || "",
    image: user?.image || "", businessName: user?.businessName || "", businessDescription: user?.businessDescription || "",
  });

  if (!user) return null;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload: Partial<User> = { name: form.name, phone: form.phone, address: form.address, image: form.image };
      if (sellerMode) { payload.businessName = form.businessName; payload.businessDescription = form.businessDescription; }
      await apiPatch("/users/me", payload);
      await refresh();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile");
    } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="pf-name" className={labelCls}>Full name</label><input id="pf-name" value={form.name} onChange={set("name")} required className={inputCls} /></div>
        <div><label htmlFor="pf-phone" className={labelCls}>Phone</label><input id="pf-phone" value={form.phone} onChange={set("phone")} className={inputCls} placeholder="+880 1…" /></div>
      </div>
      <div><label htmlFor="pf-email" className={labelCls}>Email</label><input id="pf-email" value={user.email} disabled className={`${inputCls} bg-slate-50 text-slate-500`} /></div>
      <div><label htmlFor="pf-addr" className={labelCls}>Address</label><input id="pf-addr" value={form.address} onChange={set("address")} className={inputCls} placeholder="House, road, area, city" /></div>
      <div>
        <ImageUpload label="Profile image" value={form.image ? [form.image] : []} onChange={(urls) => setForm((f) => ({ ...f, image: urls[0] || "" }))} />
        <div className="mt-3"><label htmlFor="pf-img" className={labelCls}>or paste image URL</label><input id="pf-img" value={form.image} onChange={set("image")} className={inputCls} placeholder="https://…" /></div>
      </div>
      {sellerMode && (
        <>
          <div><label htmlFor="pf-biz" className={labelCls}>Business name</label><input id="pf-biz" value={form.businessName} onChange={set("businessName")} className={inputCls} /></div>
          <div><label htmlFor="pf-bizd" className={labelCls}>Business description</label><textarea id="pf-bizd" value={form.businessDescription} onChange={set("businessDescription")} rows={3} className={inputCls} /></div>
        </>
      )}
      <div className="flex items-center gap-3 pt-1">
        <button disabled={busy} className={btnPrimary}>{busy ? "Saving…" : "Save Changes"}</button>
        <span className="text-xs capitalize text-slate-400">{user.role}{user.role === "seller" ? ` · ${user.sellerStatus}` : ""}</span>
      </div>
    </form>
  );
}
