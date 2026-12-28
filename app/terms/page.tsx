
export const metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
        Terms &amp; Conditions
      </h1>

      <p className="mt-2 text-sm text-slate-400">
        Last updated: December 2026
      </p>

      <div className="prose mt-6 max-w-none space-y-5 text-[15px] leading-relaxed text-slate-600">
        <Sec t="1. The marketplace">
          Bechedaw.com is a community marketplace connecting
          buyers and sellers. We moderate listings and verify
          sellers, but the contract of sale is between buyer
          and seller. Bechedaw is not responsible for the
          condition of items beyond the listing information
          provided.
        </Sec>

        <Sec t="2. Accounts & sellers">
          You must provide accurate information. Sellers must
          be approved by an admin before listing. Accounts may
          be suspended or banned for fraud, misleading
          listings, or abuse. One person may not maintain
          multiple seller accounts to evade enforcement.
        </Sec>

        <Sec t="3. Listings">
          Listings must accurately describe the item, its
          condition and price. Prohibited items include
          anything illegal, counterfeit goods, and items you
          do not own or have the right to sell. We may remove
          listings or accounts at our discretion.
        </Sec>

        <Sec t="4. Payments & orders">
          Payments are processed through SSLCOMMERZ. An order
          is marked as paid only after our server validates
          the transaction with the payment gateway. The
          amount and currency are checked against the order
          records stored in our database. Prices are displayed
          in Bangladeshi Taka (BDT). An order is not considered
          paid merely because a customer returns to a payment
          success page. Pending or failed payments must be
          verified before another checkout attempt.
        </Sec>

        <Sec t="5. Delivery & reviews">
          Sellers are responsible for shipping paid orders
          promptly. Buyers confirm delivery in their dashboard.
          Reviews may only be left by the buyer of a delivered
          order, one per order, and must be honest.
        </Sec>

        <Sec t="6. Refunds">
          If an order cannot be fulfilled, contact Bechedaw
          support. Refund eligibility is reviewed according
          to the order circumstances and applicable policies.
          Where a refund is approved, it is handled through
          the applicable payment provider and original payment
          method where supported. Marking an order as refunded
          in Bechedaw does not itself mean that money has been
          transferred back to the customer.
        </Sec>

        <Sec t="7. Privacy">
          We store account, order and listing data needed to
          operate the marketplace. We never sell personal data.
          Payment processing is handled by SSLCOMMERZ. Bechedaw
          may retain transaction references, payment status
          and gateway verification records for order
          management, customer support and fraud prevention.
          Card and other sensitive payment credentials are
          handled by the payment provider rather than stored
          as raw payment credentials in our marketplace
          database.
        </Sec>

        <Sec t="8. Changes">
          We may update these terms; continued use of Bechedaw
          after changes means you accept the updated terms.
        </Sec>
      </div>
    </div>
  );
}

function Sec({
  t,
  children,
}: {
  t: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900">
        {t}
      </h2>

      <p className="mt-1">
        {children}
      </p>
    </section>
  );
}
