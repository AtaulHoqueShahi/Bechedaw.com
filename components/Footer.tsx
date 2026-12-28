"use client";
import { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Tag } from "lucide-react";

const FacebookIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.3-3.4 3.5V11H8.5v3H11v7h2.5z" /></svg>);
const InstagramIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" /></svg>);
const LinkedinIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.4 2.6 4.4 6V21h-4v-5.5c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9z" /></svg>);
import { toast } from "sonner";

export default function Footer() {
  const [email, setEmail] = useState("");
  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) { toast.error("Enter a valid email address"); return; }
    toast.success("Subscribed! Welcome to the Bechedaw newsletter.");
    setEmail("");
  };
  return (
    <footer className="bg-[#0b1e2d] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-amber-300"><Tag className="h-5 w-5" /></span>
            <span className="text-lg font-extrabold text-white">bechedaw<span className="text-teal-400">.com</span></span>
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Bangladesh&apos;s community marketplace for pre-loved finds. Buy and sell electronics, furniture, vehicles and more — safely, locally, sustainably.
          </p>
          <div className="mt-4 flex gap-2">
            <Social href="https://facebook.com" label="Facebook"><FacebookIcon /></Social>
            <Social href="https://x.com" label="X">
              <svg width="16" height="16" viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-current" aria-hidden="true"><path d="M18.9 2.1h3.4l-7.4 8.5 8.7 11.3h-6.8l-5.3-6.9-6.1 6.9H2l7.9-9.1L1.5 2.1h7l4.8 6.3 5.6-6.3zm-1.2 17.8h1.9L7.4 4H5.4l12.3 15.9z" /></svg>
            </Social>
            <Social href="https://instagram.com" label="Instagram"><InstagramIcon /></Social>
            <Social href="https://linkedin.com" label="LinkedIn"><LinkedinIcon /></Social>
          </div>
        </div>

        <nav aria-label="Quick navigation">
          <h3 className="text-sm font-bold uppercase tracking-wide text-white">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><FLink href="/listings">Browse Listings</FLink></li>
            <li><FLink href="/categories">Categories</FLink></li>
            <li><FLink href="/become-seller">Become a Seller</FLink></li>
            <li><FLink href="/about">About Us</FLink></li>
            <li><FLink href="/contact">Contact</FLink></li>
            <li><FLink href="/terms">Terms &amp; Conditions</FLink></li>
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white">Contact</h3>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> House 12, Road 5, Mirpur, Dhaka 1216, Bangladesh</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" /> +880 1700-000000</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0" /> hello@bechedaw.com</li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-white">Newsletter</h3>
          <p className="mt-3 text-sm text-slate-400">Fresh listings and price drops, once a week. No spam.</p>
          <form onSubmit={subscribe} className="mt-3 flex overflow-hidden rounded-xl border border-slate-700 bg-slate-900 focus-within:border-teal-500">
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Your email" aria-label="Email for newsletter" className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-slate-500" />
            <button className="shrink-0 bg-amber-500 px-4 text-sm font-semibold text-slate-950 transition hover:bg-amber-400">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Bechedaw.com — Community Buy &amp; Sell Marketplace. All rights reserved.
      </div>
    </footer>
  );
}
function Social({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-300 transition hover:bg-teal-600 hover:text-white">{children}</a>;
}
function FLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="text-slate-400 transition hover:text-teal-300">{children}</Link>;
}
