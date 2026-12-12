import { SiteNavbar, type CurrencyCode } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { InstagramLogoIcon, INSTAGRAM_PROFILE_URL } from "@/components/InstagramReelsSection";
import { createFileRoute, Link } from "@/lib/router";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { sendContactInquiry } from "@/lib/cars-api";
import { useState, useEffect } from "react";
import {
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  Send,
  Sparkles,
  ExternalLink,
} from "lucide-react";

export const Route = createFileRoute("/contact" as any)({
  head: () => ({
    meta: [
      { title: "Contact Us | Luxora Drive Luxury Car Rental Dubai" },
      {
        name: "description",
        content:
          "Contact Luxora Drive 24/7 for supercar bookings, chauffeur service, and VIP vehicle delivery anywhere in Dubai & UAE. Call or WhatsApp +91 9953255154.",
      },
    ],
  }),
  component: ContactPage,
});

export function ContactPage() {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>("AED");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    serviceType: "Luxury / Supercar Rental",
    location: "Al Barsha",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Contact Us | Luxora Drive Dubai";
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      await sendContactInquiry(formData);
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err?.message || "Failed to send inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappPrefillUrl = buildWhatsAppUrl(
    `Hi Luxora Drive,\nName: ${formData.name}\nPhone: ${formData.phone}\nService: ${formData.serviceType}\nLocation: ${formData.location}\nMessage: ${formData.message}`
  );

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      <main className="flex-1">
        {/* Top Hero Header */}
        <section className="w-full bg-gradient-to-b from-[#12141e] via-[#0b0d14] to-[#07080b] border-b border-neutral-800 py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1600px] mx-auto space-y-4">
            <nav className="flex items-center gap-2 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FFE600] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-[#FFE600] font-bold">Contact Us</span>
            </nav>

            <div className="max-w-3xl space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFE600] block">
                24/7 VIP CONCIERGE &amp; FLEET DESK
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-cinzel tracking-tight uppercase leading-tight">
                CONTACT <span className="text-[#FFE600]">LUXORA DRIVE</span>
              </h1>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl">
                Need instant supercar delivery, a bespoke chauffeur package, or corporate fleet pricing? Reach our
                Dubai concierge desk directly by phone, WhatsApp, or send your request below.
              </p>
            </div>
          </div>
        </section>

        {/* Main 2-Column Contact Content */}
        <section className="w-full py-12 sm:py-16 px-4 sm:px-8 lg:px-12 bg-[#07080b]">
          <div className="w-full max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Direct Contact Cards & Showroom Location */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#11131b] border border-neutral-800 p-6 space-y-5">
                <h2 className="text-lg font-black uppercase text-white font-cinzel border-b border-neutral-800 pb-3">
                  Direct <span className="text-[#FFE600]">Concierge Desk</span>
                </h2>

                <div className="space-y-4 text-xs sm:text-sm">
                  <a
                    href="tel:+919953255154"
                    className="flex items-start gap-3.5 p-3.5 bg-[#0b0c12] border border-neutral-800 hover:border-[#FFE600] transition-colors group"
                  >
                    <div className="w-10 h-10 bg-[#FFE600] text-black flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                        24/7 Reservation Hotline
                      </span>
                      <span className="text-base font-black text-white group-hover:text-[#FFE600] transition-colors">
                        +91 9953255154
                      </span>
                    </div>
                  </a>

                  <a
                    href={buildWhatsAppUrl("Hi Luxora Drive, I am contacting you from your website and would like rental details.")}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-3.5 p-3.5 bg-[#0b0c12] border border-neutral-800 hover:bg-white hover:text-black hover:border-white transition-colors group"
                  >
                    <div className="w-10 h-10 bg-[#1E7E34] group-hover:bg-black text-white flex items-center justify-center shrink-0 transition-colors">
                      <svg
                        viewBox="0 0 32 32"
                        className="w-5 h-5 fill-white shrink-0"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 group-hover:text-neutral-700 block">
                        WhatsApp Instant Booking
                      </span>
                      <span className="text-base font-black text-white group-hover:text-black transition-colors">
                        +91 9953255154
                      </span>
                    </div>
                  </a>

                  <a
                    href="mailto:luxoradriveuae@gmail.com"
                    className="flex items-start gap-3.5 p-3.5 bg-[#0b0c12] border border-neutral-800 hover:border-[#FFE600] transition-colors group"
                  >
                    <div className="w-10 h-10 bg-[#181b28] border border-neutral-700 text-[#FFE600] flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                        Email Concierge
                      </span>
                      <span className="text-sm sm:text-base font-bold text-white group-hover:text-[#FFE600] transition-colors">
                        luxoradriveuae@gmail.com
                      </span>
                    </div>
                  </a>

                  <a
                    href={INSTAGRAM_PROFILE_URL}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Luxora Drive Instagram"
                    className="flex items-start gap-3.5 p-3.5 bg-[#0b0c12] border border-neutral-800 hover:border-[#FFE600] transition-colors group"
                  >
                    <div className="w-10 h-10 bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <InstagramLogoIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                        Instagram
                      </span>
                      <span className="text-sm sm:text-base font-bold text-white group-hover:text-[#FFE600] transition-colors">
                        @luxoradrive_uae
                      </span>
                    </div>
                  </a>

                  <div className="flex items-start gap-3.5 p-3.5 bg-[#0b0c12] border border-neutral-800">
                    <div className="w-10 h-10 bg-[#181b28] border border-neutral-700 text-[#FFE600] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                        Dubai Showroom Address
                      </span>
                      <span className="text-xs sm:text-sm text-neutral-200 leading-relaxed block mt-0.5">
                        Rose 2 - 17a St - Dubai, Al Barsha, Sheikh Zayed Road, United Arab Emirates.
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3.5 bg-[#0b0c12] border border-neutral-800">
                    <div className="w-10 h-10 bg-[#181b28] border border-neutral-700 text-[#FFE600] flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                        Operating Hours
                      </span>
                      <span className="text-xs sm:text-sm text-white font-bold block mt-0.5">
                        Open 24 Hours / 7 Days
                      </span>
                      <span className="text-[11px] text-neutral-400 block">
                        30-minute express delivery across Dubai &amp; Abu Dhabi
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Express Delivery Zones */}
              <div className="bg-[#11131b] border border-neutral-800 p-6 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#FFE600]">
                  EXPRESS DELIVERY HUBS IN DUBAI
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Al Barsha",
                  ].map((hub) => (
                    <span
                      key={hub}
                      className="px-2.5 py-1 bg-[#0b0c12] border border-neutral-800 text-[11px] font-semibold text-neutral-300"
                    >
                      {hub}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Inquiry Form */}
            <div className="lg:col-span-7 bg-[#11131b] border border-neutral-800 p-6 sm:p-8 shadow-2xl">
              <div className="border-b border-neutral-800 pb-4 mb-6">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#FFE600] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> PRIORITY CONCIERGE RESPONSE
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-cinzel mt-1">
                  Send Us a Message
                </h2>
                <p className="text-xs text-neutral-400 mt-1">
                  Fill out your details and our team will get back to you within 15 minutes.
                </p>
              </div>

              {submitted ? (
                <div className="py-10 px-4 text-center space-y-4 bg-[#0b0c12] border border-emerald-500/30">
                  <CheckCircle2 className="w-12 h-12 text-[#FFE600] mx-auto" />
                  <h3 className="text-lg font-black uppercase text-white">Message Received!</h3>
                  <p className="text-xs sm:text-sm text-neutral-300 max-w-md mx-auto">
                    Thank you, <strong className="text-white">{formData.name}</strong>. Our Dubai VIP Concierge will
                    reach out on <strong className="text-[#FFE600]">{formData.phone}</strong> shortly.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={whatsappPrefillUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="group px-5 py-2.5 bg-[#1E7E34] hover:bg-white text-white hover:text-black font-bold text-xs uppercase flex items-center gap-2 transition-colors"
                    >
                      <svg
                        viewBox="0 0 32 32"
                        className="w-4 h-4 fill-white group-hover:fill-black shrink-0 transition-colors"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                      </svg>
                      <span>Send Directly on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          name: "",
                          phone: "",
                          email: "",
                          serviceType: "Luxury / Supercar Rental",
                          location: "Al Barsha",
                          message: "",
                        });
                      }}
                      className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white font-bold text-xs uppercase cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral-300 font-bold mb-1.5 uppercase text-[10px]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Ahmed Al Mansoor"
                        className="w-full px-3.5 py-2.5 bg-[#0b0c12] border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-300 font-bold mb-1.5 uppercase text-[10px]">
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+971 50 000 0000"
                        className="w-full px-3.5 py-2.5 bg-[#0b0c12] border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral-300 font-bold mb-1.5 uppercase text-[10px]">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#0b0c12] border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-300 font-bold mb-1.5 uppercase text-[10px]">
                        Service Interested In
                      </label>
                      <select
                        value={formData.serviceType}
                        onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#0b0c12] border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                      >
                        <option>Luxury / Supercar Rental</option>
                        <option>Private &amp; Chauffeur Service</option>
                        <option>Corporate &amp; Business Rental</option>
                        <option>Desert Safari &amp; Luxury SUV</option>
                        <option>VIP Airport Transfer</option>
                        <option>Yacht Charter &amp; Event Convoy</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral-300 font-bold mb-1.5 uppercase text-[10px]">
                      Preferred Delivery Location in Dubai
                    </label>
                    <select
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#0b0c12] border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                    >
                      <option value="Al Barsha">Al Barsha</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-neutral-300 font-bold mb-1.5 uppercase text-[10px]">
                      Your Message / Vehicle Request *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us the car model, rental dates, or custom service you need..."
                      className="w-full px-3.5 py-2.5 bg-[#0b0c12] border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600] resize-y"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3 bg-red-950/50 border border-red-700/70 text-red-200 text-xs">
                      {submitError}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3 bg-[#FFE600] hover:bg-yellow-400 disabled:opacity-60 text-black font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? "Sending..." : "Submit Inquiry"}</span>
                    </button>
                    <a
                      href="tel:+919953255154"
                      className="py-3 px-5 bg-[#B30006] hover:bg-[#8f0005] text-white font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call +91 9953255154</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Live Google Map: Al Barsha, Dubai Showroom Location */}
          <div className="w-full max-w-[1600px] mx-auto mt-10 bg-[#11131b] border border-neutral-800 p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3.5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#FFE600] block">
                  LIVE SHOWROOM LOCATION
                </span>
                <h2 className="text-lg sm:text-xl font-black text-white uppercase font-cinzel flex items-center gap-2 mt-0.5">
                  <MapPin className="w-5 h-5 text-[#FFE600] shrink-0" />
                  <span>Al Barsha, Dubai — United Arab Emirates</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Rose 2 - 17a St - Al Barsha, Sheikh Zayed Road, Dubai, UAE
                </p>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Al+Barsha,+Dubai,+United+Arab+Emirates"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0b0c12] border border-neutral-700 hover:border-[#FFE600] hover:bg-white hover:text-black text-white text-xs font-bold uppercase tracking-wider transition-colors self-start sm:self-center"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in Google Maps</span>
              </a>
            </div>

            <div className="w-full h-[320px] sm:h-[400px] bg-black border border-neutral-800 overflow-hidden">
              <iframe
                title="Luxora Drive - Al Barsha, Dubai Live Location Map"
                src="https://maps.google.com/maps?q=Al%20Barsha%2C%20Dubai%2C%20United%20Arab%20Emirates&t=&z=13&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default ContactPage;
