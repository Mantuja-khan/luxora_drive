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
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Phone,
  Zap,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  Clock,
  Sparkles,
  SlidersHorizontal,
  Flame,
  Play,
} from "lucide-react";
import {
  getAllCars,
  getAllCategories,
  categoryNameToSlug,
  allCarBrands,
  docToProductCar,
  type ProductCar,
} from "@/data/cars";
import { getCarsServerFn, getCategoriesServerFn, hydrateCarsByIds } from "@/lib/cars-api";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";

export const Route = createFileRoute("/flash-deals")({
  head: () => ({
    meta: [
      { title: "Flash Deals - Limited Time Luxury Car Offers | Luxora Drive Dubai" },
      { property: "og:title", content: "Flash Deals - Limited Time Luxury Car Offers | Luxora Drive Dubai" },
      {
        property: "og:description",
        content: "Exclusive limited-time flash sales on luxury, sports, and exotic supercars in Dubai.",
      },
    ],
  }),
  component: FlashDealsPage,
});

const currencies: CurrencyConfig[] = CURRENCIES;

const dubaiLocations = [
  { id: "dubai-mall", name: "Downtown Dubai & Dubai Mall" },
  { id: "marina", name: "Dubai Marina & JBR" },
  { id: "palm", name: "Palm Jumeirah & Atlantis" },
  { id: "difc", name: "DIFC & Financial Centre" },
  { id: "airport", name: "Dubai Airport (DXB VIP Terminal)" },
  { id: "business-bay", name: "Business Bay & Canal" },
  { id: "city-walk", name: "City Walk & Al Wasl" },
  { id: "jumeirah", name: "Jumeirah Beach Road" },
  { id: "creek", name: "Dubai Creek Harbour" },
  { id: "hills", name: "Dubai Hills Estate" },
  { id: "al-barsha", name: "Al Barsha & Mall of the Emirates" },
  { id: "meydan", name: "Meydan Racecourse & Nad Al Sheba" },
];

