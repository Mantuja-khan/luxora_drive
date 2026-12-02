import { SiteNavbar, type CurrencyCode } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createFileRoute, Link } from "@/lib/router";
import { useState, useEffect } from "react";
import {
  ChevronRight,
  Phone,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Sparkles,
  Car,
  Plane,
  Anchor,
  Compass,
  Briefcase,
  Crown,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import mercedesG63Maybach from "@/assets/mercedes-g63-maybach.png";
import porscheRed from "@/assets/porsche-red.png";
import lamboHuracanSto from "@/assets/lambo-huracan-sto.png";

export const Route = createFileRoute("/services" as any)({
  head: () => ({
    meta: [
      { title: "Our Services | Luxora Drive Luxury Car Rental Dubai" },
      {
        name: "description",
        content:
          "Explore Luxora Drive's bespoke Dubai luxury car rental services including private chauffeur hire, corporate leasing, airport transfers, desert safari SUVs, and yacht charters.",
      },
    ],
  }),
  component: ServicesPage,
});

interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: any;
  tag: string;
}

const LUXORA_SERVICES: ServiceItem[] = [
  {
    id: "chauffeur",
    tag: "VIP PRIVATE HIRE",
    title: "Private & Chauffeur Driven Rental",
    subtitle: "Certified multilingual chauffeurs on standby 24/7",
    description:
      "Experience ultimate privacy, comfort, and executive prestige with our bespoke private chauffeur hire in Dubai. Ideal for gala evenings, royal delegations, red-carpet arrivals, and effortless city travel.",
    highlights: [
      "RTA-certified multilingual luxury chauffeurs",
      "Rolls-Royce, Maybach & Mercedes S-Class fleet",
      "Flexible hourly, daily & full-day packages",
    ],
    icon: Crown,
  },
  {
    id: "corporate",
    tag: "EXECUTIVE MOBILITY",
    title: "Corporate & Business Car Rental",
    subtitle: "Tailored executive fleets for meetings & roadshows",
    description:
      "Command respect at every boardroom arrival with our dedicated business car rental in Dubai. Enjoy priority office or hotel delivery, flexible monthly corporate leasing, and consolidated invoicing.",
    highlights: [
      "Priority delivery to DIFC, Business Bay & hotels",
      "Dedicated corporate account manager",
      "Short-term & long-term executive lease plans",
    ],
    icon: Briefcase,
  },
  {
    id: "desert-safari",
    tag: "ADVENTURE & SUV FLEET",
    title: "Desert Safari & Luxury SUV Tours",
    subtitle: "Command dunes & highways in peak 4x4 prestige",
    description:
      "Embark on unforgettable UAE desert and mountain journeys in our high-performance SUV collection—including Mercedes-AMG G63, Range Rover Autobiography, Cadillac Escalade, and custom Nissan Patrols.",
    highlights: [
      "G63 AMG, Range Rover & custom Patrol SUVs",
      "Cross-emirate trips to Abu Dhabi & Hatta",
      "7-seater family & VIP group comfort",
    ],
    icon: Compass,
  },
  {
    id: "airport-transfer",
    tag: "TERMINAL MEET & GREET",
    title: "VIP Airport Pick-up & Drop-off",
    subtitle: "Seamless handover at DXB, DWC & AUH terminals",
    description:
      "Step straight from your flight into your reserved supercar or chauffeured limousine. We track flight arrivals in real time so your vehicle is waiting curbside the moment you land.",
    highlights: [
      "Live flight tracking & zero waiting charges",
      "Terminal 1, 2, 3 & Private Aviation Terminals",
      "Instant luggage assistance & express paperwork",
    ],
    icon: Plane,
  },
  {
    id: "yacht-charter",
    tag: "MARINA LIFESTYLE",
    title: "Yacht Charter & Waterfront Transfers",
    subtitle: "Luxury supercars paired with private Marina yachts",
    description:
      "Combine Dubai's finest supercars with private yacht charters departing from Dubai Harbour and Dubai Marina. Curated packages for private celebrations, sunset cruises, and corporate hospitality.",
    highlights: [
      "Direct supercar drop-off at Dubai Harbour piers",
      "Custom yacht + supercar weekend packages",
      "Private crew & VIP hospitality coordination",
    ],
    icon: Anchor,
  },
  {
    id: "events-wedding",
    tag: "CELEBRATIONS & EVENTS",
    title: "Wedding, Events & Filming Fleet",
    subtitle: "Iconic supercars & luxury convoys on demand",
    description:
      "Make an unforgettable entrance at weddings, music videos, brand launches, and private VIP events across the UAE. Book single statement supercars or synchronized multi-car convoys.",
    highlights: [
      "Lamborghini, Ferrari, McLaren & Rolls-Royce convoys",
      "On-set & venue standby coordination",
      "30-minute express delivery anywhere in Dubai",
    ],
    icon: Sparkles,
  },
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

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFE600] block">
                  TAILORED DUBAI VIP MOBILITY
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-cinzel tracking-tight uppercase leading-tight">
                  OUR PREMIUM <span className="text-[#FFE600]">SERVICES</span>
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl">
                  At Luxora Drive, we go beyond supercar rentals. Whether you need a private chauffeur, corporate
                  executive fleet, airport handover, desert safari SUV, or Marina yacht coordination, our team delivers
                  white-glove service 24/7 across Dubai and the UAE.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/contact"
                  className="bg-[#FFE600] hover:bg-yellow-400 text-black font-black text-xs uppercase tracking-wider px-5 py-3 rounded-none transition-colors flex items-center gap-2"
                >
                  <span>Request Custom Service</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="tel:9953255154"
                  className="bg-[#13151d] hover:bg-neutral-800 text-white border border-neutral-700 font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-none transition-colors flex items-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FFE600]" />
                  <span>9953255154</span>
                </a>
              </div>
            </div>

            {/* 3-Car Visual Showcase */}
            <div className="pt-4 flex items-end justify-center -space-x-6 sm:-space-x-12 max-w-4xl mx-auto">
              <div className="w-1/3 max-w-[260px] z-10">
                <img
                  src={porscheRed}
                  alt="Porsche Supercar Service"
                  className="w-full h-auto object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.55)]"
                />
              </div>
              <div className="w-2/5 max-w-[350px] z-20 -mb-2">
                <img
                  src={mercedesG63Maybach}
                  alt="Mercedes G63 Luxury Service"
                  className="w-full h-auto object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.65)]"
                />
              </div>
              <div className="w-1/3 max-w-[260px] z-10">
                <img
                  src={lamboHuracanSto}
                  alt="Lamborghini Huracan Service"
                  className="w-full h-auto object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.55)]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Services Cards Grid */}
        <section className="w-full py-12 sm:py-16 px-4 sm:px-8 lg:px-12 bg-[#07080b]">
          <div className="w-full max-w-[1600px] mx-auto space-y-10">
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
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#FFE600] bg-black/60 border border-[#FFE600]/30 px-2.5 py-1">
                          {service.tag}
                        </span>
                        <div className="w-10 h-10 bg-[#1a1d2a] border border-neutral-700 flex items-center justify-center text-[#FFE600]">
                          <IconComponent className="w-5 h-5" />
                        </div>
                      </div>

                      <div>
                        <h2 className="text-lg sm:text-xl font-black text-white uppercase font-cinzel leading-snug">
                          {service.title}
                        </h2>
                        <p className="text-xs text-[#FFE600] font-semibold mt-1">{service.subtitle}</p>
                      </div>

                      <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                        {service.description}
                      </p>

                      <ul className="space-y-2 pt-1 border-t border-neutral-800/80">
                        {service.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-xs text-neutral-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE600] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-6 mt-6 border-t border-neutral-800">
                      <a
                        href={`https://wa.me/9953255154?text=${encodeURIComponent(
                          `Hi Luxora Drive, I want to inquire about your ${service.title}.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1.5 bg-[#1E7E34] hover:bg-[#186429] text-white py-2.5 px-3 text-xs font-bold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <Link
                        to="/contact"
                        className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-yellow-400 text-black py-2.5 px-3 text-xs font-black uppercase transition-colors"
                      >
                        <span>Book Service</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Guarantees Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="bg-[#0e1017] border border-neutral-800 p-5 flex items-center gap-4">
                <Clock className="w-8 h-8 text-[#FFE600] shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-white uppercase">30-Minute Dubai Delivery</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">Express delivery to hotels, villas &amp; DXB airport</p>
                </div>
              </div>
              <div className="bg-[#0e1017] border border-neutral-800 p-5 flex items-center gap-4">
                <ShieldCheck className="w-8 h-8 text-[#FFE600] shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-white uppercase">Comprehensive Insurance</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">Full insurance coverage &amp; 24/7 roadside support</p>
                </div>
              </div>
              <div className="bg-[#0e1017] border border-neutral-800 p-5 flex items-center gap-4">
                <Car className="w-8 h-8 text-[#FFE600] shrink-0" />
                <div>
                  <h3 className="text-sm font-black text-white uppercase">100% Verified Fleet</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">Maintained daily to showroom performance standards</p>
                </div>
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
