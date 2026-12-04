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
          "Read the Terms and Conditions governing website access, luxury car rentals, bookings and reservations with LUXORA DRIVE in Dubai, UAE.",
      },
    ],
  }),
  component: TermsAndConditionsPage,
});

const TERMS_SECTIONS = [
  {
    title: "1. Bookings & Reservations",
    content: [
      "All bookings are subject to vehicle availability and confirmation.",
      "A booking is considered confirmed only after the required documents, payment and rental company approval have been completed.",
      "Vehicle images displayed on the website are for reference. Minor differences in specifications, colour, model year or features may apply.",
      "LUXORA DRIVE reserves the right to offer a comparable alternative vehicle if the selected vehicle becomes unavailable, subject to customer approval.",
      "Rental rates may vary depending on the rental period, season, vehicle category and availability.",
    ],
  },
  {
    title: "2. Driver Eligibility & Documentation",
    content: [
      "Customers must meet the minimum age and driving experience requirements applicable to the selected vehicle and the rental provider.",
      "Before vehicle handover, customers may be required to provide:",
    ],
    bullets: [
      "Valid passport and visa or entry stamp, where applicable.",
      "Valid UAE driving licence or an accepted international driving permit with home-country licence, as applicable.",
      "Emirates ID for UAE residents.",
      "Any additional documents required by the rental company or UAE regulations.",
    ],
    after: [
      "The rental provider reserves the right to reject a booking if the required documents or eligibility conditions are not met.",
    ],
  },
  {
    title: "3. Payments & Security Deposit",
    content: [
      "Rental charges must be paid according to the agreed booking terms.",
      "A security deposit may be required depending on the vehicle and rental provider’s policy.",
      "Where applicable, the deposit will be refunded within the rental provider’s stated processing period, after deducting any outstanding charges.",
      "Additional charges may apply for late returns, extra mileage, traffic fines, tolls, damages or other agreed services.",
      "Any applicable taxes or fees will be communicated during the booking process.",
    ],
  },
  {
    title: "4. Insurance & Vehicle Protection",
    content: [
      "Vehicles are provided with insurance in accordance with the applicable rental agreement and policy conditions.",
      "Customers are responsible for understanding the insurance coverage, exclusions, excess amounts and any additional protection options before accepting the vehicle.",
      "Insurance does not necessarily cover every type of damage, negligence, misuse or violation of the rental agreement.",
    ],
  },
  {
    title: "5. Traffic Fines, Salik & Other Charges",
    content: [
      "The customer is responsible for all traffic fines, parking penalties, Salik toll charges and other violations incurred during the rental period.",
      "Any applicable administrative fees charged by the rental provider will be communicated in accordance with its policy.",
    ],
  },
  {
    title: "6. Vehicle Usage & Customer Responsibilities",
    content: [
      "Customers agree to:",
    ],
    bullets: [
      "Use the vehicle responsibly and in accordance with UAE traffic laws.",
      "Return the vehicle in the same condition in which it was received, allowing for normal wear and tear.",
      "Not use the vehicle for racing, off-road driving unless expressly permitted, illegal activities or commercial purposes without written approval.",
      "Not allow unauthorised drivers to operate the vehicle.",
      "Not smoke inside the vehicle unless expressly permitted.",
      "Not take the vehicle outside the UAE without prior written authorisation.",
    ],
    after: [
      "Any damage, misuse or breach of the rental agreement may result in additional charges or other action under the applicable agreement.",
    ],
  },
  {
    title: "7. Delivery & Collection",
    content: [
      "Vehicle delivery and collection are subject to location, availability and the agreed booking arrangements.",
      "Customers must ensure that someone authorised is available at the agreed time and location to receive or return the vehicle.",
      "Additional charges may apply for locations or arrangements outside the agreed service.",
    ],
  },
  {
    title: "8. Extensions & Late Returns",
    content: [
      "Any extension of the rental period must be requested and approved before the scheduled return time.",
      "Late returns may incur additional rental charges or penalties according to the rental provider’s policy.",
      "Unauthorised extensions may be treated as a breach of the rental agreement.",
    ],
  },
  {
    title: "9. Cancellations & Refunds",
    content: [
      "Cancellation, rescheduling and refund requests are subject to the cancellation policy communicated at the time of booking.",
      "Refund eligibility and processing timelines may depend on the payment method, rental provider and circumstances of cancellation.",
      "Where a booking is cancelled by the rental provider, the customer will be informed of the available alternatives or applicable refund arrangements.",
    ],
  },
  {
    title: "10. Accidents, Damage & Breakdowns",
    content: [
      "In the event of an accident, damage or vehicle breakdown, the customer must immediately notify the rental provider and follow the applicable UAE procedures.",
      "Customers must obtain the required police or official report where applicable and must not arrange repairs or admit liability without authorisation.",
      "Any costs not covered by the applicable insurance policy or rental agreement may be charged to the responsible customer.",
    ],
  },
  {
    title: "11. Limitation of Liability",
    content: [
      "LUXORA DRIVE acts as a booking and customer-service platform and may coordinate reservations with independent vehicle rental providers.",
      "The vehicle rental agreement, vehicle handover, insurance coverage and operational responsibilities may be governed by the relevant rental provider’s terms.",
      "To the extent permitted by applicable law, LUXORA DRIVE shall not be responsible for indirect losses, delays, service interruptions or circumstances beyond its reasonable control.",
      "Nothing in these Terms & Conditions excludes any liability that cannot legally be excluded under applicable law.",
    ],
  },
  {
    title: "12. Website Information & Availability",
    content: [
      "We make reasonable efforts to ensure that the information on our website is accurate and up to date. However, prices, vehicle availability, specifications and offers may change without prior notice.",
      "LUXORA DRIVE reserves the right to correct errors, update website content or withdraw offers where necessary.",
    ],
  },
  {
    title: "13. Privacy & Customer Information",
    content: [
      "Customer information collected during enquiries and bookings will be handled in accordance with our Privacy Policy and applicable UAE data protection laws.",
      "We use customer information only for legitimate business purposes, including responding to enquiries, processing bookings and providing customer support.",
    ],
  },
  {
    title: "14. Changes to These Terms",
    content: [
      "LUXORA DRIVE reserves the right to update or modify these Terms & Conditions at any time.",
      "Any revised version will be published on this website and will become effective from the date of publication.",
    ],
  },
  {
    title: "15. Governing Law & Jurisdiction",
    content: [
      "These Terms & Conditions shall be governed by the applicable laws of the United Arab Emirates.",
      "Any disputes arising in connection with these Terms & Conditions shall be subject to the jurisdiction of the competent courts in Dubai, UAE, subject to applicable law.",
    ],
  },
  {
    title: "16. Contact Us",
    content: [
      "For bookings, enquiries or assistance, please contact:",
    ],
    contact: true,
  },
];

