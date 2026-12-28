import Link from "next/link";
import { btnPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold tracking-tight text-teal-700">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you&apos;re looking for has moved, been sold, or never existed.</p>
      <Link href="/" className={`${btnPrimary} mt-6`}>Back to Home</Link>
    </div>
  );
}
