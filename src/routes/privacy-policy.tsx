import { useState, useEffect } from "react";
import { ChevronRight } from "lucide-react";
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
    title: "1. Information We Collect",
    content: [
      "When you submit an enquiry, request availability, or communicate with LUXORA DRIVE via website forms, phone, email, or WhatsApp, we may collect your name, contact details, preferred rental dates, delivery location, and vehicle preferences.",
      "To complete confirmed vehicle handovers with verified fleet partners, identification and driving credentials (such as passport, Emirates ID, visa details, and driving licence) may be requested strictly for verification and legal compliance.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    content: [
      "Your details are used to respond promptly to booking enquiries, confirm vehicle availability, coordinate Dubai airport or hotel delivery, and provide 24/7 customer support throughout your rental journey.",
      "We do not sell or rent client personal data to unrelated third-party marketers.",
    ],
  },
  {
    title: "3. Sharing With Verified Rental Partners",
    content: [
      "Because LUXORA DRIVE coordinates luxury vehicles across selected partner fleets, relevant enquiry and driver verification details are shared solely with the assigned First-Party Provider responsible for fulfilling your confirmed booking.",
      "Information may also be disclosed where required by UAE traffic authorities, law enforcement, or regulatory compliance obligations.",
    ],
  },
  {
    title: "4. Data Protection & Retention",
    content: [
      "We apply reasonable administrative and technical safeguards to protect enquiry records and customer communications against unauthorised access, disclosure, or misuse.",
      "Personal details are retained only for as long as necessary to fulfil rental coordination, statutory record-keeping, and legitimate customer support requirements.",
    ],
  },
  {
    title: "5. Cookies & Website Analytics",
    content: [
      "Our website may use essential browser storage and functional cookies to remember preferences such as your selected currency (AED, USD, EUR) and deliver smooth page navigation.",
      "You can manage or clear cookies and browser storage at any time through your browser settings.",
    ],
  },
  {
    title: "6. Your Rights & Privacy Requests",
    content: [
      "You may request access to, correction of, or deletion of your enquiry contact information held by LUXORA DRIVE at any time, subject to applicable UAE legal obligations.",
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
    <div className="min-h-screen bg-black text-white overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      <main className="flex-1 w-full">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-14 space-y-8">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            <Link to="/" className="hover:text-[#FFE600] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-[#FFE600] font-semibold">Privacy Policy</span>
          </nav>

          <h1 className="text-2xl sm:text-4xl font-bold text-white uppercase tracking-tight border-b border-neutral-800 pb-4">
            Privacy Policy
          </h1>

          <div className="space-y-7 text-sm text-neutral-300 leading-relaxed break-words">
            {PRIVACY_SECTIONS.map((sec) => (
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

export default PrivacyPolicyPage;
