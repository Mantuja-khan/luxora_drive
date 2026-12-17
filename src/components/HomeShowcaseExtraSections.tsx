import { Link } from "@/lib/router";
import { CheckCircle2 } from "lucide-react";
import lamboEvoCoupe from "@/assets/lambo-eco-coupe.webp";
import dubaiSuvImg from "@/assets/dubai-suv.webp";
import porscheRedImg from "@/assets/porsche-red.png";

interface BrandLinkItem {
  label: string;
  slug: string;
}

const DARK_LEFT_COL_1: BrandLinkItem[] = [
  { label: "Lamborghini Rental in Dubai", slug: "lamborghini" },
  { label: "Rolls Royce Rental in Dubai", slug: "rolls-royce" },
  { label: "Nissan Rental in Dubai", slug: "nissan" },
  { label: "Ford Rental in Dubai", slug: "ford" },
  { label: "Dodge Challenger Rental in Dubai", slug: "dodge" },
  { label: "Cadillac Rental in Dubai", slug: "cadillac" },
];

const DARK_LEFT_COL_2: BrandLinkItem[] = [
  { label: "Ferrari Rental in Dubai", slug: "ferrari" },
  { label: "Range Rover Rental in Dubai", slug: "range-rover" },
  { label: "Chevrolet Rental in Dubai", slug: "chevrolet" },
  { label: "Maserati Rental in Dubai", slug: "maserati" },
  { label: "Porsche Rental in Dubai", slug: "porsche" },
];

const YELLOW_RIGHT_COL_1: BrandLinkItem[] = [
  { label: "GMC Rental in Dubai", slug: "gmc" },
  { label: "Mercedes Rental in Dubai", slug: "mercedes" },
  { label: "Jeep Rental in Dubai", slug: "jeep" },
  { label: "Lexus Rental in Dubai", slug: "lexus" },
  { label: "Mazda Rental in Dubai", slug: "mazda" },
  { label: "Ford Mustang Rental in Dubai", slug: "ford" },
];

const YELLOW_RIGHT_COL_2: BrandLinkItem[] = [
  { label: "Audi Rental in Dubai", slug: "audi" },
  { label: "BMW Rental in Dubai", slug: "bmw" },
  { label: "McLaren Rental in Dubai", slug: "mclaren" },
  { label: "Mini Cooper Rental in Dubai", slug: "mini-cooper" },
  { label: "Dodge Charger Rental in Dubai", slug: "dodge" },
];

const UAE_RESIDENT_DOCS = [
  "Valid UAE Driving License",
  "Emirates ID or UAE Resident Visa",
];

const TOURIST_DOCS = [
  "Valid Passport",
  "Valid Dubai or UAE Visit Visa",
  "Airport Entry Stamp May Be Asked",
  "Valid Home Country Driving License",
  "International Driving Permit (if your country is not on approved list)",
];

