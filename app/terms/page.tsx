export const metadata = { title: "Terms & Conditions" };
export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Terms &amp; Conditions</h1>
      <p className="mt-2 text-sm text-slate-400">Last updated: December 2026</p>
      <div className="prose mt-6 max-w-none space-y-5 text-[15px] leading-relaxed text-slate-600">
        <Sec t="1. The marketplace">Bechedaw.com is a community marketplace connecting buyers and sellers. We moderate listings and verify sellers, but the contract of sale is between buyer and seller. Bechedaw is not responsible for the condition of items beyond the listing information provided.</Sec>
        <Sec t="2. Accounts & sellers">You must provide accurate information. Sellers must be approved by an admin before listing. Accounts may be suspended or banned for fraud, misleading listings, or abuse. One person may not maintain multiple seller accounts to evade enforcement.</Sec>
        <Sec t="3. Listings">Listings must accurately describe the item, its condition and price. Prohibited items include anything illegal, counterfeit goods, and items you do not own or have the right to sell. We may remove listings or accounts at our discretion.</Sec>
        <Sec t="4. Payments & orders">Payments are processed by Stripe. An order is marked paid only after server-side verification with Stripe. Prices are charged in the currency shown at checkout (BDT by default). Pending orders that remain unpaid may be cancelled automatically.</Sec>
        <Sec t="5. Delivery & reviews">Sellers are responsible for shipping paid orders promptly. Buyers confirm delivery in their dashboard. Reviews may only be left by the buyer of a delivered order, one per order, and must be honest.</Sec>
        <Sec t="6. Refunds">If an order cannot be fulfilled, contact support. Eligible refunds are processed back to the original payment method. Digital verification: Bechedaw does not use webhooks; payment status is confirmed directly with Stripe on our servers.</Sec>
        <Sec t="7. Privacy">We store account, order and listing data needed to operate the marketplace. We never sell personal data. Payment details are handled by Stripe and never stored on our servers.</Sec>
        <Sec t="8. Changes">We may update these terms; continued use of Bechedaw after changes means you accept the updated terms.</Sec>
      </div>
    </div>
  );
}
function Sec({ t, children }: { t: string; children: React.ReactNode }) {
  return <section><h2 className="text-lg font-bold text-slate-900">{t}</h2><p className="mt-1">{children}</p></section>;
}
