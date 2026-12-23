import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  ChristmasCardImageOverlay,
  ChristmasTitleBadge,
  ChristmasCardBottomDecor,
} from "@/components/ChristmasCardDecorations";
import { CarEnquiryModal, type EnquiryCarSummary } from "@/components/layout/CarEnquiryModal";
import { buildCarDetailsWhatsAppUrl } from "@/lib/whatsapp";
import {
  CURRENCIES,
  type CurrencyCode,
  type CurrencyConfig,
  useSyncedCurrency,
  usePriceFilter,
  matchesPriceFilter,
  computeMonthlyDiscount,
} from "@/lib/price-filter";
import { ActivePriceFilterBanner } from "@/components/layout/PriceFilterControl";
import { isFlashDealActiveNow, getFlashRemainingSeconds, formatFlashHoursTimer } from "@/lib/flash-sale";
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
  getCarCategories,
  carMatchesCategory,
  categoryNameToSlug,
  allCarBrands,
  docToProductCar,
  type ProductCar,
} from "@/data/cars";
import { getCarsServerFn, getCategoriesServerFn, onCarsUpdated, hasFullCarsInMemorySync } from "@/lib/cars-api";
import { useDragSlider } from "@/lib/drag-slider";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";
import flashDealGif from "@/assets/flash_deal.webp";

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
  { id: "al-barsha", name: "Al Barsha" },
];

