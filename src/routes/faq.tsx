import { useState, useEffect } from "react";
import { ChevronRight, ChevronDown, HelpCircle, MessageCircle, ArrowRight } from "lucide-react";
import { SiteNavbar, type CurrencyCode } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createFileRoute, Link } from "@/lib/router";
import { faqList } from "@/data/faq";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export const Route = createFileRoute("/faq" as any)({
  head: () => ({
    meta: [
      { title: "FAQ | Luxora Drive Luxury Car Rental Dubai" },
      {
        name: "description",
        content:
          "Frequently asked questions about renting luxury cars, SUVs, and supercars with Luxora Drive in Dubai, UAE.",
      },
    ],
  }),
  component: FaqPage,
});

export function FaqPage() {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>("AED");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "FAQ | Luxora Drive Dubai";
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
              <span className="text-[#FFE600] font-bold">FAQ</span>
            </nav>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FFE600]">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>FREQUENTLY ASKED QUESTIONS</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-cinzel tracking-tight uppercase leading-tight">
                  LUXORA DRIVE <span className="text-[#FFE600]">FAQ&apos;S</span>
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl">
                  Answers to common questions about booking supercars, required documents, deposits, airport delivery,
                  insurance, and rental policies in Dubai.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={buildWhatsAppUrl("Hi Luxora Drive, I have a question from your FAQ page about renting a luxury car in Dubai.")}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#FFE600] hover:bg-white text-black hover:text-black font-black text-xs uppercase tracking-wider px-5 py-3 transition-colors flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Ask Concierge</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Accordion List */}
        <section className="w-full py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1400px] mx-auto space-y-4">
            {faqList.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className={`border transition-colors ${
                    isOpen
                      ? "bg-[#11131b] border-[#FFE600]/60"
                      : "bg-[#0c0e15] border-neutral-800 hover:border-neutral-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="w-7 h-7 shrink-0 bg-[#FFE600] text-black font-black text-xs flex items-center justify-center">
                        ?
                      </span>
                      <span className="text-sm sm:text-base font-bold text-white leading-snug">
                        {item.q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#FFE600] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-6 pb-4 sm:pb-5 pt-2 sm:pl-[68px] text-xs sm:text-sm text-neutral-300 leading-relaxed border-t border-neutral-800/70 select-text break-words">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Bottom CTA */}
            <div className="mt-10 bg-[#11131b] border border-neutral-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-black uppercase text-white font-cinzel">
                  Still Have Questions?
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400">
                  Contact our Dubai team directly on WhatsApp or review our legal guidelines anytime.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/terms-and-conditions"
                  className="bg-black hover:bg-neutral-900 border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider px-4 py-3 transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
                <Link
                  to="/privacy-policy"
                  className="bg-black hover:bg-neutral-900 border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider px-4 py-3 transition-colors"
                >
                  Privacy Policy
                </Link>
                <Link
                  to="/contact"
                  className="bg-[#FFE600] hover:bg-yellow-400 text-black text-xs font-black uppercase tracking-wider px-5 py-3 transition-colors flex items-center gap-2"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default FaqPage;
