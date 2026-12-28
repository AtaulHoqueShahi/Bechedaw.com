import BecomeSeller from "@/components/BecomeSeller";
import { Crumb } from "@/components/ui";

export const metadata = { title: "Become a Seller" };
export default function BecomeSellerPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Crumb items={[{ label: "Home", href: "/" }, { label: "Become a Seller" }]} />
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Become a Seller</h1>
      <p className="mt-1 max-w-2xl text-slate-500">
        Reach buyers in every district. Apply with your business details and NID — once an admin approves you, you can publish listings and start selling.
      </p>
      <div className="mt-8"><BecomeSeller /></div>
    </div>
  );
}
