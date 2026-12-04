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
          "Learn how LUXORA DRIVE collects, uses, protects, and shares personal information when arranging luxury vehicle rental services in Dubai, UAE.",
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

const PRIVACY_SECTIONS = [
  {
    title: "1. Introduction",
    content: [
      "Welcome to LUXORA DRIVE. We value your privacy and are committed to protecting the personal information you share with us.",
      "This Privacy Policy explains how LUXORA DRIVE (“we”, “our”, “us”) collects, uses, stores, processes, and shares your personal information when you visit our website, contact us, request vehicle rental services, or make an enquiry through our platforms.",
      "By using our website or submitting your information to us, you acknowledge that you have read and understood this Privacy Policy.",
    ],
  },
  {
    title: "2. Our Role as a Third-Party Service Facilitator",
    content: [
      "LUXORA DRIVE operates as an independent third-party booking facilitator and intermediary. We assist customers in finding, selecting, and arranging access to luxury, sports, and premium vehicles offered by independent third-party vehicle owners, rental companies, fleet operators, or service providers (“First-Party Providers”).",
      "LUXORA DRIVE is not necessarily the vehicle owner, rental operator, fleet owner, or the direct provider of the vehicle. The actual vehicle rental and supply are provided by the relevant First-Party Provider.",
      "When a customer proceeds with a booking, the rental agreement, vehicle handover, and rental-related obligations may be directly between the customer and the relevant First-Party Provider.",
      "Customers are responsible for reviewing the First-Party Provider’s rental agreement, terms, insurance conditions, eligibility requirements, security deposit rules, and other applicable conditions before confirming a booking.",
    ],
  },
  {
    title: "3. Personal Information We Collect",
    content: [
      "Depending on your interaction with us, we may collect the following information:",
    ],
    bullets: [
      "Full name and contact details",
      "Email address and telephone number",
      "WhatsApp contact details and communications",
      "Nationality and country of residence, where required",
      "Driving licence and identification details, where required for a booking",
      "Rental preferences, selected vehicle, rental dates, and delivery location",
      "Booking enquiries and communication history",
      "Payment or transaction confirmation details, where applicable",
      "Website usage information, cookies, device details, and IP address",
    ],
    after: [
      "We only seek information that is reasonably necessary for the purposes described in this Policy.",
    ],
  },
  {
    title: "4. How We Use Your Information",
    content: [
      "We may use your information to:",
    ],
    bullets: [
      "Respond to enquiries and provide vehicle options.",
      "Arrange introductions and booking coordination with First-Party Providers.",
      "Share relevant booking details with the provider responsible for fulfilling your request.",
      "Communicate rental availability, prices, offers, and booking updates.",
      "Provide customer support and handle enquiries or complaints.",
      "Improve our website, services, and customer experience.",
      "Prevent fraudulent, unauthorised, or suspicious activity.",
      "Comply with applicable legal and regulatory obligations.",
      "Send promotional communications where permitted by law and subject to your preferences.",
    ],
  },
  {
    title: "5. Sharing of Information with Third Parties",
    content: [
      "To facilitate your enquiry or booking, LUXORA DRIVE may share relevant personal and booking information with the appropriate First-Party Provider, including vehicle rental companies, vehicle owners, fleet operators, payment service providers, and other service partners involved in fulfilling your request.",
      "Once your information is shared with a First-Party Provider, that provider may process it under its own privacy policy, rental agreement, and applicable terms.",
      "LUXORA DRIVE does not control the independent privacy practices, data security systems, or internal operations of third-party providers. Customers are encouraged to review the relevant provider’s privacy policy and terms before proceeding.",
      "We do not sell personal information to third parties as a business practice.",
    ],
  },
  {
    title: "6. Third-Party Vehicle Rental Disclaimer and Responsibility",
    content: [
      "LUXORA DRIVE acts as an independent intermediary that helps customers connect with First-Party Providers offering vehicles for rental.",
      "The actual vehicle, vehicle condition, availability, handover, collection, rental operation, and related services are provided by the relevant First-Party Provider.",
      "To the extent permitted by applicable law, LUXORA DRIVE shall not be responsible for acts, omissions, failures, negligence, or independent conduct of a First-Party Provider, including:",
    ],
    bullets: [
      "Vehicle breakdown, mechanical failure, or vehicle condition.",
      "Accidents, injuries, loss, or damage involving the rented vehicle.",
      "Vehicle delivery, collection, or handover delays.",
      "Insurance coverage, exclusions, claims, or disputes.",
      "Traffic fines, penalties, tolls, or violations.",
      "Security deposits, refunds, or payment disputes handled by the provider.",
      "Booking cancellations, changes, or service interruptions caused by the provider.",
      "Misconduct, negligence, or failure to perform by the provider.",
    ],
    after: [
      "Any issue directly relating to the vehicle or the actual rental service must be raised with the First-Party Provider responsible for supplying the vehicle. The customer should contact that provider directly for assistance, claims, refunds, insurance matters, or rental-related disputes.",
      "Where the rental agreement is entered into directly with the First-Party Provider, that provider is responsible for its contractual obligations under that agreement.",
      "Nothing in this Policy excludes or limits any responsibility that cannot legally be excluded under applicable law, including responsibility arising from LUXORA DRIVE’s own acts or omissions.",
    ],
  },
  {
    title: "7. Payments and Financial Information",
    content: [
      "Depending on the booking arrangement, payments may be processed directly by the First-Party Provider or through an authorised payment service provider.",
      "Where payments are made directly to a First-Party Provider, that provider is responsible for the processing, confirmation, refund, and management of those payments under its own terms.",
      "LUXORA DRIVE does not intentionally store complete debit or credit card details unless specifically disclosed and lawfully required for an authorised payment arrangement.",
      "Customers should verify the payment recipient and payment terms before making any transaction.",
    ],
  },
  {
    title: "8. Cookies and Website Technologies",
    content: [
      "Our website may use cookies and similar technologies to:",
    ],
    bullets: [
      "Improve website functionality.",
      "Understand website traffic and visitor behaviour.",
      "Remember user preferences.",
      "Improve website performance and user experience.",
      "Support analytics and marketing activities, where permitted.",
    ],
    after: [
      "You may manage or disable cookies through your browser settings. Some website features may not function properly if certain cookies are disabled.",
    ],
  },
  {
    title: "9. Data Security",
    content: [
      "We take reasonable technical and organisational measures to protect personal information against unauthorised access, misuse, loss, alteration, or disclosure.",
      "However, no website, electronic transmission, or data storage system can be guaranteed to be completely secure. LUXORA DRIVE cannot guarantee absolute security of information transmitted over the internet.",
    ],
  },
  {
    title: "10. Data Retention",
    content: [
      "We retain personal information only for as long as reasonably necessary to fulfil the purposes for which it was collected, including booking coordination, customer support, record keeping, dispute resolution, and compliance with legal obligations.",
      "Where information is no longer required, we will take reasonable steps to delete it or securely anonymise it, subject to applicable legal requirements.",
    ],
  },
  {
    title: "11. Your Privacy Rights",
    content: [
      "Subject to applicable law, you may have the right to:",
    ],
    bullets: [
      "Request access to your personal information.",
      "Request correction of inaccurate or incomplete information.",
      "Request deletion of your personal information where legally permitted.",
      "Withdraw consent where processing is based on consent.",
      "Object to certain processing activities.",
      "Opt out of promotional communications.",
    ],
    after: [
      "To exercise your rights, please contact us using the details provided below. We may need to verify your identity before processing your request.",
    ],
  },
  {
    title: "12. Third-Party Websites and External Links",
    content: [
      "Our website may contain links to third-party websites, service providers, payment platforms, or booking partners.",
      "LUXORA DRIVE does not own or control these external websites and is not responsible for their content, privacy policies, security practices, or services.",
      "Your use of third-party websites is subject to their respective terms and privacy policies.",
    ],
  },
  {
    title: "13. International Data Transfers",
    content: [
      "Where necessary for booking coordination or service delivery, your information may be shared with service providers or partners operating in different countries.",
      "We will take reasonable steps to ensure that such transfers are handled in accordance with applicable data protection requirements.",
    ],
  },
  {
    title: "14. Children’s Privacy",
    content: [
      "Our website and services are intended for adults. We do not knowingly collect personal information from children without appropriate legal authorisation.",
      "If we become aware that personal information has been collected from a child unlawfully, we will take reasonable steps to address the matter.",
    ],
  },
  {
    title: "15. Changes to This Privacy Policy",
    content: [
      "LUXORA DRIVE reserves the right to update, amend, or modify this Privacy Policy at any time to reflect changes in our business operations, services, legal requirements, or website practices.",
      "Any updated version will be published on this page with a revised “Last Updated” date. Continued use of our website after publication of the updated Policy will be subject to the revised Policy, to the extent permitted by law.",
    ],
  },
  {
    title: "16. Contact Us",
    content: [
      "For any questions, concerns, or requests relating to this Privacy Policy or your personal information, please contact:",
    ],
    contact: true,
  },
];

