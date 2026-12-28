
import Link from "next/link";
import {
  BadgeCheck,
  CreditCard,
  Leaf,
  ShieldCheck,
  Users,
} from "lucide-react";

import { btnPrimary } from "@/components/ui";

export const metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        About Bechedaw.com
      </h1>

      <p className="mt-4 leading-relaxed text-slate-600">
        Bechedaw — from the Bengali “বেচে দাও”, meaning
        “sell it” — is a community buy &amp; sell marketplace
        built for Bangladesh. We believe great products
        don&apos;t expire when their first owner is done with
        them. A phone, a chair, a bicycle: each one still has
        years of life, and someone nearby is looking for
        exactly that.
      </p>

      <p className="mt-3 leading-relaxed text-slate-600">
        Instead of anonymous classifieds, Bechedaw brings
        trust to second-hand trading: sellers are
        identity-verified and approved by admins, every
        listing is moderated before it goes public, payments
        are processed through SSLCOMMERZ with server-side
        transaction validation, and community reviews are
        only written by verified buyers after delivery.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card
          icon={<BadgeCheck className="h-6 w-6" />}
          title="Verified sellers"
          text="Every seller passes an admin review with NID verification before listing."
        />

        <Card
          icon={<ShieldCheck className="h-6 w-6" />}
          title="Moderated listings"
          text="No listing goes public until our team approves it."
        />

        <Card
          icon={<CreditCard className="h-6 w-6" />}
          title="Secure payments"
          text="SSLCOMMERZ-powered checkout with server-side transaction validation."
        />

        <Card
          icon={<Leaf className="h-6 w-6" />}
          title="Less waste"
          text="Keeping good products in circulation saves money and the planet."
        />
      </div>

      <div className="mt-10 rounded-3xl bg-[#0b1e2d] p-8 text-white sm:p-10">
        <h2 className="flex items-center gap-2 text-xl font-extrabold">
          <Users className="h-6 w-6 text-amber-400" />
          Built for communities
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
          Whether you&apos;re a student upgrading your phone,
          a family furnishing a first home on a budget, or a
          seller clearing space — Bechedaw keeps value inside
          your community. Join thousands of buyers and
          sellers trading smarter, together.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/listings" className={btnPrimary}>
            Start Browsing
          </Link>

          <Link
            href="/become-seller"
            className="inline-flex items-center rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
          >
            Become a Seller
          </Link>
        </div>
      </div>
    </div>
  );
}

function Card({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
        {icon}
      </span>

      <h3 className="mt-3 font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm leading-relaxed text-slate-500">
        {text}
      </p>
    </div>
  );
}
