import { useEffect, useRef } from "react";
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

interface CustomerReviewItem {
  name: string;
  quote: string;
}

const REVIEWS_ROW_1_LTR: CustomerReviewItem[] = [
  {
    name: "Liam Carter",
    quote:
      "Booked a Lamborghini Huracan EVO for my Dubai weekend — spotless car, delivered right to my hotel lobby in 25 minutes. Truly unforgettable!",
  },
  {
    name: "Aarav Mehta",
    quote:
      "Transparent pricing with zero hidden fees. The Luxora Drive team handled everything smoothly from airport pickup to final drop-off.",
  },
  {
    name: "Khalid Al Mansoor",
    quote:
      "Rented the Mercedes G63 Maybach Edition for a family trip. Immaculate interior, super responsive concierge, and 24/7 WhatsApp support.",
  },
  {
    name: "Sofia Laurent",
    quote:
      "My first time renting an exotic car in Dubai and Luxora Drive made it effortless. The Ferrari F8 Spider was in showroom condition!",
  },
  {
    name: "Daniel Brooks",
    quote:
      "Best supercar rental desk in Al Barsha. Quick document verification and fast delivery right to Dubai Marina without any hassle.",
  },
  {
    name: "Rohan Kapoor",
    quote:
      "Took a Range Rover Autobiography for a 5-day business visit. Punctual handover, great monthly/weekly rate, and genuine hospitality.",
  },
  {
    name: "Elena Rossi",
    quote:
      "Everything looked just as promised on the website. No surprises, friendly staff, and an amazing McLaren 765LT driving experience.",
  },
  {
    name: "Marcus Vance",
    quote:
      "I always use Luxora Drive whenever I fly into Dubai. Clean fleet, fair rates, and instant replies even late at night.",
  },
  {
    name: "Tariq Al Hashimi",
    quote:
      "Professional service from start to finish. Their Lease to Own guidance was also super clear and tailored to what I needed.",
  },
  {
    name: "Chloe Bennett",
    quote:
      "Drove a Tiffany Lamborghini along JBR — pure perfection! Huge thanks to the concierge team for making our anniversary special.",
  },
];

const REVIEWS_ROW_2_RTL: CustomerReviewItem[] = [
  {
    name: "Noah Sterling",
    quote:
      "Top-notch VIP experience. Ordered a Rolls-Royce for a corporate event and the vehicle arrived spotless ahead of schedule.",
  },
  {
    name: "Zoya Siddiqui",
    quote:
      "Loved how easy the no-deposit option and airport pickup were. I will definitely rent from Luxora Drive on my next UAE holiday.",
  },
  {
    name: "Faisal Al Nuaimi",
    quote:
      "Fantastic fleet variety under one roof. Tried both their Porsche GT3 RS and custom Patrol — both performed flawlessly.",
  },
  {
    name: "Lucas Meyer",
    quote:
      "Clear terms, honest pricing, and super clean cars. Easily the most reliable luxury car rental service I have tried in Dubai.",
  },
  {
    name: "Hannah Kim",
    quote:
      "Booked online via WhatsApp in under ten minutes. Smooth paperwork for tourists and zero waiting time at hotel handover.",
  },
  {
    name: "Vikram Oberoi",
    quote:
      "Used their monthly business rental plan during our conference week. Flexible billing and incredible vehicle condition.",
  },
  {
    name: "Amira Al Zaabi",
    quote:
      "Luxury from start to finish. Every detail was taken care of and our custom SUV was pristine inside and out.",
  },
  {
    name: "Oliver Grant",
    quote:
      "Brilliant customer care! Answered every question quickly and helped me pick the right supercar for my Palm Jumeirah stay.",
  },
  {
    name: "Nadia Mansour",
    quote:
      "Unbeatable supercar selection and great flash deals. Every interaction with the Luxora Drive team felt genuinely first-class.",
  },
  {
    name: "Ethan Ross",
    quote:
      "Picked up a Corvette and cruised Sheikh Zayed Road — zero hidden costs, rapid return process, and friendly 24/7 support.",
  },
];