function FlashDealsPage() {
  const navigate = useNavigate();

  // Navigation Dropdown & Global Price Filter State
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency();
  const { priceFilter, isActive: isPriceFilterOn, rangeLabel: priceFilterLabel, clearFilter: clearPriceFilter } = usePriceFilter();
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isLocationsDropdownOpen, setIsLocationsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileOpenSection, setMobileOpenSection] = useState<"brands" | "categories" | "locations" | "currency" | null>(null);

  // Dynamic Categories and Cars from Admin Panel / MongoDB
  const [dynamicCategories, setDynamicCategories] = useState<string[]>(() => getAllCategories());
  const [allFleet, setAllFleet] = useState<ProductCar[]>(() => getAllCars());

  useEffect(() => {
    getCarsServerFn({ data: { slim: true } })
      .then((serverCars) => {
        if (serverCars && serverCars.length > 0) {
          const converted = serverCars.map(docToProductCar);
          setAllFleet(converted);

          const flashIds = converted
            .filter((car) => Boolean(car.flashSale?.active || (car as any).isFlashSale))
            .map((car) => car.id);
          hydrateCarsByIds(flashIds, (fullDoc) => {
            if (!fullDoc?.id || !Array.isArray(fullDoc.images) || fullDoc.images.length <= 1) return;
            const targetId = fullDoc.id.toLowerCase();
            setAllFleet((prev) =>
              prev.map((c) =>
                c.id.toLowerCase() === targetId && fullDoc.images.length > c.images.length
                  ? { ...c, images: fullDoc.images }
                  : c
              )
            );
          }).catch(() => {});
        }
      })
      .catch(() => {});

    getCategoriesServerFn()
      .then((serverCats) => {
        if (serverCats && serverCats.length > 0) {
          setDynamicCategories(serverCats.map((c) => c.name));
        }
      })
      .catch(() => {});
  }, []);

  // Active Category Filter for Flash Deals
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("ALL");

  // Multi-image slider indices
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});

  // Countdown timers per car
  const [countdownSeconds, setCountdownSeconds] = useState<Record<string, number>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        const next: Record<string, number> = {};
        for (const [k, v] of Object.entries(prev)) {
          next[k] = v > 0 ? v - 1 : 24 * 3600;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatFlashTimer = (totalSec: number): string => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2, "0")}h : ${m.toString().padStart(2, "0")}m : ${s.toString().padStart(2, "0")}s`;
  };

  // Currency Converter
  const currentCurrencyConfig = useMemo(
    () => currencies.find((c) => c.code === selectedCurrency) ?? currencies[0]!,
    [selectedCurrency]
  );

  const formatPrice = useCallback(
    (amountInAed: number): string => {
      const converted = Math.round(amountInAed * currentCurrencyConfig.rate);
      if (selectedCurrency === "AED") {
        return `AED ${amountInAed.toLocaleString()}`;
      }
      return `${currentCurrencyConfig.symbol}${converted.toLocaleString()}`;
    },
    [currentCurrencyConfig, selectedCurrency]
  );

  // Retrieve Flash Deal Cars (only cars explicitly activated in flash sale by admin)
  const flashCars = useMemo(() => {
    return allFleet.filter((car) => {
      return Boolean(car.flashSale?.active || (car as any).isFlashSale);
    });
  }, [allFleet]);

  // Available categories for flash filter
  const availableFlashCategories = useMemo(() => {
    const cats = new Set<string>();
    flashCars.forEach((c) => {
      if (c.category) cats.add(c.category);
    });
    return Array.from(cats);
  }, [flashCars]);

  // Filtered by Category & Price Range
  const categoryFlashCars = useMemo(() => {
    if (activeCategoryFilter === "ALL") return flashCars;
    return flashCars.filter((c) => c.category === activeCategoryFilter);
  }, [flashCars, activeCategoryFilter]);

  const filteredFlashCars = useMemo(() => {
    return categoryFlashCars.filter((c) => matchesPriceFilter(c.dailyRate, priceFilter));
  }, [categoryFlashCars, priceFilter]);

  const handleCardNextImage = (cardId: string, maxImages: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCardImageIndices((prev) => ({
      ...prev,
      [cardId]: ((prev[cardId] || 0) + 1) % maxImages,
    }));
  };

  const handleCardPrevImage = (cardId: string, maxImages: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCardImageIndices((prev) => ({
      ...prev,
      [cardId]: ((prev[cardId] || 0) - 1 + maxImages) % maxImages,
    }));
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-white selection:bg-[#FFE600] selection:text-black">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      {/* =========================================================================
          HERO BANNER FOR FLASH DEALS
          ========================================================================= */}
      <section className="relative w-full py-12 sm:py-16 px-4 sm:px-8 lg:px-12 bg-gradient-to-b from-[#180a0f] via-[#0d0a12] to-[#07080b] border-b border-neutral-800/80 overflow-hidden">
        {/* Subtle background ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-48 bg-red-600/10 blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col items-center text-center relative z-10">
          {/* Top Live Flash Pill */}
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-amber-500 text-white font-black text-xs uppercase px-4 py-1.5 shadow-lg shadow-red-950/60 mb-5 tracking-widest rounded-none">
            <Flame className="w-4 h-4 fill-white text-white animate-pulse" />
            <span>LIMITED TIME SUPERCAR FLASH SALE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight font-serif mb-4">
            ALL FLASH DEALS &amp; EXOTIC OFFERS
          </h1>

          <p className="max-w-2xl text-xs sm:text-sm text-neutral-400 font-medium tracking-wide uppercase mb-8">
            Verified luxury and supercar fleet at steep flash discount rates with free doorstep Dubai delivery, fully comprehensive insurance, and 24/7 VIP concierge.
          </p>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveCategoryFilter("ALL")}
              className={`py-2 px-5 text-xs font-black uppercase tracking-wider rounded-none transition-all cursor-pointer border ${
                activeCategoryFilter === "ALL"
                  ? "bg-[#FFE600] text-black border-[#FFE600] shadow-md shadow-yellow-500/20 scale-105"
                  : "bg-neutral-900/80 text-neutral-300 border-neutral-800 hover:bg-neutral-800 hover:text-white"
              }`}
            >
              ALL DEALS ({flashCars.length})
            </button>
            {availableFlashCategories.map((catName) => (
              <button
                key={catName}
                type="button"
                onClick={() => setActiveCategoryFilter(catName)}
                className={`py-2 px-5 text-xs font-black uppercase tracking-wider rounded-none transition-all cursor-pointer border ${
                  activeCategoryFilter === catName
                    ? "bg-[#FFE600] text-black border-[#FFE600] shadow-md shadow-yellow-500/20 scale-105"
                    : "bg-neutral-900/80 text-neutral-300 border-neutral-800 hover:bg-neutral-800 hover:text-white"
                }`}
              >
                {catName}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          FLASH DEAL CARDS GRID (ALL FLASH SALE CARS)
          ========================================================================= */}
      <section className="w-full py-12 sm:py-16 px-2.5 sm:px-5 lg:px-8 max-w-[1860px] mx-auto">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2.5">
              <Zap className="w-5 h-5 text-[#FFE600] fill-[#FFE600]" />
              <span>ACTIVE FLASH SALE INVENTORY</span>
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Instant booking available • Prices valid until active countdown expiry
            </p>
          </div>
          <span className="text-xs font-black uppercase tracking-wider px-3 py-1 bg-red-600/20 text-red-400 border border-red-500/30">
            {filteredFlashCars.length} CARS AVAILABLE
          </span>
        </div>

        {isPriceFilterOn && (
          <div className="mb-6">
            <ActivePriceFilterBanner
              rangeLabel={priceFilterLabel}
              onClear={clearPriceFilter}
              totalBeforeFilter={categoryFlashCars.length}
              filteredCount={filteredFlashCars.length}
            />
          </div>
        )}

        {/* Grid or Empty State */}
        {filteredFlashCars.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredFlashCars.map((car) => {
            const currentImgIdx = cardImageIndices[car.id] || 0;
            const images = car.images && car.images.length > 0 ? car.images : [luxoraLogoWhite];
            const discountPercent =
              car.flashSale?.discountPercent ||
              (car.originalDailyRate > car.dailyRate
                ? Math.round(((car.originalDailyRate - car.dailyRate) / car.originalDailyRate) * 100)
                : 25);
            const badgeText = car.flashSale?.badgeText || `SAVE ${discountPercent}%`;

            const monthlyOriginalRate = car.originalMonthlyRate || Math.round(car.originalDailyRate * 30 * 0.8);
            const monthlyPct =
              monthlyOriginalRate > car.monthlyRate
                ? `${Math.round(((monthlyOriginalRate - car.monthlyRate) / monthlyOriginalRate) * 100)}%`
                : "38%";

            return (
              <div
                key={car.id}
                onClick={() => navigate({ to: "/cars/$carId", params: { carId: car.id } })}
                className="bg-gradient-to-b from-[#2a0c16] via-[#16101c] to-[#0c0d12] rounded-none border-2 border-red-500/70 shadow-[0_0_30px_rgba(239,68,68,0.25)] hover:border-red-400 hover:shadow-[0_0_40px_rgba(239,68,68,0.4)] transition-all duration-300 overflow-hidden flex flex-col justify-between group relative cursor-pointer"
              >
                {/* Full-card light shine sweeping from left to right */}
                <div className="flash-card-full-shine" aria-hidden="true" />

                {/* Live Countdown Bar (Compact - matching Homepage Flash Sale card height) */}
                <div className="w-full bg-[#0e1015] px-3.5 py-1.5 flex items-center justify-between text-[#FFE600] text-xs font-bold uppercase tracking-wider rounded-none border-b border-neutral-800 relative z-10">
                  <span className="flex items-center gap-1 text-[10px] text-[#FFE600] font-black">
                    <Zap className="w-3 h-3 fill-[#FFE600] text-[#FFE600]" /> FLASH SALE
                  </span>
                  <span className="font-mono tracking-widest text-[11px] font-bold text-white">
                    {formatFlashTimer(countdownSeconds[car.id] ?? 7200)}
                  </span>
                </div>

                {/* Car Preview Box (Full bleed cover image) */}
                <div className="relative w-full aspect-[16/10] sm:aspect-auto sm:h-52 shrink-0 bg-[#0b0c10] overflow-hidden select-none rounded-none">
                  {/* Top Left Flash Deal Discount Badge */}
                  <div className="absolute top-2.5 left-3 z-30 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white font-black text-[10px] tracking-widest uppercase px-2.5 py-0.5 flex items-center gap-1 shadow-md shadow-red-950/60">
                    <Zap className="w-3 h-3 fill-white text-white" />
                    <span>{badgeText}</span>
                  </div>

                  {/* Left & Right Chevrons */}
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => handleCardPrevImage(car.id, images.length, e)}
                        aria-label="Previous view"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-black text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-20 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                      >
                        &lt;
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleCardNextImage(car.id, images.length, e)}
                        aria-label="Next view"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-black text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-20 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                      >
                        &gt;
                      </button>
                    </>
                  )}

                  {/* Carousel Pagination Dots */}
                  <div className="absolute bottom-2.5 inset-x-0 flex justify-center items-center gap-1.5 z-20 pointer-events-none">
                    {images.map((_, dotIdx) => {
                      const isCurrent = (currentImgIdx % images.length) === dotIdx;
                      return isCurrent ? (
                        <span key={dotIdx} className="w-5 h-1.5 rounded-none bg-[#FFE600] shadow" />
                      ) : (
                        <span key={dotIdx} className="w-1.5 h-1.5 rounded-full bg-white/60" />
                      );
                    })}
                  </div>

                  {/* Phone Call Icon Button */}
                  <a
                    href="tel:9953255154"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-3 top-2.5 w-7 h-7 rounded-full bg-[#FFE600] hover:bg-yellow-400 text-black flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-110 active:scale-95 z-20 animate-pulse"
                    title="Call VIP Desk"
                  >
                    <Phone className="w-3.5 h-3.5 fill-black text-black" />
                  </a>

                  {/* Car Image covering the entire area */}
                  <img
                    src={images[currentImgIdx] || images[0]}
                    alt={car.name}
                    loading="lazy"
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover object-center block transition-transform duration-300 group-hover:scale-105 select-none pointer-events-none z-10"
                  />
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between rounded-none text-white">
                  <div>
                    <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block">
                      {car.category}
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-white leading-snug mt-0.5 line-clamp-1">
                      {car.name}
                    </h3>
                  </div>

                  {/* Pricing Details */}
                  <div className="space-y-1 pt-0.5">
                    {/* Daily Rate */}
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm sm:text-base font-black text-white leading-none">
                          {formatPrice(car.dailyRate)}
                        </span>
                        <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Day</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                        <span className="text-neutral-500 line-through">
                          {formatPrice(car.originalDailyRate)}
                        </span>
                        <span className="font-bold text-red-500">
                          {discountPercent}% OFF
                        </span>
                      </div>
                    </div>

                    {/* Monthly Rate */}
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs sm:text-sm font-black text-white leading-none">
                          {formatPrice(car.monthlyRate)}
                        </span>
                        <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Monthly</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                        <span className="text-neutral-500 line-through">
                          {formatPrice(monthlyOriginalRate)}
                        </span>
                        <span className="font-bold text-[#FFE600]">
                          {monthlyPct}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Perks */}
                  <div className="flex items-center gap-3 text-[11px] font-bold text-neutral-300 pt-0.5">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE600]" /> Free Delivery
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE600]" /> Insurance Included
                    </span>
                  </div>

                  {/* Buttons */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <a
                      href={`https://wa.me/?text=Hi%2C%20I%20am%20interested%20in%20the%20Flash%20Deal%20for%20the%20${encodeURIComponent(car.name)}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center justify-center gap-1.5 bg-[#1E7E34] hover:bg-[#186429] text-white py-2 px-2.5 rounded-none text-xs font-bold transition-colors cursor-pointer text-center"
                    >
                      <svg viewBox="0 0 32 32" className="w-3.5 h-3.5 fill-white shrink-0" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                      </svg>
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate({ to: "/cars/$carId", params: { carId: car.id } });
                      }}
                      className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-yellow-400 text-black py-2 px-2.5 rounded-none text-xs font-black transition-colors cursor-pointer text-center"
                    >
                      <Calendar className="w-3.5 h-3.5 text-black" /> Inquire Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        ) : categoryFlashCars.length > 0 ? (
          <div className="py-20 text-center border border-neutral-800 bg-[#0d0f17] p-8 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-none bg-neutral-900 border border-neutral-800 flex items-center justify-center text-[#FFE600]">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white uppercase tracking-wider">
              No Flash Deals in {priceFilterLabel}
            </h3>
            <p className="text-sm text-neutral-400 max-w-md mx-auto">
              There are {categoryFlashCars.length} flash deals available outside this price range. Remove the filter to see all deals.
            </p>
            <button
              type="button"
              onClick={clearPriceFilter}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#FFE600] hover:bg-yellow-300 text-black font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>Remove Price Filter &amp; Show All ({categoryFlashCars.length})</span>
            </button>
          </div>
        ) : (
          <div className="py-20 text-center border border-neutral-800 bg-[#0d0f17] p-8 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-none bg-neutral-900 border border-neutral-800 flex items-center justify-center text-[#FFE600]">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white uppercase tracking-wider">No Active Flash Deals Right Now</h3>
            <p className="text-sm text-neutral-400 max-w-md mx-auto">
              All vehicles on flash sale have either expired or are booked. Explore our complete luxury fleet below!
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#FFE600] hover:bg-yellow-300 text-black font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>Explore All Luxury Fleet</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}

export default FlashDealsPage;
