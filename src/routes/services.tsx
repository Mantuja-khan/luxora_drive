import { SiteNavbar, type CurrencyCode } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createFileRoute, Link } from "@/lib/router";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { useState, useEffect } from "react";
import {
  ChevronRight,
  Phone,
  CheckCircle2,
  Sparkles,
  Car,
  Plane,
  CalendarClock,
  Briefcase,
  Crown,
  Shield,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import lamboHuracanSto from "@/assets/service_img_1.webp";
import porscheRed from "@/assets/service_img_3.webp";
import mercedesG63Maybach from "@/assets/service_img_2.webp";

export const Route = createFileRoute("/services" as any)({
  head: () => ({
    meta: [
      { title: "Our Services | Luxora Drive Luxury Car Rental Dubai" },
      {
        name: "description",
        content:
          "Exceptional Cars. Extraordinary Experiences. Explore luxury car rentals, supercar rentals, premium SUVs, airport & hotel delivery, and corporate mobility in Dubai with LUXORA DRIVE.",
      },
    ],
  }),
  component: ServicesPage,
});


interface ServiceItem {
  number: string;
  id: string;
  title: string;
  subtitle: string;
  paragraphs: string[];
  icon: any;
}


const LUXORA_SERVICES: ServiceItem[] = [
  {
    number: "01",
    id: "luxury-car-rentals",
    title: "Luxury Car Rentals",
    subtitle: "Experience Luxury on Your Terms.",
    paragraphs: [
      "Explore Dubai in style with our exclusive collection of luxury vehicles. From iconic premium SUVs to elegant executive cars, choose the perfect vehicle for your lifestyle, comfort and occasion.",
      "Ideal for holidays, business trips, weekend escapes and everyday luxury.",
    ],
    icon: Crown,
  },
  {
    number: "02",
    id: "supercar-rentals",
    title: "Supercar Rentals",
    subtitle: "Make Every Arrival Unforgettable.",
    paragraphs: [
      "Experience the thrill of driving some of the world’s most exciting supercars. Discover exceptional performance, breathtaking design and an unforgettable driving experience with our premium supercar collection.",
      "Perfect for those who appreciate power, prestige and exclusivity.",
    ],
    icon: Car,
  },
  {
    number: "03",
    id: "premium-suv-rentals",
    title: "Premium SUV Rentals",
    subtitle: "Space, Comfort & Commanding Presence.",
    paragraphs: [
      "Travel through Dubai with confidence in our collection of premium SUVs. Combining spacious interiors, refined comfort and impressive road presence, our SUVs are ideal for families, groups and luxury travellers.",
    ],
    icon: Shield,
  },
  {
    number: "04",
    id: "daily-weekly-monthly-rentals",
    title: "Daily, Weekly & Monthly Rentals",
    subtitle: "Flexible Rental Plans. Exceptional Freedom.",
    paragraphs: [
      "Whether you need a luxury vehicle for a single day, an extended holiday or a longer stay in Dubai, we offer flexible rental durations to suit your requirements.",
      "Choose from daily, weekly and monthly rental options, subject to vehicle availability and rental terms.",
    ],
    icon: CalendarClock,
  },
  {
    number: "05",
    id: "airport-hotel-delivery",
    title: "Airport & Hotel Vehicle Delivery",
    subtitle: "Your Journey Begins with Convenience.",
    paragraphs: [
      "Enjoy a seamless start to your Dubai experience with convenient vehicle delivery and pick-up arrangements at selected locations, including hotels and Dubai airport terminals, subject to availability and confirmation.",
      "Your time matters. We make getting behind the wheel effortless.",
    ],
    icon: Plane,
  },
  {
    number: "06",
    id: "corporate-business-rentals",
    title: "Corporate & Business Rentals",
    subtitle: "Professional Mobility for Business.",
    paragraphs: [
      "Make a lasting impression with premium vehicles for business meetings, corporate visits and professional travel. Our luxury rental options offer the comfort, flexibility and style that complement your business lifestyle.",
    ],
    icon: Briefcase,
  },
  {
    number: "07",
    id: "special-occasion-lifestyle-rentals",
    title: "Special Occasion & Lifestyle Rentals",
    subtitle: "Make Every Moment Extraordinary.",
    paragraphs: [
      "Celebrate special occasions, enjoy a luxury weekend or elevate your Dubai experience with a vehicle that matches the moment.",
      "From elegant luxury cars to statement-making supercars, find the perfect drive for every occasion.",
    ],
    icon: Sparkles,
  },
];

const LUXORA_ADVANTAGES: string[] = [
  "Exclusive Selection of Luxury Cars & Supercars",
  "Convenient Delivery & Pick-up Options",
  "Flexible Rental Durations",
  "Insurance Included as per Rental Agreement",
  "No Deposit Options on Selected Vehicles",
  "Transparent Pricing with No Hidden Costs",
  "Dedicated Customer Assistance",
  "24/7 Support",
];

export function ServicesPage() {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>("AED");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Our Services | Luxora Drive Dubai";
  }, []);

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      <main className="flex-1">
        {/* Hero Header */}
        <section className="w-full bg-gradient-to-b from-[#12141e] via-[#0b0d14] to-[#07080b] border-b border-neutral-800 py-10 sm:py-14 px-4 sm:px-8 lg:px-12 relative overflow-hidden">
          <div className="w-full max-w-[1600px] mx-auto space-y-6 relative z-10">
            <nav className="flex items-center gap-2 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FFE600] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-[#FFE600] font-bold">Our Services</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
              {/* Left Column: Text + Left-Bottom Action Buttons (Enquire Now & WhatsApp) */}
              <div className="lg:col-span-7 space-y-5">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFE600] block">
                  Exceptional Cars. Extraordinary Experiences.
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-cinzel tracking-tight uppercase leading-tight">
                  OUR <span className="text-[#FFE600]">SERVICES</span>
                </h1>
                <div className="space-y-2.5 text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl select-text">
                  <p>
                    At LUXORA DRIVE, we bring luxury, convenience and freedom together through a premium range of
                    mobility services in Dubai. Whether you are visiting for business, leisure or a special occasion, we
                    make every journey exceptional with a carefully selected fleet and personalised service.
                  </p>
                  <p className="text-neutral-200 font-medium">
                    From prestigious luxury SUVs to breathtaking supercars, discover a driving experience designed
                    around your lifestyle.
                  </p>
                </div>

                {/* Left-Side Bottom Action Buttons: Enquire Now & Official WhatsApp */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/contact"
                    className="group bg-[#FFE600] hover:bg-white text-black hover:text-black font-black text-xs uppercase tracking-wider px-5 py-3 rounded-none transition-colors flex items-center gap-2"
                  >
                    <span>Enquire Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href={buildWhatsAppUrl("Hi Luxora Drive, I would like to enquire about your luxury car rental services in Dubai.")}
                    target="_blank"
                    rel="noreferrer"
                    className="group bg-[#1E7E34] hover:bg-white text-white hover:text-black font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-none transition-colors flex items-center gap-2"
                  >
                    <svg
                      viewBox="0 0 32 32"
                      className="w-4 h-4 fill-white group-hover:fill-black shrink-0 transition-colors"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                    </svg>
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Right Column: 3-Car Visual Showcase (Moved from bottom to right side replacing top-right CTA) */}
              <div className="lg:col-span-5 flex items-end justify-center -space-x-6 sm:-space-x-10 w-full">
                <div className="w-1/3 max-w-[200px] z-10">
                  <img
                    src={porscheRed}
                    alt="Porsche Supercar Service"
                    className="w-full h-auto object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.55)]"
                  />
                </div>
                <div className="w-2/5 max-w-[260px] z-20 -mb-2">
                  <img
                    src={mercedesG63Maybach}
                    alt="Mercedes G63 Luxury Service"
                    className="w-full h-auto object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.65)]"
                  />
                </div>
                <div className="w-1/3 max-w-[200px] z-10">
                  <img
                    src={lamboHuracanSto}
                    alt="Lamborghini Huracan Service"
                    className="w-full h-auto object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.55)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 01 - 07 Services Cards Grid */}
        <section className="w-full py-12 sm:py-16 px-4 sm:px-8 lg:px-12 bg-[#07080b]">
          <div className="w-full max-w-[1600px] mx-auto space-y-14">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {LUXORA_SERVICES.map((service) => {
                const IconComponent = service.icon;
                return (
                  <div
                    key={service.id}
                    className="bg-[#11131b] border border-neutral-800 hover:border-[#FFE600]/60 p-6 sm:p-7 rounded-none shadow-[6px_6px_0px_#FFE600] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-widest text-black bg-[#FFE600] px-3 py-1">
                          {service.number}
                        </span>
                        <div className="w-10 h-10 bg-[#1a1d2a] border border-neutral-700 flex items-center justify-center text-[#FFE600]">
                          <IconComponent className="w-5 h-5" />
                        </div>
                      </div>

                      <div>
                        <h2 className="text-lg sm:text-xl font-black text-white uppercase font-cinzel leading-snug">
                          {service.number}. {service.title}
                        </h2>
                        <p className="text-xs text-[#FFE600] font-semibold mt-1">{service.subtitle}</p>
                      </div>

                      <div className="space-y-2.5 text-xs sm:text-sm text-neutral-300 leading-relaxed select-text">
                        {service.paragraphs.map((para, idx) => (
                          <p key={idx}>{para}</p>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-6 mt-6 border-t border-neutral-800">
                      <a
                        href={buildWhatsAppUrl(`Hi Luxora Drive, I would like to enquire about your "${service.title}" service in Dubai. Please share details!`)}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-center justify-center gap-1.5 bg-[#1E7E34] hover:bg-white text-white hover:text-black py-2.5 px-3 text-xs font-bold transition-colors"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="w-3.5 h-3.5 fill-white group-hover:fill-black shrink-0 transition-colors"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                        </svg>
                        <span>WhatsApp</span>
                      </a>
                      <Link
                        to="/contact"
                        className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-white text-black hover:text-black py-2.5 px-3 text-xs font-black uppercase transition-colors"
                      >
                        <span>Enquire Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* THE LUXORA ADVANTAGE */}
            <div className="bg-[#0e1017] border border-neutral-800 p-7 sm:p-10 space-y-6">
              <div className="border-b border-neutral-800 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFE600] block">
                    WHY CHOOSE US
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-white font-cinzel uppercase tracking-tight mt-1">
                    THE LUXORA <span className="text-[#FFE600]">ADVANTAGE</span>
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {LUXORA_ADVANTAGES.map((adv) => (
                  <div
                    key={adv}
                    className="bg-[#11131b] border border-neutral-800/90 p-4 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#FFE600] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm font-semibold text-neutral-100 leading-snug">{adv}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-neutral-400 pt-2 border-t border-neutral-800/80">
                All services, vehicle options and benefits are subject to availability and applicable rental terms.
              </p>
            </div>

            {/* YOUR JOURNEY. YOUR STYLE. OUR STANDARD. */}
            <div className="bg-gradient-to-r from-[#12141e] via-[#0e1017] to-[#12141e] border border-[#FFE600]/40 p-7 sm:p-12 text-center space-y-5">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white font-cinzel uppercase tracking-tight">
                YOUR JOURNEY. YOUR STYLE. <span className="text-[#FFE600]">OUR STANDARD.</span>
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-3xl mx-auto">
                At LUXORA DRIVE, we believe luxury is experienced in every detail. From choosing your perfect vehicle to
                enjoying the freedom of the open road, we are committed to making every journey memorable.
              </p>
              <p className="text-sm sm:text-base font-black uppercase tracking-widest text-[#FFE600]">
                LUXORA DRIVE — Drive the Extraordinary.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <Link
                  to="/"
                  className="bg-black hover:bg-neutral-900 border border-[#FFE600] text-[#FFE600] font-black text-xs uppercase tracking-wider px-6 py-3.5 transition-colors"
                >
                  Explore Our Fleet
                </Link>
                <Link
                  to="/contact"
                  className="bg-[#FFE600] hover:bg-white text-black hover:text-black font-black text-xs uppercase tracking-wider px-6 py-3.5 transition-colors flex items-center gap-2"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="w-4 h-4" />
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

export default ServicesPage;