function ReviewQuoteCard({ review }: { review: CustomerReviewItem }) {
  return (
    <div
      style={{
        background:
          "linear-gradient(135deg, #141720 0%, #141720 45%, #FFE600 45.3%, #FFE600 100%)",
        transform: "translateZ(0)",
        backfaceVisibility: "hidden",
      }}
      className="relative w-[300px] sm:w-[350px] h-[250px] shrink-0 border border-neutral-800 p-4 sm:p-5 overflow-hidden shadow-lg select-none flex items-center justify-center"
    >
      {/* Thin framed border inside card */}
      <div
        className="pointer-events-none absolute inset-2.5 border border-[#FFE600]/60 z-0"
        aria-hidden="true"
      />

      {/* Crisp Floating Review Box */}
      <div className="relative z-10 w-full h-[196px] bg-white text-neutral-900 px-4 py-4 shadow-md flex flex-col justify-between">
        {/* Large Double Quote Mark */}
        <div
          className="text-2xl sm:text-3xl font-black leading-none text-neutral-900 select-none"
          aria-hidden="true"
        >
          &ldquo;&ldquo;
        </div>

        <p className="text-xs sm:text-[13px] text-neutral-800 leading-relaxed text-center font-normal px-1 line-clamp-4">
          &ldquo;{review.quote}&rdquo;
        </p>

        <div className="pt-2 text-center space-y-0.5">
          <div className="text-amber-500 text-xs tracking-widest" aria-label="5 out of 5 stars">
            ★★★★★
          </div>
          <div className="text-xs sm:text-[13px] font-semibold text-neutral-900">
            ~ {review.name}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewMarqueeRow({
  reviews,
  direction,
  keyPrefix,
}: {
  reviews: CustomerReviewItem[];
  direction: "ltr" | "rtl";
  keyPrefix: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<{
    offset: number;
    initialized: boolean;
    dragging: boolean;
    lastX: number;
  }>({
    offset: 0,
    initialized: false,
    dragging: false,
    lastX: 0,
  });

  useEffect(() => {
    let rafId = 0;
    let prevTime = performance.now();
    const speedPxPerSec = 48;

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0, (now - prevTime) / 1000));
      prevTime = now;

      const el = trackRef.current;
      if (el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          const st = stateRef.current;
          if (!st.initialized) {
            st.offset = direction === "ltr" ? -halfWidth : 0;
            st.initialized = true;
          }

          if (!st.dragging) {
            st.offset += (direction === "ltr" ? 1 : -1) * speedPxPerSec * dt;
          }

          // Wrap cleanly within [-halfWidth, 0)
          while (st.offset >= 0) st.offset -= halfWidth;
          while (st.offset < -halfWidth) st.offset += halfWidth;

          el.style.transform = `translate3d(${st.offset.toFixed(2)}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [direction]);

  return (
    <div
      className="w-full overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y select-none"
      onPointerDown={(e) => {
        stateRef.current.dragging = true;
        stateRef.current.lastX = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!stateRef.current.dragging) return;
        const dx = e.clientX - stateRef.current.lastX;
        stateRef.current.lastX = e.clientX;
        stateRef.current.offset += dx;
      }}
      onPointerUp={() => {
        stateRef.current.dragging = false;
      }}
      onPointerCancel={() => {
        stateRef.current.dragging = false;
      }}
      onPointerLeave={() => {
        stateRef.current.dragging = false;
      }}
    >
      <div
        ref={trackRef}
        className="flex gap-5 pr-5 w-max will-change-transform"
      >
        {[...reviews, ...reviews].map((rev, idx) => (
          <ReviewQuoteCard key={`${keyPrefix}-${rev.name}-${idx}`} review={rev} />
        ))}
      </div>
    </div>
  );
}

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

          {/* 3-Column Requirements Grid (compact cards matching center block size, straight sharp corners) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Card: UAE Residents */}
            <div className="lg:col-span-4 bg-[#12141c] border border-neutral-800 rounded-none p-4 sm:p-5 shadow-2xl">
              <div className="bg-[#FFE600] text-black font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-none mb-4">
                Documents Required for UAE Residents
              </div>
              <div className="flex items-end justify-between gap-3">
                <ul className="space-y-2.5 text-xs sm:text-[13px] text-neutral-200">
                  {UAE_RESIDENT_DOCS.map((doc) => (
                    <li key={doc} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FFE600] shrink-0 mt-0.5" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
                <img
                  src={dubaiSuvImg}
                  alt="UAE Resident SUV Rental"
                  loading="lazy"
                  decoding="async"
                  className="w-24 sm:w-28 h-auto object-contain shrink-0 drop-shadow-[0_8px_14px_rgba(0,0,0,0.7)]"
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
            <div className="lg:col-span-4 bg-[#12141c] border border-neutral-800 rounded-none p-4 sm:p-5 shadow-2xl">
              <div className="bg-[#FFE600] text-black font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-none mb-4">
                Documents Required for Tourists in Dubai
              </div>
              <div className="flex items-end justify-between gap-3">
                <ul className="space-y-2 text-xs sm:text-[13px] text-neutral-200">
                  {TOURIST_DOCS.map((doc) => (
                    <li key={doc} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FFE600] shrink-0 mt-0.5" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
                <img
                  src={porscheRedImg}
                  alt="Tourist Luxury Car Rental Dubai"
                  loading="lazy"
                  decoding="async"
                  className="w-24 sm:w-28 h-auto object-contain shrink-0 drop-shadow-[0_8px_14px_rgba(0,0,0,0.7)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: CUSTOMER REVIEWS (2 Rows x 10 Reviews, Continuous Opposite Marquee)
          ===================================================================== */}
      <section className="w-full bg-[#0a0b0e] text-white border-t border-neutral-800/80 py-14 sm:py-20 relative z-20 overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 mb-10 text-center space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FFE600] block">
            VERIFIED CLIENT TESTIMONIALS
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold text-white tracking-tight leading-tight">
            What Our <span className="text-[#FFE600]">Customers Say</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl mx-auto font-normal">
            Trusted by tourists, executives, and supercar enthusiasts across Dubai &amp; the UAE.
          </p>
        </div>

        <div className="space-y-6">
          {/* Row 1: 10 Reviews moving continuously Left to Right */}
          <ReviewMarqueeRow
            reviews={REVIEWS_ROW_1_LTR}
            direction="ltr"
            keyPrefix="ltr"
          />

          {/* Row 2: 10 Reviews moving continuously Right to Left */}
          <ReviewMarqueeRow
            reviews={REVIEWS_ROW_2_RTL}
            direction="rtl"
            keyPrefix="rtl"
          />
        </div>
      </section>
    </>
  );
}