export function TermsAndConditionsPage() {
  const [selectedCurrency, setSelectedCurrency] =
    useState<CurrencyCode>("AED");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Terms & Conditions | Luxora Drive Dubai";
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
              Terms &amp; Conditions
            </span>
          </nav>

          <div className="space-y-4">
            <h1 className="text-2xl sm:text-4xl font-bold text-white uppercase tracking-tight border-b border-neutral-800 pb-4">
              Terms &amp; Conditions
            </h1>

            <div className="space-y-2 text-sm text-neutral-300 leading-relaxed">
              <h2 className="text-lg font-semibold text-white">
                Welcome to LUXORA DRIVE
              </h2>
              <p>
                These Terms &amp; Conditions govern your access to and use of
                the LUXORA DRIVE website and our vehicle rental services in
                Dubai, UAE. By browsing our website, submitting an enquiry, or
                making a booking, you agree to the terms outlined below.
              </p>
            </div>
          </div>

          <div className="space-y-7 text-sm text-neutral-300 leading-relaxed break-words">
            {TERMS_SECTIONS.map((sec) => (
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
                      Dubai, United Arab Emirates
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
                        href="mailto:luxoradriveuae@gmail.com"
                        className="text-[#FFE600] hover:underline"
                      >
                        luxoradriveuae@gmail.com
                      </a>
                    </p>

                    <p>
                      WhatsApp:{" "}
                      <a
                        href="https://wa.me/919953255154"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FFE600] hover:underline"
                      >
                        +91-9953255154
                      </a>
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>

          <div className="border-t border-neutral-800 pt-6">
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

export default TermsAndConditionsPage;