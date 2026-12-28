"use client";
import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { btnPrimary, inputCls, labelCls } from "@/components/ui";

export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 600));
    setBusy(false);
    (e.target as HTMLFormElement).reset();
    toast.success("Message sent! We'll reply within 1–2 working days.");
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Contact Us</h1>
      <p className="mt-1 text-slate-500">Questions about an order, a listing, or selling? We&apos;re here to help.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <Info icon={<MapPin className="h-5 w-5" />} title="Our office" lines={["House 12, Road 5, Mirpur", "Dhaka 1216, Bangladesh"]} />
          <Info icon={<Phone className="h-5 w-5" />} title="Phone" lines={["+880 1700-000000", "Sat–Thu, 10am–6pm"]} />
          <Info icon={<Mail className="h-5 w-5" />} title="Email" lines={["hello@bechedaw.com", "support@bechedaw.com"]} />
          <div className="rounded-3xl bg-[#0b1e2d] p-6 text-white">
            <h2 className="font-extrabold">Order support</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">For help with a specific order, include your order ID from My Orders so we can find it faster.</p>
          </div>
        </aside>
        <form onSubmit={submit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="c-name" className={labelCls}>Your name</label><input id="c-name" name="name" required className={inputCls} /></div>
            <div><label htmlFor="c-email" className={labelCls}>Email</label><input id="c-email" name="email" type="email" required className={inputCls} /></div>
          </div>
          <div><label htmlFor="c-subject" className={labelCls}>Subject</label><input id="c-subject" name="subject" required className={inputCls} placeholder="e.g. Help with order #…" /></div>
          <div><label htmlFor="c-msg" className={labelCls}>Message</label><textarea id="c-msg" name="message" required rows={6} className={inputCls} /></div>
          <button disabled={busy} className={`${btnPrimary} px-6 py-3`}><Send className="h-4 w-4" /> {busy ? "Sending…" : "Send Message"}</button>
        </form>
      </div>
    </div>
  );
}
function Info({ icon, title, lines }: { icon: React.ReactNode; title: string; lines: string[] }) {
  return (
    <div className="flex gap-4 rounded-3xl border border-slate-200 bg-white p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">{icon}</span>
      <div><h2 className="font-bold text-slate-900">{title}</h2>{lines.map((l) => <p key={l} className="text-sm text-slate-500">{l}</p>)}</div>
    </div>
  );
}
