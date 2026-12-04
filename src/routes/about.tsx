import { useState, useEffect } from "react";
import { ChevronRight, ArrowRight } from "lucide-react";
import { SiteNavbar, type CurrencyCode } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createFileRoute, Link } from "@/lib/router";
import serviceImg1 from "@/assets/service_img_1.webp";
import serviceImg2 from "@/assets/service_img_2.webp";

export const Route = createFileRoute("/about" as any)({
  head: () => ({
    meta: [
      { title: "About Us | Luxora Drive Luxury Car Rental Dubai" },
      {
        name: "description",
        content:
          "Where Luxury Meets the Art of Driving. Discover LUXORA DRIVE's philosophy, curated Dubai fleet, and luxury mobility experience.",
      },
    ],
  }),
  component: AboutPage,
});

export function AboutPage() {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>("AED");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "About Us | Luxora Drive Dubai";
  }, []);

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      <main className="flex-1 w-full bg-black">
        <section className="w-full py-8 sm:py-14 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1440px] mx-auto space-y-8 sm:space-y-10">
            {/* Simple Breadcrumb */}
            <nav className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FFE600] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-[#FFE600] font-semibold">About Us</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-12">
              {/* Left Column: Simple, Responsive Content */}
              <div className="lg:col-span-7 space-y-6 sm:space-y-7 select-text break-words min-w-0">
                <div className="space-y-2 border-b border-neutral-800 pb-5">
                  <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight uppercase">
                    ABOUT <span className="text-[#FFE600]">US</span>
                  </h1>
                  <p className="text-sm sm:text-lg font-medium text-[#FFE600]">
                    Where Luxury Meets the Art of Driving.
                  </p>
                </div>

                <div className="space-y-3.5 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  <p>
                    At LUXORA DRIVE, we believe that every journey should be more than just reaching a destination — it
                    should be an experience worth remembering.
                  </p>
                  <p>
                    Born in the heart of Dubai, LUXORA DRIVE is dedicated to redefining luxury mobility through an
                    exclusive collection of premium SUVs, prestigious automobiles and extraordinary supercars. We bring
                    together sophistication, performance and comfort to create a driving experience that reflects your
                    lifestyle.
                  </p>
                  <p>
                    Whether you seek the commanding presence of a luxury SUV, the elegance of a prestigious vehicle or
                    the adrenaline of a world-class supercar, our carefully curated fleet offers something exceptional
                    for every occasion.
                  </p>
                </div>

                {/* OUR PHILOSOPHY */}
                <div className="space-y-2 pt-3 border-t border-neutral-800/80">
                  <h2 className="text-base sm:text-lg font-bold uppercase text-white tracking-wide">
                    OUR PHILOSOPHY
                  </h2>
                  <p className="text-xs sm:text-sm font-medium text-[#FFE600]">
                    Luxury is not simply about the car you drive. It is about how you feel throughout the journey.
                  </p>
                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    We believe in personalised attention, effortless convenience and service that respects your time.
                    From the moment you make an enquiry to the moment your vehicle is delivered, our focus remains on
                    making every interaction seamless and memorable.
                  </p>
                </div>

                {/* THE LUXORA EXPERIENCE */}
                <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
                  <h2 className="text-base sm:text-lg font-bold uppercase text-white tracking-wide">
                    THE LUXORA EXPERIENCE
                  </h2>
                  <ul className="space-y-2 text-xs sm:text-sm text-neutral-300 list-disc pl-5 marker:text-[#FFE600]">
                    <li>
                      <strong className="text-white">Exceptional Fleet:</strong> A curated selection of luxury cars,
                      premium SUVs and supercars.
                    </li>
                    <li>
                      <strong className="text-white">Personalised Service:</strong> Dedicated assistance tailored to
                      your requirements.
                    </li>
                    <li>
                      <strong className="text-white">Seamless Convenience:</strong> Convenient vehicle delivery and
                      pick-up across Dubai, subject to availability.
                    </li>
                    <li>
                      <strong className="text-white">Transparent Experience:</strong> Clear rental terms with no hidden
                      costs.
                    </li>
                    <li>
                      <strong className="text-white">Dedicated Support:</strong> Assistance available 24/7.
                    </li>
                  </ul>
                </div>

                {/* OUR PROMISE */}
                <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
                  <h2 className="text-base sm:text-lg font-bold uppercase text-white tracking-wide">
                    OUR PROMISE
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    At LUXORA DRIVE, we don’t just offer cars for rent. We create experiences defined by elegance,
                    freedom and distinction.
                  </p>
                  <p className="text-xs sm:text-sm text-neutral-200">
                    Because extraordinary journeys deserve an extraordinary drive.
                  </p>
                  <div className="pt-1">
                    <div className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                      LUXORA DRIVE
                    </div>
                    <div className="text-xs sm:text-sm text-[#FFE600]">Drive the Extraordinary.</div>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 bg-[#FFE600] hover:bg-yellow-400 text-black font-bold text-xs uppercase tracking-wider px-5 sm:px-6 py-3 transition-colors"
                  >
                    <span>Explore Our Fleet</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Layered Car Showcase (service_img_1 & service_img_2 front-and-back) */}
              <div className="lg:col-span-5 flex items-center justify-center w-full lg:sticky lg:top-28 min-w-0">
                <div className="relative w-full max-w-[340px] sm:max-w-[460px] lg:max-w-[540px] h-[240px] sm:h-[330px] lg:h-[400px] mx-auto overflow-hidden sm:overflow-visible flex items-center justify-center">
                  {/* Subtle Yellow Ambient Glow */}
                  <div className="absolute inset-8 bg-[#FFE600]/10 rounded-full blur-3xl pointer-events-none" />

                  {/* Back Layer Image (service_img_1) */}
                  <img
                    src={serviceImg1}
                    alt="LUXORA DRIVE Luxury SUV Fleet"
                    className="absolute right-0 sm:right-2 top-2 sm:top-4 w-[76%] sm:w-[78%] h-auto max-h-[180px] sm:max-h-[250px] lg:max-h-[290px] object-contain opacity-90 drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)] z-10 pointer-events-none select-none"
                  />

                  {/* Front Layer Image (service_img_2) */}
                  <img
                    src={serviceImg2}
                    alt="LUXORA DRIVE Supercar Collection"
                    className="absolute left-0 sm:left-2 bottom-2 sm:bottom-4 w-[80%] sm:w-[82%] h-auto max-h-[190px] sm:max-h-[260px] lg:max-h-[300px] object-contain drop-shadow-[0_24px_36px_rgba(0,0,0,0.95)] z-20 pointer-events-none select-none"
                  />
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

export default AboutPage;