export function HomeShowcaseExtraSections() {
  return (
    <>
      {/* =====================================================================
          SECTION 1: All Your Favourite Exotic Cars And SUVs Available Under One Roof
          ===================================================================== */}
      <section className="w-full bg-[#0a0b0e] text-white border-t border-neutral-800/80 py-14 sm:py-20 px-4 sm:px-8 lg:px-12 relative z-20 overflow-hidden">
        <div className="w-full max-w-[1440px] mx-auto">
          <div className="text-center max-w-4xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold text-white tracking-tight leading-tight">
              All Your Favourite Exotic Cars And SUVs Available{" "}
              <span className="text-[#FFE600]">Under One Roof</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
              At Luxora Drive, we have one of the largest inventories of exotic supercars available all year. From
              American sportscars and SUVs to Japanese and European brands, we have them all available any day of the
              week. Whether you want an exotic vehicle for a family or business vacation or you need something more
              adrenaline rising, we have the perfect solution for you. Your favorite supercar or exclusive car is just
              a phone call away in the beautiful desert city.
            </p>
          </div>

          {/* Center Car Overlapping Split Dark & Yellow Roof Banner */}
          <div className="relative mt-6 sm:mt-8">
            {/* Overlapping Supercar */}
            <div className="relative z-20 flex justify-center -mb-10 sm:-mb-14 lg:-mb-16 pointer-events-none select-none">
              <img
                src={lamboEvoCoupe}
                alt="Luxora Drive Exotic Supercar"
                loading="lazy"
                decoding="async"
                className="w-[240px] sm:w-[360px] lg:w-[440px] h-auto object-contain drop-shadow-[0_22px_28px_rgba(0,0,0,0.85)]"
              />
            </div>

            {/* Split White Pencil (Left) + Bright Yellow (Right) Grid with Arrow Top Peaks on Small Screens */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-0 shadow-2xl">
              {/* Left Half: White Pencil Color */}
              <div className="under-roof-arrow-left bg-[#eceef2] text-neutral-900 px-5 sm:px-8 lg:px-10 pt-14 sm:pt-18 lg:pt-20 pb-8 sm:pb-10 border border-neutral-300/60 lg:border-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                  <ul className="space-y-2.5 text-xs sm:text-[13px] font-medium">
                    {DARK_LEFT_COL_1.map((item) => (
                      <li key={item.label}>
                        <Link
                          to="/brands/$brandSlug"
                          params={{ brandSlug: item.slug }}
                          className="inline-flex items-center gap-2 text-neutral-800 hover:text-black hover:underline transition-colors"
                        >
                          <span className="text-neutral-900 font-bold">→</span>
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <ul className="space-y-2.5 text-xs sm:text-[13px] font-medium">
                    {DARK_LEFT_COL_2.map((item) => (
                      <li key={item.label}>
                        <Link
                          to="/brands/$brandSlug"
                          params={{ brandSlug: item.slug }}
                          className="inline-flex items-center gap-2 text-neutral-800 hover:text-black hover:underline transition-colors"
                        >
                          <span className="text-neutral-900 font-bold">→</span>
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Half: Signature Yellow */}
              <div className="under-roof-arrow-right bg-[#FFE600] text-neutral-950 px-5 sm:px-8 lg:px-10 pt-11 sm:pt-14 lg:pt-20 pb-8 sm:pb-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                  <ul className="space-y-2.5 text-xs sm:text-[13px] font-medium">
                    {YELLOW_RIGHT_COL_1.map((item) => (
                      <li key={item.label}>
                        <Link
                          to="/brands/$brandSlug"
                          params={{ brandSlug: item.slug }}
                          className="inline-flex items-center gap-2 text-neutral-950 hover:underline transition-all"
                        >
                          <span className="font-bold">→</span>
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <ul className="space-y-2.5 text-xs sm:text-[13px] font-medium">
                    {YELLOW_RIGHT_COL_2.map((item) => (
                      <li key={item.label}>
                        <Link
                          to="/brands/$brandSlug"
                          params={{ brandSlug: item.slug }}
                          className="inline-flex items-center gap-2 text-neutral-950 hover:underline transition-all"
                        >
                          <span className="font-bold">→</span>
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: Documents Required To Rent A Car In Dubai
          ===================================================================== */}
      <section className="w-full bg-[#07080b] text-white border-t border-neutral-800/80 py-14 sm:py-20 px-4 sm:px-8 lg:px-12 relative z-20 overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto space-y-10 sm:space-y-12">
          <div className="text-center max-w-4xl mx-auto space-y-4">
            <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold text-white tracking-tight leading-tight">
              Documents Required To Rent A Car In{" "}
              <span className="text-[#FFE600]">Dubai</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
              For the best touring experience in Dubai and around the UAE, car rental is the best option. Public
              transport and other options will not allow you to enjoy all the attractions here in the desert city.
              Also, Luxora Drive offers tourists and also locals in the city to rent their favourite sports cars, SUVs
              and luxury cars for all kinds of requirements. Documents required for renting a car in Dubai are as
              follows:
            </p>
          </div>

          {/* 3-Column Requirements Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Card: UAE Residents */}
            <div className="lg:col-span-4 bg-[#12141c] border border-neutral-800 rounded-xl p-5 sm:p-6 shadow-2xl flex flex-col justify-between gap-6">
              <div>
                <div className="bg-[#FFE600] text-black font-bold text-sm sm:text-base px-4 py-2.5 rounded-lg mb-5">
                  Documents Required for UAE Residents
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-neutral-200">
                  {UAE_RESIDENT_DOCS.map((doc) => (
                    <li key={doc} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#FFE600] shrink-0 mt-0.5" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end pt-2">
                <img
                  src={dubaiSuvImg}
                  alt="UAE Resident SUV Rental"
                  loading="lazy"
                  decoding="async"
                  className="w-40 sm:w-48 h-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.7)]"
                />
              </div>
            </div>

            {/* Center Info Column */}
            <div className="lg:col-span-4 flex items-center justify-center px-2 sm:px-4">
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed text-center max-w-md font-normal">
                Tourists from more than 50 countries, including the GCC, USA, UK, Canada and most of Europe, can rent a
                car with their home country licence, without an International Driving Permit. Tourists from other
                countries need an International Driving Permit together with their home country licence.
              </p>
            </div>

            {/* Right Card: Tourists in Dubai */}
            <div className="lg:col-span-4 bg-[#12141c] border border-neutral-800 rounded-xl p-5 sm:p-6 shadow-2xl flex flex-col justify-between gap-4">
              <div>
                <div className="bg-[#FFE600] text-black font-bold text-sm sm:text-base px-4 py-2.5 rounded-lg mb-5">
                  Documents Required for Tourists in Dubai
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-neutral-200">
                  {TOURIST_DOCS.map((doc) => (
                    <li key={doc} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#FFE600] shrink-0 mt-0.5" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end pt-1">
                <img
                  src={porscheRedImg}
                  alt="Tourist Luxury Car Rental Dubai"
                  loading="lazy"
                  decoding="async"
                  className="w-36 sm:w-44 h-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.7)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
