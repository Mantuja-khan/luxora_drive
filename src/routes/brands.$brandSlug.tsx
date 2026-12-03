import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Phone,
  Zap,
  ChevronRight,
  ChevronDown,
  Check,
  Menu,
  X,
  Shield,
  Sparkles,
  Clock,
  Car,
  Headphones,
  Key,
  CheckCircle2,
  Calendar,
  Play,
} from "lucide-react";
import {
  getCarsForBrand,
  getBrandBySlug,
  allCarBrands,
  ALL_CATEGORIES,
  categoryNameToSlug,
  type ProductCar,
} from "@/data/cars";
import { getCarsServerFn, getBrandsServerFn, hydrateCarsByIds, hasFullCarsInMemorySync } from "@/lib/cars-api";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  CURRENCIES,
  type CurrencyCode,
  type CurrencyConfig,
  useSyncedCurrency,
  usePriceFilter,
  matchesPriceFilter,
} from "@/lib/price-filter";
import { ActivePriceFilterBanner } from "@/components/layout/PriceFilterControl";
import { isFlashDealActiveNow, getFlashRemainingSeconds, formatFlashHoursTimer } from "@/lib/flash-sale";

export const Route = createFileRoute("/brands/$brandSlug")({
  head: ({ params }) => {
    const brand = getBrandBySlug(params.brandSlug);
    const title = `${brand.name} Rental Dubai | Luxora Drive`;
    return {
      meta: [
        { title },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content: `Rent a ${brand.name} in Dubai. Luxury, sports, and exotic models with instant delivery and zero hassle.`,
        },
      ],
    };
  },
  component: BrandDetailPage,
});

const currencies: CurrencyConfig[] = CURRENCIES;

const categoryDropdownCol1 = [
  "Rent Supercars",
  "Rent Luxury",
  "Rent SUV",
  "Rent 7 Seater",
  "Weekly Car Rental",
  "Long Term Car Rental",
  "Airport Car Rental",
  "Rent Electric",
  "Rent Convertible",
  "Wedding Car Rental",
  "Lease To Own",
];

const categoryDropdownCol2 = [
  "Rent Monthly",
  "Rent Sports",
  "Rent Modified",
  "Rent Economy Car",
  "Daily Car Rental",
  "Rent Muscle Car",
  "Business Car Rental",
  "Luxury Van Rental",
  "Car With Driver",
  "Patrol Experts",
];

const dubaiLocations = [
  { id: "al-barsha", name: "Al Barsha" },
];

