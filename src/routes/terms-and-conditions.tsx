import { useState, useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { SiteNavbar, type CurrencyCode } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createFileRoute, Link } from "@/lib/router";

export const Route = createFileRoute("/terms-and-conditions" as any)({
  head: () => ({
    meta: [
      { title: "Terms & Conditions | Luxora Drive Luxury Car Rental Dubai" },
      {
        name: "description",
        content:
          "Read the Terms and Conditions governing luxury car and supercar rental enquiries and bookings with Luxora Drive in Dubai, UAE.",
      },
    ],
  }),
  component: TermsAndConditionsPage,
});

const TERMS_SECTIONS = [
  {
    title: "1. Platform Role & Booking Facilitation",
    content: [
      "LUXORA DRIVE operates as a luxury mobility platform and booking facilitator in Dubai, United Arab Emirates, connecting clients with verified First-Party Providers and curated fleet operators.",
      "All vehicle reservations, rental handovers, and driving agreements are subject to final availability confirmation, identity verification, and execution of the applicable rental agreement.",
    ],
  },
  {
    title: "2. Driver Eligibility & Required Documentation",
    content: [
      "Renters and additional drivers must meet minimum age requirements (typically 21–25 years depending on vehicle category and insurance terms) and hold a valid, recognised driving licence.",
      "UAE residents are required to present a valid Emirates ID and UAE Driving Licence. Tourists and international visitors must provide a valid passport, visit visa/entry stamp, home country driving licence, and an International Driving Permit (IDP) where required by UAE law.",
    ],
  },
  {
    title: "3. Rental Rates, Deposits & Payment Terms",
    content: [
      "Displayed daily, weekly, and monthly rates are indicative and subject to vehicle availability, seasonal demand, mileage limits, and provider confirmation. The final payable amount will be clearly confirmed prior to booking.",
      "Selected vehicles may qualify for no-deposit options subject to eligibility checks and provider approval. Where applicable, security deposits are held and released strictly according to the rental agreement terms.",
    ],
  },
  {
    title: "4. Mileage, Salik (Tolls), Fuel & Traffic Fines",
    content: [
      "Each rental includes a specified daily, weekly, or monthly mileage allowance. Exceeding the agreed mileage limit incurs per-kilometre charges stated in the rental contract.",
      "Customers are solely responsible for all UAE traffic violations, RTA Salik road tolls, parking charges, and fuel consumption incurred during the active rental period.",
    ],
  },
  {
    title: "5. Insurance Coverage & Vehicle Usage",
    content: [
      "Vehicles include basic comprehensive or third-party insurance coverage as detailed in the rental agreement, subject to standard excess/deductible amounts and valid police reporting in the event of an incident.",
      "Vehicles may only be driven on paved UAE public roads by authorised drivers listed on the contract. Off-road driving (unless explicitly approved for specific SUVs), racing, drifting, sub-leasing, or driving outside the UAE without prior written consent is strictly prohibited.",
    ],
  },
  {
    title: "6. Delivery, Extensions, Cancellations & Amendments",
    content: [
      "Airport, hotel, and residence delivery or pick-up in Dubai is arranged subject to prior scheduling and provider confirmation. Any rental extensions must be requested and approved prior to the scheduled return time.",
      "Cancellation deadlines and refund eligibility depend on the confirmed booking arrangement and notice period.",
    ],
  },
];

export function TermsAndConditionsPage() {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>("AED");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Terms & Conditions | Luxora Drive Dubai";
  }, []);

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      <main className="flex-1 w-full">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-14 space-y-8">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            <Link to="/" className="hover:text-[#FFE600] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-[#FFE600] font-semibold">Terms &amp; Conditions</span>
          </nav>

          <h1 className="text-2xl sm:text-4xl font-bold text-white uppercase tracking-tight border-b border-neutral-800 pb-4">
            Terms &amp; Conditions
          </h1>

          <div className="space-y-7 text-sm text-neutral-300 leading-relaxed break-words">
            {TERMS_SECTIONS.map((sec) => (
              <section key={sec.title} className="space-y-2">
                <h2 className="text-base sm:text-lg font-semibold text-white">{sec.title}</h2>
                {sec.content.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export default TermsAndConditionsPage;
