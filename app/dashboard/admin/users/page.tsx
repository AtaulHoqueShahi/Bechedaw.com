"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Ban, Search, ShieldCheck, Store } from "lucide-react";
import { toast } from "sonner";
import RouteGuard from "@/components/RouteGuard";
import DashboardShell, { adminItems } from "@/components/DashboardShell";
import { apiGet, apiPatch } from "@/lib/api";
import type { ApiResponse, User, Pagination } from "@/lib/types";
import { Badge, EmptyState, btnGhost, inputCls } from "@/components/ui";
import { fmtDate, initials } from "@/lib/format";

function UsersInner() {
  const sp = useSearchParams();
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState<Pagination | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [q, setQ] = useState(sp.get("search") || "");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(pageNum), limit: "15" });
      if (q) params.set("search", q);
      if (role) params.set("role", role);
      const r = await apiGet<ApiResponse<User[]>>(`/users?${params.toString()}`);
      setUsers(r.data || []); setPage(r.pagination || null);
    } catch (e) { setError(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [pageNum, role]); // eslint-disable-line

  async function patch(id: string, body: Record<string, unknown>, msg: string) {
    try { await apiPatch(`/users/${id}`, body); toast.success(msg); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <RouteGuard roles={["admin"]}>
      <DashboardShell title="Manage Users" subtitle="Search, ban/unban, and promote users." items={adminItems()}>
        <form onSubmit={(e) => { e.preventDefault(); setPageNum(1); load(); }} className="mb-5 flex flex-wrap items-center gap-2">
          <div className="relative min-w-64 flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email…" aria-label="Search users" className={`${inputCls} pl-9`} />
          </div>
          <select value={role} onChange={(e) => { setRole(e.target.value); setPageNum(1); }} aria-label="Filter by role" className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
            <option value="">All roles</option><option value="user">Buyers</option><option value="seller">Sellers</option><option value="admin">Admins</option>
          </select>
          <button type="submit" className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">Search</button>
        </form>
        {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200" />)}</div>
        : users.length === 0 ? <EmptyState title="No users found" hint="Try a different search or role filter." />
        : (
          <>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-[760px] w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["User", "Role", "Seller status", "Joined", "Actions"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3"><div className="flex items-center gap-3">
                          {u.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={u.image} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">{initials(u.name)}</span>}
                          <div><p className="font-semibold text-slate-900">{u.name} {u.isBanned && <span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">BANNED</span>}</p><p className="text-xs text-slate-400">{u.email}{u.businessName ? ` · ${u.businessName}` : ""}</p></div>
                        </div></td>
                        <td className="px-4 py-3 capitalize">{u.role}</td>
                        <td className="px-4 py-3">{u.role === "seller" ? <Badge value={u.sellerStatus || "pending"} /> : "—"}</td>
                        <td className="px-4 py-3 text-slate-500">{fmtDate(u.createdAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {u.role === "user" && <button onClick={() => patch(u._id, { role: "seller", sellerStatus: "approved" }, "Promoted to approved seller")} className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"><Store className="h-3.5 w-3.5" /> Make seller</button>}
                            {u.isBanned
                              ? <button onClick={() => patch(u._id, { isBanned: false }, "User unbanned")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"><ShieldCheck className="h-3.5 w-3.5" /> Unban</button>
                              : <button onClick={() => patch(u._id, { isBanned: true }, "User banned")} className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"><Ban className="h-3.5 w-3.5" /> Ban</button>}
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
                <button disabled={pageNum <= 1} onClick={() => setPageNum((p) => p - 1)} className={`${btnGhost} disabled:opacity-40`}>Previous</button>
                <span>Page {pageNum} of {page.totalPages} ({page.total})</span>
                <button disabled={pageNum >= page.totalPages} onClick={() => setPageNum((p) => p + 1)} className={`${btnGhost} disabled:opacity-40`}>Next</button>
              </div>
            )}
          </>
        )}
      </DashboardShell>
    </RouteGuard>
  );
}
export default function AdminUsersPage() {
  return <Suspense fallback={<div className="py-20 text-center text-slate-500">Loading…</div>}><UsersInner /></Suspense>;
}
