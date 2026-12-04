import { useState, useEffect } from "react";
import { ChevronRight, FileText, ShieldCheck, ArrowRight, MessageCircle } from "lucide-react";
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
    number: "01",
    title: "Platform Role & Booking Facilitation",
    content: [
      "LUXORA DRIVE operates as a luxury mobility platform and booking facilitator in Dubai, United Arab Emirates, connecting clients with verified First-Party Providers and curated fleet operators.",
      "All vehicle reservations, rental handovers, and driving agreements are subject to final availability confirmation, identity verification, and execution of the applicable rental agreement.",
    ],
  },
  {
    number: "02",
    title: "Driver Eligibility & Required Documentation",
    content: [
      "Renters and additional drivers must meet minimum age requirements (typically 21–25 years depending on vehicle category and insurance terms) and hold a valid, recognised driving licence.",
      "UAE residents are required to present a valid Emirates ID and UAE Driving Licence. Tourists and international visitors must provide a valid passport, visit visa/entry stamp, home country driving licence, and an International Driving Permit (IDP) where required by UAE law.",
    ],
  },
  {
    number: "03",
    title: "Rental Rates, Deposits & Payment Terms",
    content: [
      "Displayed daily, weekly, and monthly rates are indicative and subject to vehicle availability, seasonal demand, mileage limits, and provider confirmation. The final payable amount will be clearly confirmed prior to booking.",
      "Selected vehicles may qualify for no-deposit options subject to eligibility checks and provider approval. Where applicable, security deposits are held and released strictly according to the rental agreement terms.",
    ],
  },
  {
    number: "04",
    title: "Mileage, Salik (Tolls), Fuel & Traffic Fines",
    content: [
      "Each rental includes a specified daily, weekly, or monthly mileage allowance. Exceeding the agreed mileage limit incurs per-kilometre charges stated in the rental contract.",
      "Customers are solely responsible for all UAE traffic violations, RTA Salik road tolls, parking charges, and fuel consumption incurred during the active rental period.",
    ],
  },
  {
    number: "05",
    title: "Insurance Coverage & Vehicle Usage",
    content: [
      "Vehicles include basic comprehensive or third-party insurance coverage as detailed in the rental agreement, subject to standard excess/deductible amounts and valid police reporting in the event of an incident.",
      "Vehicles may only be driven on paved UAE public roads by authorised drivers listed on the contract. Off-road driving (unless explicitly approved for specific SUVs), racing, drifting, sub-leasing, or driving outside the UAE without prior written consent is strictly prohibited.",
    ],
  },
  {
    number: "06",
    title: "Delivery, Extensions, Cancellations & Amendments",
    content: [
      "Airport, hotel, and residence delivery or pick-up in Dubai is arranged subject to prior scheduling and provider confirmation. Any rental extensions must be requested and approved prior to the scheduled return time.",
      "Cancellation deadlines and refund eligibility depend on the confirmed booking arrangement and notice period. Full updated legal clauses provided by Luxora Drive management can be published directly in this section.",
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
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      <main className="flex-1">
        {/* Hero Header */}
        <section className="w-full bg-gradient-to-b from-[#12141e] via-[#0b0d14] to-[#07080b] border-b border-neutral-800 py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1400px] mx-auto space-y-5">
            <nav className="flex items-center gap-2 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FFE600] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-[#FFE600] font-bold">Terms &amp; Conditions</span>
            </nav>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FFE600]">
                  <FileText className="w-3.5 h-3.5" />
                  <span>LUXORA DRIVE LEGAL &amp; RENTAL POLICY</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-cinzel tracking-tight uppercase leading-tight">
                  TERMS &amp; <span className="text-[#FFE600]">CONDITIONS</span>
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl">
                  Standard rental guidelines and service terms for luxury cars, premium SUVs, and supercar bookings
                  facilitated through LUXORA DRIVE in Dubai, UAE.
                </p>
              </div>

              <div className="bg-[#11131b] border border-neutral-800 px-4 py-3 text-xs text-neutral-300 shrink-0">
                <div className="text-[10px] uppercase tracking-widest text-[#FFE600] font-bold">Document Status</div>
                <div className="font-semibold text-white mt-0.5">Standard Draft — Ready for Final Terms</div>
              </div>
            </div>
          </div>
        </section>

        {/* Sections Content */}
        <section className="w-full py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1400px] mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {TERMS_SECTIONS.map((sec) => (
                <article
                  key={sec.number}
                  className="bg-[#0e1017] border border-neutral-800 hover:border-[#FFE600]/50 p-6 sm:p-7 transition-colors space-y-3"
                >
                  <div className="flex items-center gap-3 border-b border-neutral-800 pb-3">
                    <span className="bg-[#FFE600] text-black text-xs font-black px-2.5 py-1 tracking-wider">
                      {sec.number}
                    </span>
                    <h2 className="text-base sm:text-lg font-black uppercase text-white font-cinzel tracking-wide">
                      {sec.title}
                    </h2>
                  </div>
                  <div className="space-y-2.5 text-xs sm:text-sm text-neutral-300 leading-relaxed select-text">
                    {sec.content.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            {/* Bottom Clarification & Actions */}
            <div className="bg-[#11131b] border border-neutral-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-start gap-3.5 max-w-2xl">
                <ShieldCheck className="w-6 h-6 text-[#FFE600] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-black uppercase text-white">Questions About Rental Terms?</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Our concierge desk can share exact vehicle-specific insurance, deposit, and mileage details prior to
                    confirming your reservation.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/privacy-policy"
                  className="bg-black hover:bg-neutral-900 border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider px-4 py-3 transition-colors"
                >
                  Privacy Policy
                </Link>
                <a
                  href="https://wa.me/9953255154"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#FFE600] hover:bg-yellow-400 text-black text-xs font-black uppercase tracking-wider px-5 py-3 transition-colors flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Contact Concierge</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default TermsAndConditionsPage;
