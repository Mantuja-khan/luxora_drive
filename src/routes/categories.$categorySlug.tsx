import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  ChristmasCardImageOverlay,
  ChristmasTitleBadge,
  ChristmasCardBottomDecor,
} from "@/components/ChristmasCardDecorations";
import { CarEnquiryModal, type EnquiryCarSummary } from "@/components/layout/CarEnquiryModal";
import { buildWhatsAppUrl, buildCarDetailsWhatsAppUrl } from "@/lib/whatsapp";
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
import { createFileRoute, Link, useParams, useNavigate } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Phone,
  Zap,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  CheckCircle2,
  Play,
  Calendar,
  Check,
  Menu,
  X,
  Shield,
  Sparkles,
  Clock,
  Car,
  Headphones,
  Key,
} from "lucide-react";
import {
  getCarsForCategory,
  getCategoryBySlug,
  getAllCategories,
  ALL_CATEGORIES,
  categoryNameToSlug,
  carMatchesCategory,
  allCarBrands,
  type ProductCar,
  type CategoryInfo,
  docToProductCar,
} from "@/data/cars";
import { getCarsServerFn, getCategoriesServerFn, onCarsUpdated, hasFullCarsInMemorySync } from "@/lib/cars-api";
import { useDragSlider } from "@/lib/drag-slider";
import supercarsImg from "@/assets/supercars.webp";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";

