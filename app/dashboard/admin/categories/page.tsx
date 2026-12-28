"use client";
import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import { apiGet, apiPost, apiPatch, apiDelete } from "@/lib/api";
import type { ApiResponse, Category } from "@/lib/types";
import { Badge, ConfirmButton, EmptyState, btnPrimary, btnGhost, inputCls, labelCls } from "@/components/ui";

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", description: "", image: "", isActive: true });
  const [busy, setBusy] = useState(false);

  async function load() {
    try { const r = await apiGet<ApiResponse<Category[]>>("/categories?includeInactive=true"); setCats(r.data || []); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    setBusy(true);
    try {
      if (editing) { await apiPatch(`/categories/${editing._id}`, form); toast.success("Category updated"); }
      else { await apiPost("/categories", form); toast.success("Category created"); }
      setForm({ name: "", description: "", image: "", isActive: true });
      setEditing(null);
      load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
    finally { setBusy(false); }
  }

  async function remove(id: string) {
    try { await apiDelete(`/categories/${id}`); toast.success("Category deleted"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }
  async function toggle(c: Category) {
    try { await apiPatch(`/categories/${c._id}`, { isActive: !(c.isActive !== false) }); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Manage Categories" subtitle="Full CRUD. Categories in use cannot be deleted — deactivate them instead." items={adminItems()}>
        <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
          <form onSubmit={submit} className="h-fit space-y-4 rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 font-extrabold text-slate-900">{editing ? <><Pencil className="h-4 w-4" /> Edit Category</> : <><Plus className="h-4 w-4" /> New Category</>}</h2>
            <div><label htmlFor="cat-name" className={labelCls}>Name *</label><input id="cat-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className={inputCls} placeholder="e.g. Electronics" /></div>
            <div><label htmlFor="cat-desc" className={labelCls}>Description</label><textarea id="cat-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputCls} /></div>
            <div><label htmlFor="cat-img" className={labelCls}>Image URL</label><input id="cat-img" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls} placeholder="https://…" /></div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 rounded accent-teal-700" /> Active (visible to buyers)
            </label>
            <div className="flex gap-2">
              <button disabled={busy} className={`${btnPrimary} flex-1`}>{busy ? "Saving…" : editing ? "Save Changes" : "Create Category"}</button>
              {editing && <button type="button" onClick={() => { setEditing(null); setForm({ name: "", description: "", image: "", isActive: true }); }} className={btnGhost}>Cancel</button>}
            </div>
          </form>

          {loading ? <div className="h-64 animate-pulse rounded-3xl bg-slate-200" />
          : cats.length === 0 ? <EmptyState title="No categories yet" hint="Create your first category using the form." />
          : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-[560px] w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Category", "Listings", "Status", "Actions"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {cats.map((c) => (
                      <tr key={c._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3"><p className="font-semibold text-slate-900">{c.name}</p><p className="line-clamp-1 text-xs text-slate-400">{c.description}</p></td>
                        <td className="px-4 py-3">{c.listingCount ?? 0}</td>
                        <td className="px-4 py-3">{c.isActive === false ? <Badge value="rejected">Inactive</Badge> : <Badge value="approved">Active</Badge>}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            <button onClick={() => { setEditing(c); setForm({ name: c.name, description: c.description || "", image: c.image || "", isActive: c.isActive !== false }); }} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                            <button onClick={() => toggle(c)} className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100">{c.isActive === false ? "Activate" : "Deactivate"}</button>
                            <ConfirmButton onConfirm={() => remove(c._id)} confirmText="Delete this category? This fails if listings still use it." className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /> Delete</ConfirmButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </DashboardShell>
    </RouteGuard>
  );
}