function FlashDealsPage() {
  const navigate = useNavigate();
  const { getDragProps, getImageStyle, consumeSuppressedClick } = useDragSlider(25);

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
  const [dynamicCategories, setDynamicCategories] = useState<string[]>(() => getAllCategories() as any);
  const [allFleet, setAllFleet] = useState<ProductCar[]>(() =>
    hasFullCarsInMemorySync() ? getAllCars() : []
  );
  const [isLoadingCars, setIsLoadingCars] = useState<boolean>(() => !hasFullCarsInMemorySync());

  useEffect(() => {
    let isMounted = true;
    if (hasFullCarsInMemorySync()) {
      setAllFleet(getAllCars());
      setIsLoadingCars(false);
    } else {
      setIsLoadingCars(true);
    }

    getCarsServerFn({ data: { slim: true } })
      .then((serverCars) => {
        if (!isMounted) return;
        if (serverCars && serverCars.length > 0) {
          const converted = serverCars.map(docToProductCar);
          setAllFleet(converted);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoadingCars(false);
      });

    const unsubscribeCars = onCarsUpdated((updatedList) => {
      if (!isMounted || !updatedList || updatedList.length === 0) return;
      const imgMap = new Map(updatedList.map((u) => [u.id.toLowerCase(), u.images]));
      setAllFleet((prev) =>
        prev.map((c) => {
          const imgs = imgMap.get(c.id.toLowerCase());
          if (
            imgs &&
            imgs.length > 0 &&
            (c.images.length === 0 ||
              (c.images.length === 1 && c.images[0] === luxoraLogoWhite) ||
              imgs.length > c.images.length)
          ) {
            return { ...c, images: imgs };
          }
          return c;
        })
      );
    });

    getCategoriesServerFn()
      .then((serverCats) => {
        if (isMounted && serverCats && serverCats.length > 0) {
          setDynamicCategories(serverCats.map((c: any) => c.name));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      unsubscribeCars();
    };
  }, []);

  // Active Category Filter for Flash Deals
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("ALL");
  const [enquiryCar, setEnquiryCar] = useState<EnquiryCarSummary | null>(null);

  // Multi-image slider indices
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});

  // Real-time 1s clock for Flash Deal countdowns & auto-expiry
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [countdownSeconds, setCountdownSeconds] = useState<Record<string, number>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setNowTick(Date.now());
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
    return formatFlashHoursTimer(totalSec);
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

  // Retrieve Flash Deal Cars (automatically closes and hides deals once timer expires)
  const flashCars = useMemo(() => {
    return allFleet.filter((car) => {
      return isFlashDealActiveNow(
        car.flashSale ?? { active: Boolean((car as any).isFlashSale) },
        nowTick
      );
    });
  }, [allFleet, nowTick]);

  // Available categories for flash filter
  const availableFlashCategories = useMemo(() => {
    const cats = new Set<string>();
    flashCars.forEach((c) => {
      getCarCategories(c).forEach((catName) => cats.add(catName));
    });
    return Array.from(cats);
  }, [flashCars]);

  // Filtered by Category & Price Range
  const categoryFlashCars = useMemo(() => {
    if (activeCategoryFilter === "ALL") return flashCars;
    return flashCars.filter((c) => carMatchesCategory(c, activeCategoryFilter, activeCategoryFilter));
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
          TOP CTA SECTION FOR FLASH DEALS (FULL-WIDTH GIF BANNER ONLY)
          ========================================================================= */}
      <section className="w-full bg-[#07080b] border-b border-neutral-800 p-0 m-0 overflow-hidden">
        <div className="w-full overflow-hidden relative bg-[#07080b]">
          <img
            src={flashDealGif}
            alt="Flash Deals Special Offer"
            className="w-full h-auto max-h-[560px] object-cover object-center block"
          />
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
            {isLoadingCars && allFleet.length === 0 ? "LOADING DEALS..." : `${filteredFlashCars.length} CARS AVAILABLE`}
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

        {/* Skeleton Loading Grid OR Flash Deal Cards OR Empty State */}
        {isLoadingCars && allFleet.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: 4 }).map((_, skIdx) => (
              <div
                key={`flash-skeleton-${skIdx}`}
                className="bg-gradient-to-b from-[#201018] via-[#14101a] to-[#0c0d12] rounded-none border-2 border-red-900/40 overflow-hidden flex flex-col justify-between shadow-lg"
              >
                {/* Live Countdown Bar Skeleton */}
                <div className="w-full bg-[#0e1015] px-3.5 py-2 flex items-center justify-between border-b border-neutral-800">
                  <div className="h-3 w-20 bg-[#FFE600]/30 animate-pulse" />
                  <div className="h-3 w-24 bg-neutral-700 animate-pulse" />
                </div>

                {/* Car Preview Box Skeleton */}
                <div className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-neutral-800/70 animate-pulse">
                  <div className="absolute top-2.5 left-3 h-5 w-20 bg-red-900/60" />
                  <div className="absolute right-3 top-3 w-8 h-8 rounded-full bg-neutral-700/80" />
                  <div className="absolute bottom-2.5 inset-x-0 flex justify-center items-center gap-1.5">
                    <span className="w-5 h-1.5 bg-neutral-600/80" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-700/80" />
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-700/80" />
                  </div>
                </div>

                {/* Card Body Skeleton */}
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
        ) : filteredFlashCars.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredFlashCars.map((car, carIdx) => {
            const currentImgIdx = cardImageIndices[car.id] || 0;
            const images = car.images && car.images.length > 0 ? car.images : [];
            const discountPercent =
              car.flashSale?.discountPercent ||
              (car.originalDailyRate > car.dailyRate
                ? Math.round(((car.originalDailyRate - car.dailyRate) / car.originalDailyRate) * 100)
                : 25);
            const badgeText = car.flashSale?.badgeText || `SAVE ${discountPercent}%`;

            const flashMonthly = computeMonthlyDiscount(car.dailyRate, car.monthlyRate, car.originalMonthlyRate);
            const monthlyOriginalRate = flashMonthly.baseTotal;
            const monthlyPct = flashMonthly.discountPercent > 0 ? `SAVE ${flashMonthly.discountPercent}%` : "";

            return (
              <div
                key={car.id}
                onClick={() => {
                  if (consumeSuppressedClick()) return;
                  navigate({ to: "/cars/$carId", params: { carId: car.id } });
                }}
                className="bg-gradient-to-b from-[#2a0c16] via-[#16101c] to-[#0c0d12] rounded-none border-2 border-red-500/70 shadow-[0_0_30px_rgba(239,68,68,0.25)] hover:border-red-400 hover:shadow-[0_0_40px_rgba(239,68,68,0.4)] transition-all duration-300 overflow-hidden flex flex-col justify-between group relative cursor-pointer"
              >
                {/* Live Countdown Bar (Compact - matching Homepage Flash Sale card height) */}
                <div className="w-full bg-[#0e1015] px-3.5 py-1.5 flex items-center justify-between text-[#FFE600] text-xs font-bold uppercase tracking-wider rounded-none border-b border-neutral-800 relative z-10">
                  <span className="flex items-center gap-1 text-[10px] text-[#FFE600] font-black">
                    <Zap className="w-3 h-3 fill-[#FFE600] text-[#FFE600]" /> FLASH SALE
                  </span>
                  <span className="font-mono tracking-widest text-[11px] font-bold text-white">
                    {formatFlashTimer(
                      getFlashRemainingSeconds(car.flashSale?.endsAt, nowTick) ??
                        (countdownSeconds[car.id] ?? 24 * 3600)
                    )}
                  </span>
                </div>

                {/* Car Preview Box (Auto-fit full car without cropping) */}
                <div
                  {...getDragProps(
                    car.id,
                    images.length,
                    () => handleCardPrevImage(car.id, images.length),
                    () => handleCardNextImage(car.id, images.length)
                  )}
                  className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-black overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y rounded-none"
                >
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

                  {/* Festive Christmas Corners & Bottom Ice Overlay */}
                  <ChristmasCardImageOverlay />

                  {/* Phone Call Icon Button */}
                  <a
                    href="tel:+919953255154"
                    onClick={(e) => e.stopPropagation()}
                    className="group/call absolute right-3 top-2.5 w-8 h-8 rounded-full bg-[#B30006] hover:bg-white text-white hover:text-black flex items-center justify-center shadow-md cursor-pointer transition-all hover:scale-110 active:scale-95 z-30 animate-pulse"
                    title="Call VIP Desk"
                  >
                    <Phone className="w-3.5 h-3.5 fill-white group-hover/call:fill-black group-hover/call:text-black transition-colors" />
                  </a>

                  {/* Car Image auto-adjusted so full car shows clearly without cutting */}
                  {(images[currentImgIdx] || images[0]) && (
                    <img
                      src={images[currentImgIdx] || images[0]}
                      alt={car.name}
                      loading={carIdx < 8 ? "eager" : "lazy"}
                      decoding="async"
                      fetchPriority={carIdx < 4 ? "high" : "auto"}
                      draggable={false}
                      style={getImageStyle(car.id)}
                      className="absolute inset-0 w-full h-full object-contain object-center block select-none pointer-events-none z-10"
                    />
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 pb-8 sm:pb-9 space-y-3 flex-1 flex flex-col justify-between rounded-none text-white">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider block">
                        {car.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-semibold text-white leading-snug mt-0.5 line-clamp-1">
                        {car.name}
                      </h3>
                    </div>
                    <ChristmasTitleBadge />
                  </div>

                  {/* Pricing Details */}
                  <div className="space-y-1 pt-0.5">
                    {/* Daily Rate */}
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm sm:text-base font-semibold text-white leading-none">
                          {formatPrice(car.dailyRate)}
                        </span>
                        <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Day</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                        <span className="text-neutral-500 line-through">
                          {formatPrice(car.originalDailyRate)}
                        </span>
                        <span className="font-medium text-red-500">
                          {discountPercent}% OFF
                        </span>
                      </div>
                    </div>

                    {/* Monthly Rate */}
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs sm:text-sm font-semibold text-white leading-none">
                          {formatPrice(car.monthlyRate)}
                        </span>
                        <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Monthly</span>
                      </div>
                      {monthlyPct && (
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                          <span className="text-neutral-500 line-through">
                            {formatPrice(monthlyOriginalRate)}
                          </span>
                          <span className="font-medium text-[#FFE600]">
                            {monthlyPct}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Perks */}
                  <div className="flex items-center gap-3 text-[11px] font-normal text-neutral-300 pt-0.5">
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
                      href={buildCarDetailsWhatsAppUrl({
                        carName: car.name,
                        category: car.category,
                        dailyRateText: formatPrice(car.dailyRate),
                        monthlyRateText: formatPrice(car.monthlyRate),
                        isFlashDeal: true,
                      })}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="group/wa flex items-center justify-center gap-1.5 bg-[#1E7E34] hover:bg-white text-white hover:text-black py-2 px-2.5 rounded-none text-xs font-medium transition-colors cursor-pointer text-center"
                    >
                      <svg viewBox="0 0 32 32" className="w-3.5 h-3.5 fill-white group-hover/wa:fill-black shrink-0 transition-colors" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                      </svg>
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEnquiryCar({
                          id: car.id,
                          name: car.name,
                          images: images,
                          dailyRate: car.dailyRate,
                          selectedPlanLabel: "FLASH DEAL Plan",
                        });
                      }}
                      className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-white text-black hover:text-black py-2 px-2.5 rounded-none text-xs font-semibold transition-colors cursor-pointer text-center"
                    >
                      <Calendar className="w-3.5 h-3.5 text-black" /> Inquire Now
                    </button>
                  </div>
                </div>
                <ChristmasCardBottomDecor />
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

      <CarEnquiryModal
        car={enquiryCar}
        onClose={() => setEnquiryCar(null)}
        formatPrice={formatPrice}
      />
    </div>
  );
}

export default FlashDealsPage;