export const Route = createFileRoute("/categories/$categorySlug")({
  component: CategoryDetailPage,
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

function CategoryDetailPage() {
  const { categorySlug } = useParams({ from: "/categories/$categorySlug" });
  const navigate = useNavigate();
  const { getDragProps, getImageStyle, consumeSuppressedClick } = useDragSlider(25);

  // Currency & Global Price Filter State
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency();
  const { priceFilter, isActive: isPriceFilterOn, rangeLabel: priceFilterLabel, clearFilter: clearPriceFilter } = usePriceFilter();
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isLocationsDropdownOpen, setIsLocationsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileOpenSection, setMobileOpenSection] = useState<"brands" | "categories" | "locations" | "currency" | null>(null);

  // Multi-image indices for card carousels & real-time flash countdown tick
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Category Info & Cars
  const [categoriesList, setCategoriesList] = useState<CategoryInfo[]>(() => getAllCategories());
  const [category, setCategory] = useState<CategoryInfo>(() => getCategoryBySlug(categorySlug));
  const [cars, setCars] = useState<ProductCar[]>([]);
  const [isLoadingCars, setIsLoadingCars] = useState<boolean>(true);
  const [enquiryCar, setEnquiryCar] = useState<EnquiryCarSummary | null>(null);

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

  const handleCardPrevImage = (id: string, len: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCardImageIndices((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) > 0 ? (prev[id] ?? 0) - 1 : len - 1,
    }));
  };

  const handleCardNextImage = (id: string, len: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCardImageIndices((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) < len - 1 ? (prev[id] ?? 0) + 1 : 0,
    }));
  };

  useEffect(() => {
    let isMounted = true;
    let revealTimer: ReturnType<typeof setTimeout> | null = null;
    const startedAt = Date.now();
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Always show skeleton cleanly when switching/opening a category until its data resolves
    const initialCat = getCategoryBySlug(categorySlug);
    setCategory(initialCat);
    setCars([]);
    setIsLoadingCars(true);

    // Live sync both categories and cars together so newly created/updated categories match accurately
    Promise.all([
      getCategoriesServerFn().catch(() => []),
      getCarsServerFn().catch(() => [])
    ]).then(([serverCats, serverCars]) => {
      if (!isMounted) return;
      let resolvedCat = initialCat;

      if (serverCats && serverCats.length > 0) {
        const mapped: CategoryInfo[] = serverCats.map((c: any) => ({
          slug: c.slug || categoryNameToSlug(c.name),
          name: c.name,
          headline: c.headline || `${c.name} in Dubai`,
          description: c.description || `Browse our exclusive collection of ${c.name.toLowerCase()} in Dubai.`,
          heroTag: c.heroTag || "EXCLUSIVE LUXURY FLEET",
          topCtaImage: c.topCtaImage || c.image || supercarsImg,
          image: c.image || c.topCtaImage || supercarsImg,
          carsCount: c.carsCount
        }));
        setCategoriesList(mapped);
        try { localStorage.setItem("luxora_admin_categories", JSON.stringify(serverCats)); } catch {}

        const norm = (categorySlug || "").toLowerCase().trim();
        const found = mapped.find((c) => {
          const s = (c.slug || "").toLowerCase().trim();
          const nSlug = categoryNameToSlug(c.name || "");
          const n = (c.name || "").toLowerCase().trim();
          return (
            s === norm ||
            nSlug === norm ||
            s === `rent-${norm}` ||
            norm === s.replace(/^rent-/, "") ||
            n === norm.replace(/-/g, " ") ||
            norm.replace(/-/g, " ") === n ||
            s.includes(norm) ||
            norm.includes(s)
          );
        });
        if (found) {
          resolvedCat = found;
          setCategory(found);
        }
      }

      if (serverCars && serverCars.length > 0) {
        const norm = (categorySlug || "").toLowerCase().trim();
        const activeName = (resolvedCat?.name || norm).toLowerCase().trim();
        const activeSlug = (resolvedCat?.slug || norm).toLowerCase().trim();

        const matched = serverCars
          .filter((c) => carMatchesCategory(c, norm, activeName, activeSlug))
          .map(docToProductCar);

        setCars(matched);
      }
    }).finally(() => {
      if (!isMounted) return;
      const elapsed = Date.now() - startedAt;
      const remainingWait = Math.max(0, 240 - elapsed);
      revealTimer = setTimeout(() => {
        if (isMounted) setIsLoadingCars(false);
      }, remainingWait);
    });
    const unsubscribeCars = onCarsUpdated((updatedList) => {
      if (!isMounted || !updatedList || updatedList.length === 0) return;
      const imgMap = new Map(updatedList.map((u) => [u.id.toLowerCase(), u.images]));
      setCars((prev) =>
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
    return () => {
      isMounted = false;
      unsubscribeCars();
      if (revealTimer) clearTimeout(revealTimer);
    };
  }, [categorySlug]);

  // Display top CTA image provided by admin panel if available, otherwise fallback to supercarsImg
  const topBannerImage = useMemo(() => {
    if (category.topCtaImage && category.topCtaImage.trim().length > 0 && category.topCtaImage !== "none") {
      return category.topCtaImage;
    }
    if (category.image && category.image.trim().length > 0 && category.image !== "none") {
      return category.image;
    }
    return supercarsImg;
  }, [category.topCtaImage, category.image]);

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      {/* =========================================================================
          TOP CTA SECTION (FULL WIDTH BANNER - EXACT START BELOW NAVBAR - IMAGE ONLY)
          ========================================================================= */}
      <section className="w-full bg-[#07080b] border-b border-neutral-800 p-0 m-0 overflow-hidden">
        <div className="w-full overflow-hidden relative bg-[#07080b]">
          <img
            src={topBannerImage}
            alt={`${category.name} Top CTA`}
            className="w-full h-auto max-h-[560px] object-cover object-center block"
          />
        </div>
      </section>

      {/* =========================================================================
          CATEGORY TOP NAVIGATION & BREADCRUMBS
          ========================================================================= */}
      <section className="w-full bg-[#0d0f17] border-b border-neutral-800 py-3.5 px-4 sm:px-8 lg:px-12">
        <div className="w-full max-w-[1720px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-neutral-400 flex-wrap">
            <Link to="/" className="hover:text-[#FFE600] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-neutral-400">Categories</span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-[#FFE600] font-bold">{category.name}</span>
          </nav>

          {/* Quick Category Switcher Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categoriesList.map((tab) => {
              const isActive = tab.slug === categorySlug || tab.slug === category.slug;
              return (
                <Link
                  key={tab.slug}
                  to="/categories/$categorySlug"
                  params={{ categorySlug: tab.slug }}
                  className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider shrink-0 transition-all rounded-none border ${
                    isActive
                      ? "bg-[#FFE600] text-black border-[#FFE600] shadow-md"
                      : "bg-[#12141e] text-neutral-300 hover:text-white hover:bg-[#161824] border-neutral-800"
                  }`}
                >
                  {tab.name}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          CARS GRID FOR THIS CATEGORY
          - Original authentic Black theme
          - Distinctive styling for flash deals
          ========================================================================= */}
      <section className="w-full bg-[#07080b] py-10 sm:py-14 px-2.5 sm:px-5 lg:px-8 relative z-20">
        <div className="w-full max-w-[1860px] mx-auto space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <h2 className="text-xl sm:text-2xl font-black text-white font-cinzel uppercase">
              {category.name} <span className="text-[#FFE600]">FLEET</span>
            </h2>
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

          {/* Skeleton Loading Grid OR 4-Columns Grid OR Empty State */}
          {isLoadingCars && cars.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {Array.from({ length: 4 }).map((_, skIdx) => (
                <div
                  key={`category-skeleton-${skIdx}`}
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
          ) : filteredCars.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredCars.map((card, cardIdx) => {
              const isFlash = isFlashDealActiveNow(
                card.flashSale ?? { active: Boolean((card as any).isFlashSale) },
                nowTick
              );
              const flashRemSec = isFlash ? getFlashRemainingSeconds(card.flashSale?.endsAt, nowTick) : null;
              const cardImageIndex = cardImageIndices[card.id] || 0;
              const cardImgs = card.images && card.images.length > 0 ? card.images : [];

              const dailyPct =
                card.originalDailyRate > card.dailyRate
                  ? `${Math.round(((card.originalDailyRate - card.dailyRate) / card.originalDailyRate) * 100)}%`
                  : "25%";

              const catMonthly = computeMonthlyDiscount(card.dailyRate, card.monthlyRate, card.originalMonthlyRate);
              const monthlyOriginalRate = catMonthly.baseTotal;
              const monthlyPct = catMonthly.discountPercent > 0 ? `SAVE ${catMonthly.discountPercent}%` : "";

              return (
                <div
                  key={card.id}
                  onClick={() => {
                    if (consumeSuppressedClick()) return;
                    navigate({ to: "/cars/$carId", params: { carId: card.id } });
                  }}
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
                    {...getDragProps(
                      card.id,
                      cardImgs.length,
                      () => handleCardPrevImage(card.id, cardImgs.length),
                      () => handleCardNextImage(card.id, cardImgs.length)
                    )}
                    className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-black overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y rounded-none"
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

                    {/* Festive Christmas Corners & Bottom Ice Overlay */}
                    <ChristmasCardImageOverlay />

                    {/* Call Now Button at top-right corner */}
                    <a
                      href="tel:+919953255154"
                      onClick={(e) => e.stopPropagation()}
                      className="group/call absolute right-3 top-3 w-8 h-8 rounded-full bg-[#B30006] hover:bg-white text-white hover:text-black flex items-center justify-center shadow-md cursor-pointer transition-all hover:scale-110 active:scale-95 z-30 animate-pulse"
                      title="Call Now"
                    >
                      <Phone className="w-4 h-4 fill-white group-hover/call:fill-black group-hover/call:text-black transition-colors" />
                    </a>

                    {/* Car Image auto-adjusted so full car shows clearly without cutting */}
                    {(cardImgs[cardImageIndex] || cardImgs[0]) && (
                      <img
                        src={cardImgs[cardImageIndex] || cardImgs[0]}
                        alt={`${card.name} - View ${cardImageIndex + 1}`}
                        loading={cardIdx < 8 ? "eager" : "lazy"}
                        decoding="async"
                        fetchPriority={cardIdx < 4 ? "high" : "auto"}
                        draggable={false}
                        style={getImageStyle(card.id)}
                        className="absolute inset-0 w-full h-full object-contain object-center block select-none pointer-events-none z-10"
                        key={`${card.id}-${cardImageIndex}`}
                      />
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 pb-8 sm:pb-9 space-y-3 flex-1 flex flex-col justify-between rounded-none text-white">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-medium block uppercase text-neutral-400">
                          {card.category}
                        </span>
                        <h3 className="text-sm sm:text-base font-semibold font-cinzel leading-tight mt-0.5 text-white line-clamp-1">
                          {card.name}
                        </h3>
                      </div>
                      <ChristmasTitleBadge />
                    </div>

                    {/* Price Rows (Adjusted Font Sizes) */}
                    <div className="space-y-1 pt-0.5">
                      {/* Daily Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm sm:text-base font-semibold leading-none text-white">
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
                          <span className="font-medium text-[#FFE600]">
                            {card.dailyDiscount || dailyPct}
                          </span>
                        </div>
                      </div>

                      {/* Monthly Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-xs sm:text-sm font-semibold leading-none text-white">
                            {formatPrice(card.monthlyRate)}
                          </span>
                          <span className="text-[10px] sm:text-xs font-normal text-neutral-400">
                            / Monthly
                          </span>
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

                    {/* Free Delivery & Insurance Included */}
                    <div className="flex items-center gap-3 text-[11px] font-normal pt-0.5 text-neutral-300">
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
                        href={buildCarDetailsWhatsAppUrl({
                          carName: card.name,
                          category: card.category,
                          dailyRateText: formatPrice(card.dailyRate),
                          monthlyRateText: formatPrice(card.monthlyRate),
                          isFlashDeal: isFlash,
                        })}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="group/wa flex items-center justify-center gap-1.5 bg-[#1E7E34] hover:bg-white text-white hover:text-black py-2 px-2.5 rounded-none text-xs font-medium transition-colors cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="w-3.5 h-3.5 fill-white group-hover/wa:fill-black shrink-0 transition-colors"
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
                          setEnquiryCar({
                            id: card.id,
                            name: card.name,
                            images: cardImgs,
                            dailyRate: card.dailyRate,
                            selectedPlanLabel: "DAILY Plan",
                          });
                        }}
                        className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-white text-black hover:text-black py-2 px-2.5 rounded-none text-xs font-semibold transition-colors cursor-pointer"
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
        ) : cars.length > 0 ? (
          <div className="text-center py-16 px-4 bg-[#0f1118] border border-neutral-800 space-y-4">
            <Car className="w-12 h-12 text-[#FFE600] mx-auto opacity-75" />
            <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-wider font-cinzel">
              No {category.name} Vehicles in {priceFilterLabel}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto">
              We have {cars.length} {category.name} {cars.length === 1 ? "vehicle" : "vehicles"} available outside this price range. Remove the filter to view all vehicles.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={clearPriceFilter}
                className="px-6 py-2.5 bg-[#FFE600] text-black font-black text-xs uppercase tracking-wider hover:bg-yellow-300 transition-colors cursor-pointer"
              >
                Remove Price Filter &amp; Show All ({cars.length})
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-[#0f1118] border border-neutral-800 space-y-4">
            <Car className="w-12 h-12 text-[#FFE600] mx-auto opacity-75" />
            <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-wider font-cinzel">
              No Vehicles Available in {category.name} Yet
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto">
              Our luxury collection for this category is currently being updated. Contact our 24/7 concierge for custom reservations or explore our other premier categories.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                to="/"
                className="px-6 py-2.5 bg-[#FFE600] text-black font-black text-xs uppercase tracking-wider hover:bg-yellow-300 transition-colors"
              >
                Browse All Fleet Vehicles
              </Link>
              <a
                href={buildWhatsAppUrl(`Hi Luxora Drive, I would like details and availability for ${category.name} cars in Dubai.`)}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-2.5 bg-[#1E7E34] hover:bg-white text-white hover:text-black font-black text-xs uppercase tracking-wider transition-colors"
              >
                Contact Concierge on WhatsApp
              </a>
            </div>
          </div>
        )}
        </div>
      </section>

      {/* =========================================================================
          EXCLUSIVE CTA SECTION FOR ALL CATEGORY PAGES
          ========================================================================= */}
      <section className="w-full bg-[#0e1017] text-white py-14 sm:py-18 px-4 sm:px-8 lg:px-12 relative overflow-hidden border-t border-neutral-800">
        {/* Subtle radial luxury glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,230,0,0.06)_0%,rgba(14,16,23,0.95)_70%,#07080b_100%)] pointer-events-none" />

        <div className="w-full max-w-[1720px] mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Bold Headline & Value Proposition */}
            <div className="lg:col-span-7 space-y-4 text-left">
              <span className="text-xs font-black tracking-widest uppercase text-[#FFE600] px-3 py-1 bg-white/5 border border-white/10 inline-block">
                VIP DUBAI CONCIERGE & DOORSTEP DELIVERY
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-black font-cinzel uppercase tracking-tight leading-tight text-white">
                READY TO EXPERIENCE THE BEST{" "}
                <span className="text-[#FFE600]">{category.name}</span> IN DUBAI?
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 font-normal leading-relaxed max-w-2xl">
                Whether you need a thrilling weekend supercar, an imposing executive SUV, or long-term monthly prestige,
                Luxora Drive guarantees immediate 30-minute delivery to your hotel, villa, or DXB VIP terminal with zero paperwork hassle.
              </p>

              {/* 4 Feature Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="flex items-start gap-3 bg-white/5 p-3 border border-white/10">
                  <Shield className="w-5 h-5 text-[#FFE600] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-white block uppercase">Comprehensive Insurance</span>
                    <span className="text-[11px] text-neutral-400">Full cover included with every rental</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/5 p-3 border border-white/10">
                  <Clock className="w-5 h-5 text-[#FFE600] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-white block uppercase">30-Min Instant Delivery</span>
                    <span className="text-[11px] text-neutral-400">Anywhere across Dubai & Abu Dhabi</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/5 p-3 border border-white/10">
                  <Sparkles className="w-5 h-5 text-[#FFE600] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-white block uppercase">Zero Deposit Options</span>
                    <span className="text-[11px] text-neutral-400">Flexible credit card or cash options</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 bg-white/5 p-3 border border-white/10">
                  <Headphones className="w-5 h-5 text-[#FFE600] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-white block uppercase">24/7 Dedicated Concierge</span>
                    <span className="text-[11px] text-neutral-400">Direct WhatsApp support anytime</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Instant Action Call & WhatsApp Box */}
            <div className="lg:col-span-5 bg-[#12141e] text-white p-6 sm:p-8 shadow-2xl border border-neutral-800 space-y-4">
              <div className="border-b border-neutral-800 pb-3">
                <span className="text-[10px] font-bold text-[#FFE600] uppercase tracking-wider block">
                  FAST TRACK VIP RESERVATION
                </span>
                <h3 className="text-xl sm:text-2xl font-black font-cinzel uppercase text-white mt-0.5">
                  RESERVE YOUR {category.name}
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Connect with our fleet manager for bespoke pricing and instant confirmation.
                </p>
              </div>

              {/* Direct Booking Phone CTA */}
              <a
                href="tel:+919953255154"
                className="w-full flex items-center justify-between p-3.5 bg-[#0a0c14] hover:bg-[#07080b] border border-neutral-800 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#FFE600] text-black flex items-center justify-center shrink-0 font-bold">
                    <Phone className="w-5 h-5 text-black" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Call VIP Desk 24/7</span>
                    <span className="text-base sm:text-lg font-black text-white tracking-wide font-mono">
                      +91 9953255154
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-neutral-500 group-hover:text-[#FFE600] transition-transform group-hover:translate-x-1" />
              </a>

              {/* WhatsApp Action Button */}
              <a
                href={buildWhatsAppUrl(`Hi Luxora Drive, I am interested in booking a vehicle from your ${category.name} fleet in Dubai.`)}
                target="_blank"
                rel="noreferrer"
                className="group w-full flex items-center justify-center gap-2 bg-[#1E7E34] hover:bg-white text-white hover:text-black py-3.5 px-4 font-bold text-sm uppercase tracking-wider shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <svg
                  viewBox="0 0 32 32"
                  className="w-5 h-5 fill-white group-hover:fill-black shrink-0 transition-colors"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                </svg>
                <span>Instant WhatsApp Booking</span>
              </a>

              {/* Explore Other Cars Link */}
              <Link
                to="/"
                className="w-full flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-[#ffd900] text-black py-3 px-4 font-black text-xs uppercase tracking-wider transition-colors"
              >
                <Key className="w-4 h-4 text-black" />
                <span>View Full Dubai Fleet</span>
              </Link>
            </div>
          </div>
        </div>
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

export default CategoryDetailPage;