function BrandDetailPage() {
  const { brandSlug = "" } = useParams({ from: "/brands/$brandSlug" });
  const navigate = useNavigate();

  // Currency & Global Price Filter State
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency();
  const { priceFilter, isActive: isPriceFilterOn, rangeLabel: priceFilterLabel, clearFilter: clearPriceFilter } = usePriceFilter();
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isLocationsDropdownOpen, setIsLocationsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Inquiry Modal State
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [inquiryCarName, setInquiryCarName] = useState<string>("");
  const [inquirySuccess, setInquirySuccess] = useState(false);

  // Multi-image indices for card carousels & real-time flash countdown tick
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Brand Info, Switcher Tabs & Cars with Backend Synchronization
  const [brandsTabs, setBrandsTabs] = useState(allCarBrands);
  const [brand, setBrand] = useState(() => getBrandBySlug(brandSlug));
  const [cars, setCars] = useState<ProductCar[]>([]);
  const [isLoadingCars, setIsLoadingCars] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    let revealTimer: ReturnType<typeof setTimeout> | null = null;
    const startedAt = Date.now();
    const norm = (brandSlug || "").toLowerCase().trim();
    const initialBrand = getBrandBySlug(brandSlug);
    setBrand(initialBrand);
    setCars([]);
    setIsLoadingCars(true);

    Promise.all([
      getBrandsServerFn().catch(() => []),
      getCarsServerFn().catch(() => [])
    ]).then(([serverBrands, serverCars]) => {
      if (!isMounted) return;
      let resolvedBrandName = initialBrand.name;

      if (serverBrands && serverBrands.length > 0) {
        try { localStorage.setItem("luxora_admin_brands", JSON.stringify(serverBrands)); } catch {}
        setBrandsTabs(
          serverBrands.map((b: any) => ({
            id: b.slug || b.id,
            name: (b.name || "").toUpperCase(),
            count: b.carsCount ? `${b.carsCount} CARS` : "AVAILABLE",
            logo: b.logo || b.image
          }))
        );

        const found = serverBrands.find((b: any) => {
          const bSlug = (b.slug || "").toLowerCase().trim();
          const bId = (b.id || "").toLowerCase().trim();
          const bName = (b.name || "").toLowerCase().trim();
          const bNameSlug = bName.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
          return (
            bSlug === norm ||
            bId === norm ||
            bName === norm ||
            bNameSlug === norm ||
            bSlug.includes(norm) ||
            norm.includes(bSlug)
          );
        });
        if (found) {
          resolvedBrandName = found.name;
          setBrand({
            id: found.slug || found.id,
            name: found.name,
            headline: found.headline || `${found.name} Rental Dubai`,
            description: found.description || initialBrand.description,
            heroTag: found.heroTag || `OFFICIAL DUBAI ${found.name.toUpperCase()} FLEET`,
            carsCount: found.carsCount,
            logo: found.logo || found.image,
            image: found.image || found.logo
          } as any);
        }
      }

      if (serverCars && serverCars.length > 0) {
        const converted: ProductCar[] = serverCars.map((c) => ({
          id: c.id,
          name: c.name,
          brand: c.brand,
          model: c.name,
          badge: c.brand?.toUpperCase(),
          category: c.category,
          tagline: c.description?.slice(0, 45) || "",
          description: c.description || "",
          images: c.images && c.images.length > 0 ? c.images : [c.images?.[0] || ""],
          dailyRate: c.dailyRate,
          originalDailyRate: c.originalDailyRate || c.dailyRate,
          weeklyRate: c.weeklyRate || c.dailyRate * 6,
          monthlyRate: c.monthlyRate || c.dailyRate * 22,
          originalMonthlyRate: c.originalMonthlyRate || c.dailyRate * 30,
          securityDeposit: 2000,
          minAge: 21,
          includedMileage: "250 km / day",
          location: c.location || "Dubai",
          themeColor: "#FFE600",
          specs: {
            engine: c.specs?.engine || "Twin-Turbo",
            power: c.specs?.power || "600 HP",
            speed: c.specs?.speed || "320 km/h",
            accel: c.specs?.accel || "3.2s",
            gear: c.specs?.gear || "Automatic",
            weight: c.specs?.weight || "1,500 kg",
            seats: 2
          },
          customSpecs: c.customSpecs,
          practicalSpecs: {
            doors: 2,
            passengers: 2,
            gear: "Automatic",
            luggages: 2,
            carType: c.category
          },
          features: c.features || [],
          featureGroups: c.featureGroups,
          flashSale: {
            active: Boolean(c.flashSale?.active),
            discountPercent: c.flashSale?.discountPercent || 0,
            dealPrice: c.flashSale?.dealPrice || c.dailyRate,
            badgeText: c.flashSale?.badgeText || "SPECIAL OFFER",
            ...(c.flashSale?.endsAt ? { endsAt: String(c.flashSale.endsAt) } : {})
          },
          featuredOnHome: c.featuredOnHome !== false
        }));

        const targetName = (resolvedBrandName || "").toLowerCase().trim();
        const targetSlug = targetName.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

        const matchedFromDb = converted.filter((c) => {
          const b = (c.brand || "").toLowerCase().trim();
          const bSlug = b.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
          const n = (c.name || "").toLowerCase().trim();
          return (
            b === norm ||
            bSlug === norm ||
            b === targetName ||
            bSlug === targetSlug ||
            (b.length > 1 && (b.includes(norm) || norm.includes(b) || b.includes(targetName) || targetName.includes(b))) ||
            n.includes(norm) ||
            (norm === "mercedes" && (b.includes("mercedes") || n.includes("g63"))) ||
            (norm === "lamborghini" && (b.includes("lambo") || n.includes("huracan"))) ||
            (norm === "porsche" && (b.includes("porsche") || n.includes("911"))) ||
            (norm === "ferrari" && (b.includes("ferrari") || n.includes("f8"))) ||
            (norm === "nissan" && (b.includes("nissan") || n.includes("patrol"))) ||
            (norm === "range-rover" && (b.includes("rover") || n.includes("defender")))
          );
        });

        setCars(matchedFromDb);

        // Progressive multi-image hydration for matched brand vehicles
        hydrateCarsByIds(
          matchedFromDb.map((m) => m.id),
          (fullDoc) => {
            if (!fullDoc?.id || !Array.isArray(fullDoc.images) || fullDoc.images.length <= 1) return;
            const targetId = fullDoc.id.toLowerCase();
            setCars((prev) =>
              prev.map((c) =>
                c.id.toLowerCase() === targetId && fullDoc.images.length > c.images.length
                  ? { ...c, images: fullDoc.images }
                  : c
              )
            );
          }
        ).catch(() => {});
      } else {
        setCars([]);
      }
    }).finally(() => {
      if (!isMounted) return;
      const elapsed = Date.now() - startedAt;
      const remainingWait = Math.max(0, 240 - elapsed);
      revealTimer = setTimeout(() => {
        if (isMounted) setIsLoadingCars(false);
      }, remainingWait);
    });
    return () => {
      isMounted = false;
      if (revealTimer) clearTimeout(revealTimer);
    };
  }, [brandSlug]);

  const filteredCars = useMemo(() => {
    return cars.filter((car) => matchesPriceFilter(car.dailyRate, priceFilter));
  }, [cars, priceFilter]);

  const currentCurrencyConfig = useMemo(
    () => currencies.find((c) => c.code === selectedCurrency) ?? currencies[0]!,
    [selectedCurrency]
  );

  const formatPrice = useCallback(
    (aedAmount: number): string => {
      if (!aedAmount) return `${currentCurrencyConfig.symbol}0`;
      const converted = Math.round(aedAmount * currentCurrencyConfig.rate);
      return `${currentCurrencyConfig.symbol}${converted.toLocaleString()}`;
    },
    [currentCurrencyConfig]
  );

  const handleCardPrevImage = (id: string, len: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCardImageIndices((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) > 0 ? (prev[id] ?? 0) - 1 : len - 1,
    }));
  };

  const handleCardNextImage = (id: string, len: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCardImageIndices((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) < len - 1 ? (prev[id] ?? 0) + 1 : 0,
    }));
  };
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (brand?.name) {
      document.title = `${brand.name} Rental Dubai | Luxora Drive`;
    }
  }, [brandSlug, brand?.name]);

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      {/* =========================================================================
          CARS GRID FOR THIS BRAND
          ========================================================================= */}
      <section className="w-full bg-[#07080b] py-8 sm:py-12 px-2.5 sm:px-5 lg:px-8 relative z-20">
        <div className="w-full max-w-[1860px] mx-auto space-y-6">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-neutral-400 flex-wrap">
            <Link to="/" className="hover:text-[#FFE600] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-neutral-400">Brands</span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-[#FFE600] font-bold">{brand.name}</span>
          </nav>

          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-3">
              {((brand as any)?.logo || (brand as any)?.image || allCarBrands.find((b) => b.id.toLowerCase() === (brandSlug || "").toLowerCase())?.logo) && (
                <img
                  src={(brand as any)?.logo || (brand as any)?.image || allCarBrands.find((b) => b.id.toLowerCase() === (brandSlug || "").toLowerCase())?.logo}
                  alt={brand.name}
                  className="w-7 h-7 sm:w-9 sm:h-9 object-contain shrink-0"
                />
              )}
              <h1 className="text-xl sm:text-2xl font-black text-white font-cinzel uppercase">
                {brand.name} <span className="text-[#FFE600]">FLEET</span>
              </h1>
            </div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
              {isLoadingCars
                ? "Loading Vehicles..."
                : isPriceFilterOn
                ? `Showing ${filteredCars.length} of ${cars.length} Vehicles`
                : `Showing ${filteredCars.length} Vehicles`}
            </span>
          </div>

          {isPriceFilterOn && (
            <ActivePriceFilterBanner
              rangeLabel={priceFilterLabel}
              onClear={clearPriceFilter}
              totalBeforeFilter={cars.length}
              filteredCount={filteredCars.length}
            />
          )}

          {/* Skeleton Loading Grid OR Empty State OR 4-Columns Grid */}
          {isLoadingCars && cars.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {Array.from({ length: 4 }).map((_, skIdx) => (
                <div
                  key={`brand-skeleton-${skIdx}`}
                  className="bg-[#0f1118] border border-neutral-800 rounded-none overflow-hidden flex flex-col justify-between shadow-md"
                >
                  <div className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-neutral-800/70 animate-pulse">
                    <div className="absolute right-3 top-3 w-8 h-8 rounded-full bg-neutral-700/80" />
                    <div className="absolute bottom-3 inset-x-0 flex justify-center items-center gap-1.5">
                      <span className="w-5 h-2 bg-neutral-600/80" />
                      <span className="w-2 h-2 bg-neutral-700/80" />
                      <span className="w-2 h-2 bg-neutral-700/80" />
                    </div>
                  </div>
                  <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="h-3 w-24 bg-neutral-800 animate-pulse" />
                      <div className="h-5 w-3/4 bg-neutral-700/80 animate-pulse" />
                    </div>
                    <div className="space-y-2 pt-0.5">
                      <div className="flex items-center justify-between">
                        <div className="h-4 w-28 bg-neutral-700/80 animate-pulse" />
                        <div className="h-3 w-16 bg-neutral-800 animate-pulse" />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="h-4 w-32 bg-neutral-800 animate-pulse" />
                        <div className="h-3 w-16 bg-neutral-800 animate-pulse" />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 pt-0.5">
                      <div className="h-3 w-20 bg-neutral-800 animate-pulse" />
                      <div className="h-3 w-28 bg-neutral-800 animate-pulse" />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <div className="h-9 bg-emerald-950/50 border border-emerald-900/40 animate-pulse" />
                      <div className="h-9 bg-[#FFE600]/20 border border-[#FFE600]/30 animate-pulse" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : cars.length === 0 ? (
            <div className="w-full py-16 px-6 text-center bg-[#0d0f17] border border-neutral-800 rounded-none shadow-xl my-4">
              <div className="w-16 h-16 mx-auto mb-4 rounded-none bg-[#141622] border border-neutral-700 flex items-center justify-center text-[#FFE600]">
                <Car className="w-8 h-8 text-[#FFE600]" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white font-cinzel uppercase tracking-wide mb-2">
                No Vehicles Currently in {brand.name} Fleet
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-lg mx-auto mb-6 leading-relaxed">
                We are actively updating our {brand.name} collection in Dubai. Our 24/7 VIP concierge can source and deliver any custom {brand.name} or luxury model directly to your hotel or residence within 30 minutes.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/"
                  className="px-6 py-3 bg-[#FFE600] text-black font-extrabold text-xs uppercase tracking-wider hover:bg-yellow-400 transition-colors shadow-md rounded-none cursor-pointer"
                >
                  Explore All Available Fleet
                </Link>
                <a
                  href={`https://wa.me/?text=Hello%20Luxora%20Drive%2C%20I%20am%20inquiring%20about%20${encodeURIComponent(brand.name)}%20vehicles`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 bg-[#1E7E34] hover:bg-[#186429] text-white font-extrabold text-xs uppercase tracking-wider transition-colors shadow-md rounded-none flex items-center gap-2 cursor-pointer"
                >
                  <span>WhatsApp VIP Concierge</span>
                </a>
              </div>
            </div>
          ) : filteredCars.length === 0 ? (
            <div className="w-full py-16 px-6 text-center bg-[#0d0f17] border border-neutral-800 rounded-none shadow-xl my-4">
              <div className="w-16 h-16 mx-auto mb-4 rounded-none bg-[#141622] border border-neutral-700 flex items-center justify-center text-[#FFE600]">
                <Car className="w-8 h-8 text-[#FFE600]" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white font-cinzel uppercase tracking-wide mb-2">
                No {brand.name} Vehicles in {priceFilterLabel}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-lg mx-auto mb-6 leading-relaxed">
                We have {cars.length} {brand.name} {cars.length === 1 ? "vehicle" : "vehicles"} available outside this price range. Remove the filter to view the full {brand.name} fleet.
              </p>
              <button
                type="button"
                onClick={clearPriceFilter}
                className="px-6 py-3 bg-[#FFE600] text-black font-extrabold text-xs uppercase tracking-wider hover:bg-yellow-400 transition-colors shadow-md rounded-none cursor-pointer"
              >
                Remove Price Filter &amp; Show All ({cars.length})
              </button>
            </div>
          ) : (
            /* 4-Columns Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredCars.map((card) => {
              const isFlash = isFlashDealActiveNow(
                card.flashSale ?? { active: Boolean((card as any).isFlashSale) },
                nowTick
              );
              const flashRemSec = isFlash ? getFlashRemainingSeconds(card.flashSale?.endsAt, nowTick) : null;
              const cardImageIndex = cardImageIndices[card.id] || 0;
              const cardImgs = card.images && card.images.length > 0 ? card.images : [luxoraLogoWhite];

              const dailyPct =
                card.originalDailyRate > card.dailyRate
                  ? `${Math.round(((card.originalDailyRate - card.dailyRate) / card.originalDailyRate) * 100)}%`
                  : "25%";

              const monthlyOriginalRate = card.originalMonthlyRate || Math.round(card.originalDailyRate * 30 * 0.8);
              const monthlyPct =
                monthlyOriginalRate > card.monthlyRate
                  ? `${Math.round(((monthlyOriginalRate - card.monthlyRate) / monthlyOriginalRate) * 100)}%`
                  : "38%";

              return (
                <div
                  key={card.id}
                  onClick={() => navigate({ to: "/cars/$carId", params: { carId: card.id } })}
                  className={`rounded-none transition-all duration-300 overflow-hidden flex flex-col justify-between group relative cursor-pointer ${
                    isFlash
                      ? "bg-[#131b2e] border-2 border-[#22396F] shadow-lg shadow-[#22396F]/25 hover:shadow-2xl text-white"
                      : "bg-[#0f1118] border border-neutral-800 shadow-md hover:border-[#FFE600]/40 hover:shadow-xl text-white"
                  }`}
                >
                  {/* Flash Sale Top Ribbon Badge */}
                  {isFlash && (
                    <div className="absolute top-0 left-0 z-30 bg-[#22396F] text-white font-black text-[10px] tracking-widest uppercase px-3 py-1 flex items-center gap-2 shadow-md rounded-none">
                      <Zap className="w-3.5 h-3.5 fill-[#FFE600] text-[#FFE600] animate-bounce shrink-0" />
                      <span>{card.flashSale?.badgeText || (card as any).flashSaleBadge || "FLASH SALE SPECIAL OFFER"}</span>
                      {flashRemSec !== null && (
                        <span className="font-mono text-[10px] bg-black/50 px-1.5 py-0.5 text-[#FFE600] border border-white/20">
                          {formatFlashHoursTimer(flashRemSec)}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Car Preview Box with multi-image slider (Auto-fit full car without cropping) */}
                  <div
                    className={`relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 overflow-hidden cursor-grab active:cursor-grabbing select-none rounded-none ${
                      isFlash ? "bg-[#0c1220]" : "bg-[#0a0c12]"
                    }`}
                  >
                    {/* Left & Right Chevrons */}
                    <button
                      type="button"
                      onClick={(e) => handleCardPrevImage(card.id, cardImgs.length, e)}
                      aria-label="Previous view"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 font-black text-2xl leading-none text-white hover:text-[#FFE600] hover:scale-125 active:scale-95 cursor-pointer z-20 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] transition-transform"
                    >
                      &lt;
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleCardNextImage(card.id, cardImgs.length, e)}
                      aria-label="Next view"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 font-black text-2xl leading-none text-white hover:text-[#FFE600] hover:scale-125 active:scale-95 cursor-pointer z-20 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] transition-transform"
                    >
                      &gt;
                    </button>

                    {/* Brand Logo in bottom-left */}
                    <div className="absolute left-3 bottom-2.5 z-20 pointer-events-none opacity-85">
                      <div className="w-6 h-6 rounded-none border border-white/25 text-neutral-200 bg-black/50 flex items-center justify-center text-[11px] font-bold">
                        {card.name.includes("Mercedes") ? "⨂" : "⚡"}
                      </div>
                    </div>

                    {/* Carousel Pagination Dots */}
                    <div className="absolute bottom-3 inset-x-0 flex justify-center items-center gap-1.5 z-20 pointer-events-none">
                      {cardImgs.map((_, dotIdx) => {
                        const isCurrent = (cardImageIndex % cardImgs.length) === dotIdx;
                        return isCurrent ? (
                          <span key={dotIdx} className="w-5 h-2 rounded-none bg-[#FFE600] shadow" />
                        ) : (
                          <span
                            key={dotIdx}
                            className="w-2 h-2 rounded-none bg-white/60"
                          />
                        );
                      })}
                    </div>

                    {/* Call Now Button at top-right corner */}
                    <a
                      href="tel:9953255154"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-3 top-3 w-8 h-8 rounded-full bg-[#FFE600] hover:bg-[#ffd900] text-black flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-110 active:scale-95 z-20 animate-pulse"
                      title="Call Now"
                    >
                      <Phone className="w-4 h-4 fill-black" />
                    </a>

                    {/* Car Image auto-adjusted so full car shows clearly without cutting */}
                    <img
                      src={cardImgs[cardImageIndex] || cardImgs[0]}
                      alt={`${card.name} - View ${cardImageIndex + 1}`}
                      loading="lazy"
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-contain object-center block p-2 sm:p-2.5 transition-opacity duration-200 select-none pointer-events-none z-10"
                      key={`${card.id}-${cardImageIndex}`}
                    />
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between rounded-none text-white">
                    <div>
                      <span className="text-[11px] font-medium block uppercase text-neutral-400">
                        {card.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-black font-cinzel leading-tight mt-0.5 text-white line-clamp-1">
                        {card.name}
                      </h3>
                    </div>

                    {/* Price Rows (Adjusted Font Sizes) */}
                    <div className="space-y-1 pt-0.5">
                      {/* Daily Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm sm:text-base font-black leading-none text-white">
                            {formatPrice(card.dailyRate)}
                          </span>
                          <span className="text-[10px] sm:text-xs font-normal text-neutral-400">
                            / Day
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                          <span className="text-neutral-500 line-through">
                            {formatPrice(card.originalDailyRate)}
                          </span>
                          <span className="font-bold text-[#FFE600]">
                            {card.dailyDiscount || dailyPct}
                          </span>
                        </div>
                      </div>

                      {/* Monthly Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-xs sm:text-sm font-black leading-none text-white">
                            {formatPrice(card.monthlyRate)}
                          </span>
                          <span className="text-[10px] sm:text-xs font-normal text-neutral-400">
                            / Monthly
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                          <span className="text-neutral-500 line-through">
                            {formatPrice(monthlyOriginalRate)}
                          </span>
                          <span className="font-bold text-[#FFE600]">
                            {card.monthlyDiscount || monthlyPct}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Free Delivery & Insurance Included */}
                    <div className="flex items-center gap-3 text-[11px] font-bold pt-0.5 text-neutral-300">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE600]" /> Free Delivery
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE600]" /> Insurance Included
                      </span>
                    </div>

                    {/* Action Buttons: WhatsApp & Inquire Now */}
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <a
                        href={`https://wa.me/?text=Hi%2C%20I%20am%20interested%20in%20renting%20the%20${encodeURIComponent(
                          card.name
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center justify-center gap-1.5 bg-[#1E7E34] hover:bg-[#186429] text-white py-2 px-2.5 rounded-none text-xs font-bold transition-colors cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="w-3.5 h-3.5 fill-white shrink-0"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                        </svg>
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate({ to: "/cars/$carId", params: { carId: card.id } });
                        }}
                        className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-[#ffd900] text-black py-2 px-2.5 rounded-none text-xs font-black transition-colors cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-black" /> Inquire Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      </section>

      <SiteFooter />

      {/* Fast VIP Inquiry Modal */}
      {isInquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-[#0f1118] border border-neutral-800 p-6 sm:p-8 shadow-2xl rounded-none">
            <button
              type="button"
              onClick={() => {
                setIsInquiryModalOpen(false);
                setInquirySuccess(false);
              }}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#FFE600] block mb-1">
                FAST VIP RESERVATION
              </span>
              <h3 className="text-xl font-black text-white font-cinzel uppercase">
                Inquire {inquiryCarName || brand.name}
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Direct 30-min delivery anywhere across Dubai &amp; Abu Dhabi.
              </p>
            </div>

            {inquirySuccess ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
                <p className="font-bold">VIP Inquiry Received!</p>
                <p className="text-neutral-300">Our concierge will contact your WhatsApp within 5 minutes.</p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setInquirySuccess(true);
                  setTimeout(() => {
                    setIsInquiryModalOpen(false);
                    setInquirySuccess(false);
                  }, 2500);
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sheikh Mohammed Al Falasi"
                    className="w-full px-3 py-2 bg-[#141622] border border-neutral-700 text-white rounded-none focus:outline-none focus:border-[#FFE600]"
                  />
                </div>

                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                    WhatsApp or Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+971 50 000 0000"
                    className="w-full px-3 py-2 bg-[#141622] border border-neutral-700 text-white rounded-none focus:outline-none focus:border-[#FFE600]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full px-3 py-2 bg-[#141622] border border-neutral-700 text-white rounded-none focus:outline-none focus:border-[#FFE600]"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">
                      Rental Plan
                    </label>
                    <select className="w-full px-3 py-2 bg-[#141622] border border-neutral-700 text-white rounded-none focus:outline-none focus:border-[#FFE600]">
                      <option>Daily Rental</option>
                      <option>Weekly Rental (Save 25%)</option>
                      <option>Monthly Lease (Best Rate)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-[#FFE600] hover:bg-yellow-400 text-black font-extrabold uppercase tracking-wider text-xs transition-colors rounded-none shadow-md cursor-pointer mt-2"
                >
                  Submit VIP Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default BrandDetailPage;