export function PrivacyPolicyPage() {
  const [selectedCurrency, setSelectedCurrency] =
    useState<CurrencyCode>("AED");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Privacy Policy | Luxora Drive Dubai";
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
              Privacy Policy
            </span>
          </nav>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-4xl font-bold text-white uppercase tracking-tight border-b border-neutral-800 pb-4">
              Privacy Policy
            </h1>

            <p className="text-sm font-semibold text-neutral-300">
              LUXORA DRIVE
            </p>

            <p className="text-xs text-neutral-500">
              Last Updated: 5-Dec-2026
            </p>
          </div>

          <div className="space-y-7 text-sm text-neutral-300 leading-relaxed break-words">

            {PRIVACY_SECTIONS.map((sec) => (
              <section key={sec.title} className="space-y-3">

                <h2 className="text-base sm:text-lg font-semibold text-white">
                  {sec.title}
                </h2>

                {sec.content.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}

                {sec.bullets && (
                  <ul className="list-disc pl-6 space-y-2 marker:text-[#FFE600]">
                    {sec.bullets.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}

                {sec.after?.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}

                {sec.contact && (
                  <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-5 space-y-3">

                    <p className="font-semibold text-white">
                      LUXORA DRIVE
                    </p>

                    <p>
                      Business Location: Dubai, United Arab Emirates
                    </p>

                    <p>
                      Website:{" "}
                      <a
                        href="https://www.luxoradrive.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FFE600] hover:underline"
                      >
                        www.luxoradrive.com
                      </a>
                    </p>

                    <p>
                      Email:{" "}
                      <a
                        href="mailto:luxoradriveuae@gamil.com"
                        className="text-[#FFE600] hover:underline"
                      >
                        luxoradriveuae@gamil.com
                      </a>
                    </p>

                  </div>
                )}
              </section>
            ))}

          </div>

          <div className="border-t border-neutral-800 pt-6 space-y-3">
            <p className="text-sm text-neutral-400 leading-relaxed">
              By accessing or using the LUXORA DRIVE website, you acknowledge
              that you have read and understood this Privacy Policy.
            </p>

            <p className="text-center text-sm font-semibold text-[#FFE600] tracking-wide">
              LUXORA DRIVE – Your Journey. Our Commitment.
            </p>
          </div>

        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export default PrivacyPolicyPage;