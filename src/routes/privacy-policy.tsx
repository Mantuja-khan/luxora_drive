import { useState, useEffect } from "react";
import { ChevronRight, Lock, ShieldCheck, ArrowRight, MessageCircle } from "lucide-react";
import { SiteNavbar, type CurrencyCode } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createFileRoute, Link } from "@/lib/router";

export const Route = createFileRoute("/privacy-policy" as any)({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Luxora Drive Luxury Car Rental Dubai" },
      {
        name: "description",
        content:
          "Understand how Luxora Drive collects, protects, and handles client enquiry and booking information in Dubai, UAE.",
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

const PRIVACY_SECTIONS = [
  {
    number: "01",
    title: "Information We Collect",
    content: [
      "When you submit an enquiry, request availability, or communicate with LUXORA DRIVE via website forms, phone, email, or WhatsApp, we may collect your name, contact details, preferred rental dates, delivery location, and vehicle preferences.",
      "To complete confirmed vehicle handovers with verified fleet partners, identification and driving credentials (such as passport, Emirates ID, visa details, and driving licence) may be requested strictly for verification and legal compliance.",
    ],
  },
  {
    number: "02",
    title: "How We Use Your Information",
    content: [
      "Your details are used to respond promptly to booking enquiries, confirm vehicle availability, coordinate Dubai airport or hotel delivery, and provide 24/7 customer support throughout your rental journey.",
      "We do not sell or rent client personal data to unrelated third-party marketers.",
    ],
  },
  {
    number: "03",
    title: "Sharing With Verified Rental Partners",
    content: [
      "Because LUXORA DRIVE coordinates luxury vehicles across selected partner fleets, relevant enquiry and driver verification details are shared solely with the assigned First-Party Provider responsible for fulfilling your confirmed booking.",
      "Information may also be disclosed where required by UAE traffic authorities, law enforcement, or regulatory compliance obligations.",
    ],
  },
  {
    number: "04",
    title: "Data Protection & Retention",
    content: [
      "We apply reasonable administrative and technical safeguards to protect enquiry records and customer communications against unauthorised access, disclosure, or misuse.",
      "Personal details are retained only for as long as necessary to fulfil rental coordination, statutory record-keeping, and legitimate customer support requirements.",
    ],
  },
  {
    number: "05",
    title: "Cookies & Website Analytics",
    content: [
      "Our website may use essential browser storage and functional cookies to remember preferences such as your selected currency (AED, USD, EUR) and deliver smooth page navigation.",
      "You can manage or clear cookies and browser storage at any time through your browser settings.",
    ],
  },
  {
    number: "06",
    title: "Your Rights & Privacy Requests",
    content: [
      "You may request access to, correction of, or deletion of your enquiry contact information held by LUXORA DRIVE at any time, subject to applicable UAE legal obligations.",
      "Additional privacy terms and official compliance clauses will be updated here once finalised by Luxora Drive management.",
    ],
  },
];

export function PrivacyPolicyPage() {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>("AED");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Privacy Policy | Luxora Drive Dubai";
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
              <span className="text-[#FFE600] font-bold">Privacy Policy</span>
            </nav>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FFE600]">
                  <Lock className="w-3.5 h-3.5" />
                  <span>DATA PRIVACY &amp; CLIENT CONFIDENTIALITY</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-cinzel tracking-tight uppercase leading-tight">
                  PRIVACY <span className="text-[#FFE600]">POLICY</span>
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl">
                  LUXORA DRIVE respects your privacy and handles client enquiries, concierge communications, and
                  reservation details with strict discretion.
                </p>
              </div>

              <div className="bg-[#11131b] border border-neutral-800 px-4 py-3 text-xs text-neutral-300 shrink-0">
                <div className="text-[10px] uppercase tracking-widest text-[#FFE600] font-bold">Document Status</div>
                <div className="font-semibold text-white mt-0.5">Standard Draft — Ready for Final Policy</div>
              </div>
            </div>
          </div>
        </section>

        {/* Sections Content */}
        <section className="w-full py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1400px] mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PRIVACY_SECTIONS.map((sec) => (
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
                  <h3 className="text-sm font-black uppercase text-white">Privacy &amp; Data Enquiries</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Need to update or remove enquiry details? Reach out to our Dubai concierge team at any time.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/terms-and-conditions"
                  className="bg-black hover:bg-neutral-900 border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider px-4 py-3 transition-colors"
                >
                  Terms &amp; Conditions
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

export default PrivacyPolicyPage;
