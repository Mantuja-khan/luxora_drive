import { useState, useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { SiteNavbar, type CurrencyCode } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createFileRoute, Link } from "@/lib/router";

export const Route = createFileRoute("/price-disclaimer" as any)({
  head: () => ({
    meta: [
      { title: "Price Disclaimer & Pricing Policy | Luxora Drive Dubai" },
      {
        name: "description",
        content:
          "Read the Price Disclaimer & Pricing Policy for LUXORA DRIVE luxury car rental rates, availability updates, and final booking confirmation in Dubai, UAE.",
      },
    ],
  }),
  component: PriceDisclaimerPage,
});

const POLICY_SECTIONS = [
  {
    title: "1. Price Updates & Technical Delays",
    content: [
      "Due to technical issues, system delays, third-party updates or administrative processing, changes in vehicle rental prices may not immediately reflect on our website. Therefore, the prices displayed online may occasionally differ from the latest prices provided by the relevant vehicle rental partner.",
    ],
  },
  {
    title: "2. Final Price Confirmation",
    content: [
      "All prices displayed on the LUXORA DRIVE website are indicative and should not be considered a final or guaranteed booking price until confirmed in writing by our authorised representative.",
      "The final rental price will be communicated to the customer before the booking is confirmed or payment is made.",
    ],
  },
  {
    title: "3. Price Changes & Availability",
    content: [
      "Vehicle rental prices and availability may change depending on rental dates, duration, seasonal demand, special offers and the policies of the respective vehicle provider.",
      "LUXORA DRIVE reserves the right to correct any pricing errors, outdated information or technical discrepancies displayed on its website.",
    ],
  },
  {
    title: "4. Booking Confirmation",
    content: [
      "A booking will only be considered confirmed once the final price, rental terms and vehicle availability have been communicated to and accepted by the customer, and the required booking confirmation or payment process has been completed.",
      "If a displayed price differs from the latest confirmed rate, LUXORA DRIVE will inform the customer before proceeding. The customer may then choose whether to continue at the revised price or decline the booking.",
    ],
  },
  {
    title: "5. Limitation of Responsibility",
    content: [
      "LUXORA DRIVE shall not be held responsible for temporary pricing discrepancies arising solely from third-party price updates, technical delays or inadvertent website display errors, to the extent permitted by applicable law.",
      "Nothing in this policy excludes any liability that cannot legally be excluded under applicable laws.",
    ],
  },
  {
    title: "6. Customer Acknowledgement",
    content: [
      "By using our website, customers acknowledge that displayed prices and availability are subject to verification and that the final booking price must be confirmed by LUXORA DRIVE before the booking is finalised.",
      "For any clarification regarding pricing, customers are encouraged to contact our team directly.",
    ],
  },
];

export function PriceDisclaimerPage() {
  const [selectedCurrency, setSelectedCurrency] =
    useState<CurrencyCode>("AED");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Price Disclaimer & Pricing Policy | Luxora Drive Dubai";
  }, []);

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar
        selectedCurrency={selectedCurrency}
        onCurrencyChange={(c) => setSelectedCurrency(c)}
      />

      <main className="flex-1 w-full">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-14 space-y-8">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            <Link
              to="/"
              className="hover:text-[#FFE600] transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-[#FFE600] font-semibold">
              Price Disclaimer &amp; Pricing Policy
            </span>
          </nav>

          <div className="space-y-4">
            <h1 className="text-2xl sm:text-4xl font-bold text-white uppercase tracking-tight border-b border-neutral-800 pb-4">
              PRICE DISCLAIMER &amp; PRICING POLICY
            </h1>

            <div className="space-y-3 text-sm text-neutral-300 leading-relaxed">
              <p>
                At LUXORA DRIVE, we strive to ensure that all vehicle rental
                prices and related information displayed on our website are
                accurate and up to date.
              </p>
              <p>
                However, rental prices, availability, promotional offers and
                vehicle specifications are subject to change without prior
                notice, as they may be updated by independent vehicle owners,
                rental companies or service providers.
              </p>
            </div>
          </div>

          <div className="space-y-7 text-sm text-neutral-300 leading-relaxed break-words">
            {POLICY_SECTIONS.map((sec) => (
              <section key={sec.title} className="space-y-3">
                <h2 className="text-base sm:text-lg font-semibold text-white">
                  {sec.title}
                </h2>
                {sec.content.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </section>
            ))}
          </div>

          <div className="border-t border-neutral-800 pt-6">
            <p className="text-center text-sm font-semibold text-[#FFE600] tracking-wide">
              LUXORA DRIVE – Drive the Extraordinary.
            </p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export default PriceDisclaimerPage;
