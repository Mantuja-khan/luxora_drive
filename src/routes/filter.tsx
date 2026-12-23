import { useState, useEffect, useMemo, useCallback } from "react";
import { createFileRoute, Link, useNavigate, useLocation } from "@/lib/router";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  ChristmasCardImageOverlay,
  ChristmasTitleBadge,
  ChristmasCardBottomDecor,
} from "@/components/ChristmasCardDecorations";
import { CarEnquiryModal, type EnquiryCarSummary } from "@/components/layout/CarEnquiryModal";
import { ActivePriceFilterBanner } from "@/components/layout/PriceFilterControl";
import {
  CURRENCIES,
  type CurrencyCode,
  useSyncedCurrency,
  usePriceFilter,
  matchesPriceFilter,
  isValidCurrencyCode,
  computeMonthlyDiscount,
} from "@/lib/price-filter";
import {
  getAllCars,
  docToProductCar,
  getCarCategories,
  carMatchesCategory,
  type ProductCar,
} from "@/data/cars";
import {
  getCarsServerFn,
  getCategoriesServerFn,
  onCarsUpdated,
  hasFullCarsInMemorySync,
} from "@/lib/cars-api";
import { isFlashDealActiveNow, getFlashRemainingSeconds, formatFlashHoursTimer } from "@/lib/flash-sale";
import { buildWhatsAppUrl, buildCarDetailsWhatsAppUrl } from "@/lib/whatsapp";
import { useDragSlider } from "@/lib/drag-slider";
import { ChevronRight, Phone, Zap, Sparkles, SlidersHorizontal, ArrowUpDown, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/filter")({
  component: PriceFilterPage,
});

export function PriceFilterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { getDragProps, getImageStyle, consumeSuppressedClick } = useDragSlider(25);

  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency();
  const { priceFilter, isActive: isPriceFilterOn, rangeLabel, applyFilter, clearFilter } = usePriceFilter();

  const [allCars, setAllCars] = useState<ProductCar[]>(() => {
    if (hasFullCarsInMemorySync()) return getAllCars();
    return [];
  });
  const [isLoadingCars, setIsLoadingCars] = useState<boolean>(() => !hasFullCarsInMemorySync());
  const [categoryNames, setCategoryNames] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"order" | "price-asc" | "price-desc">("order");
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});
  const [enquiryCar, setEnquiryCar] = useState<EnquiryCarSummary | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  // Sync URL query params (?min=...&max=...&currency=...) on direct visit / navigation
  useEffect(() => {
    const search = location.search || "";
    if (!search) return;
    const params = new URLSearchParams(search);
    const minStr = params.get("min");
    const maxStr = params.get("max");
    const currStr = params.get("currency");

    const parsedCurr: CurrencyCode = isValidCurrencyCode(currStr) ? currStr : selectedCurrency;
    const parsedMin = minStr !== null && minStr !== "" && Number.isFinite(Number(minStr)) ? Math.max(0, Math.round(Number(minStr))) : null;
    const parsedMax = maxStr !== null && maxStr !== "" && Number.isFinite(Number(maxStr)) ? Math.max(0, Math.round(Number(maxStr))) : null;

    if (parsedCurr !== selectedCurrency) {
      setSelectedCurrency(parsedCurr);
    }

    if (parsedMin !== null || parsedMax !== null) {
      if (
        priceFilter.minPrice !== parsedMin ||
        priceFilter.maxPrice !== parsedMax ||
        priceFilter.currency !== parsedCurr
      ) {
        applyFilter({ minPrice: parsedMin, maxPrice: parsedMax, currency: parsedCurr });
      }
    }
  }, [location.search]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = rangeLabel
      ? `${rangeLabel} Cars | Luxora Drive Dubai`
      : "Filter Fleet by Rate | Luxora Drive Dubai";
  }, [rangeLabel]);

  useEffect(() => {
    let isMounted = true;
    if (hasFullCarsInMemorySync()) {
      setAllCars(getAllCars());
      setIsLoadingCars(false);
    } else {
      setIsLoadingCars(true);
    }

    getCarsServerFn({ data: { slim: true } })
      .then((serverCars) => {
        if (!isMounted || !serverCars) return;
        setAllCars(serverCars.map(docToProductCar));
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoadingCars(false);
      });

    getCategoriesServerFn()
      .then((cats) => {
        if (!isMounted || !cats) return;
        setCategoryNames(cats.map((c: any) => c.name).filter(Boolean));
      })
      .catch(() => {});

    const unsubscribe = onCarsUpdated((updatedList) => {
      if (!isMounted || !updatedList || updatedList.length === 0) return;
      const imgMap = new Map(updatedList.map((u) => [u.id.toLowerCase(), u.images]));
      setAllCars((prev) =>
        prev.map((c) => {
          const imgs = imgMap.get(c.id.toLowerCase());
          if (imgs && imgs.length > 0 && imgs.length > c.images.length) {
            return { ...c, images: imgs };
          }
          return c;
        })
      );
    });

    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => {
      isMounted = false;
      unsubscribe();
      clearInterval(timer);
    };
  }, []);

  const currentCurrencyConfig = useMemo(
    () => CURRENCIES.find((c) => c.code === selectedCurrency) ?? CURRENCIES[0]!,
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
    if (len <= 1) return;
    setCardImageIndices((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) > 0 ? (prev[id] ?? 0) - 1 : len - 1,
    }));
  };

  const handleCardNextImage = (id: string, len: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (len <= 1) return;
    setCardImageIndices((prev) => ({
      ...prev,
      [id]: (prev[id] ?? 0) < len - 1 ? (prev[id] ?? 0) + 1 : 0,
    }));
  };

  const handleClearAll = () => {
    clearFilter();
    setSelectedCategory("ALL");
    navigate("/filter");
  };

  const derivedCategories = useMemo(() => {
    if (categoryNames.length > 0) return categoryNames;
    const set = new Set<string>();
    allCars.forEach((c) => getCarCategories(c).forEach((name) => set.add(name)));
    return Array.from(set);
  }, [categoryNames, allCars]);

  const filteredCars = useMemo(() => {
    let list = allCars.filter((car) => matchesPriceFilter(car.dailyRate, priceFilter));
    if (selectedCategory !== "ALL") {
      list = list.filter((c) => carMatchesCategory(c, selectedCategory, selectedCategory));
    }
    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => (a.dailyRate || 0) - (b.dailyRate || 0));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => (b.dailyRate || 0) - (a.dailyRate || 0));
    }
    return list;
  }, [allCars, priceFilter, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      {/* Top Filter Results Header */}
      <section className="w-full bg-gradient-to-b from-[#12141e] via-[#0b0d14] to-[#07080b] border-b border-neutral-800 py-8 sm:py-10 px-4 sm:px-8 lg:px-12">
        <div className="w-full max-w-[1860px] mx-auto space-y-4">
          <nav className="flex items-center gap-2 text-xs text-neutral-400">
            <Link to="/" className="hover:text-[#FFE600] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-[#FFE600] font-bold">Filtered Fleet</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFE600] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>DAILY RATE FILTER RESULTS</span>
              </span>
              <h1 className="text-2xl sm:text-4xl font-black text-white font-cinzel uppercase tracking-tight">
                {rangeLabel ? (
                  <>
                    CARS FOR <span className="text-[#FFE600]">{rangeLabel}</span>
                  </>
                ) : (
                  <>
                    ALL <span className="text-[#FFE600]">FLEET VEHICLES</span>
                  </>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-400">
                {isLoadingCars
                  ? "Loading matching vehicles from Dubai fleet..."
                  : `Showing ${filteredCars.length} of ${allCars.length} luxury vehicles matching your selected rate.`}
              </p>
            </div>

            {/* Category & Sort Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {derivedCategories.length > 0 && (
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-[#12141e] border border-neutral-700 hover:border-[#FFE600] text-white text-xs font-bold px-3 py-2 rounded-none outline-none cursor-pointer"
                >
                  <option value="ALL">All Categories</option>
                  {derivedCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}

              <div className="inline-flex items-center gap-1.5 bg-[#12141e] border border-neutral-700 px-3 py-2 text-xs">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#FFE600]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-white font-bold outline-none cursor-pointer"
                >
                  <option value="order" className="bg-[#12141e]">Featured Order</option>
                  <option value="price-asc" className="bg-[#12141e]">Price: Low to High</option>
                  <option value="price-desc" className="bg-[#12141e]">Price: High to Low</option>
                </select>
              </div>

              {isPriceFilterOn && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-[#FFE600] text-xs font-bold uppercase text-neutral-200 hover:text-[#FFE600] cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Results Grid */}
      <main className="flex-1 w-full bg-[#07080b] py-10 sm:py-12 px-2.5 sm:px-5 lg:px-8">
        <div className="w-full max-w-[1860px] mx-auto space-y-6">
          {isPriceFilterOn && (
            <ActivePriceFilterBanner
              rangeLabel={rangeLabel}
              onClear={handleClearAll}
              totalBeforeFilter={allCars.length}
              filteredCount={filteredCars.length}
            />
          )}

          {isLoadingCars && allCars.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {Array.from({ length: 8 }).map((_, skIdx) => (
                <div
                  key={`filter-skeleton-${skIdx}`}
                  className="bg-[#0f1118] border border-neutral-800 rounded-none overflow-hidden flex flex-col justify-between shadow-md"
                >
                  <div className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-neutral-800/70 animate-pulse" />
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="h-3 w-20 bg-neutral-800 animate-pulse" />
                    <div className="h-5 w-40 bg-neutral-800 animate-pulse" />
                    <div className="h-8 w-full bg-neutral-800 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCars.length === 0 ? (
            <div className="bg-[#0f1118] border border-neutral-800 py-16 px-4 text-center space-y-4">
              <p className="text-lg sm:text-xl font-black uppercase text-white font-cinzel">
                No vehicles found in {rangeLabel || "this price range"}
              </p>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto">
                Try adjusting your minimum or maximum daily rate using the Filter button in the top bar, or reset to browse all {allCars.length} cars.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-6 py-3 bg-[#FFE600] hover:bg-yellow-400 text-black font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Show All Cars ({allCars.length})
                </button>
                <a
                  href={buildWhatsAppUrl(`Hi Luxora Drive, I am looking for a car in the ${rangeLabel || "custom"} range in Dubai.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 bg-[#1E7E34] hover:bg-white text-white hover:text-black font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  Ask on WhatsApp (+91 9953255154)
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {filteredCars.map((card, cardIdx) => {
                const isFlash = isFlashDealActiveNow(
                  card.flashSale ?? { active: Boolean((card as any).isFlashSale) },
                  nowTick
                );
                const flashRemSec = isFlash ? getFlashRemainingSeconds(card.flashSale?.endsAt, nowTick) : null;
                const cardImageIndex = cardImageIndices[card.id] || 0;
                const cardImgs = card.images && card.images.length > 0 ? card.images : [];
                const activeIdx = cardImgs.length > 0 ? cardImageIndex % cardImgs.length : 0;

                const dailyPct =
                  card.originalDailyRate > card.dailyRate
                    ? `${Math.round(((card.originalDailyRate - card.dailyRate) / card.originalDailyRate) * 100)}%`
                    : "";

                const monthlyCalc = computeMonthlyDiscount(card.dailyRate, card.monthlyRate, card.originalMonthlyRate);
                const monthlyOriginalRate = monthlyCalc.baseTotal;
                const monthlyPct = monthlyCalc.discountPercent > 0 ? `SAVE ${monthlyCalc.discountPercent}%` : "";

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
                    {isFlash && (
                      <div className="absolute top-0 left-0 z-30 bg-[#22396F] text-white font-black text-[10px] tracking-widest uppercase px-3 py-1 flex items-center gap-2 shadow-md rounded-none">
                        <Zap className="w-3.5 h-3.5 fill-[#FFE600] text-[#FFE600] animate-bounce shrink-0" />
                        <span>{card.flashSale?.badgeText || "FLASH SALE SPECIAL OFFER"}</span>
                        {flashRemSec !== null && (
                          <span className="font-mono text-[10px] bg-black/50 px-1.5 py-0.5 text-[#FFE600] border border-white/20">
                            {formatFlashHoursTimer(flashRemSec)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Car Preview Box with Drag-to-Slide + Chevrons */}
                    <div
                      {...getDragProps(
                        card.id,
                        cardImgs.length,
                        () => handleCardPrevImage(card.id, cardImgs.length),
                        () => handleCardNextImage(card.id, cardImgs.length)
                      )}
                      className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-black overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y rounded-none"
                    >
                      {cardImgs.length > 1 && (
                        <>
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
                        </>
                      )}

                      <div className="absolute bottom-3 inset-x-0 flex justify-center items-center gap-1.5 z-20 pointer-events-none">
                        {cardImgs.map((_, dotIdx) =>
                          activeIdx === dotIdx ? (
                            <span key={dotIdx} className="w-5 h-2 rounded-none bg-[#FFE600] shadow" />
                          ) : (
                            <span key={dotIdx} className="w-2 h-2 rounded-none bg-white/60" />
                          )
                        )}
                      </div>

                      {/* Festive Christmas Corners & Bottom Ice Overlay */}
                      <ChristmasCardImageOverlay />

                      <a
                        href="tel:+919953255154"
                        onClick={(e) => e.stopPropagation()}
                        className="group/call absolute right-3 top-3 w-8 h-8 rounded-full bg-[#B30006] hover:bg-white text-white hover:text-black flex items-center justify-center shadow-md cursor-pointer transition-all hover:scale-110 active:scale-95 z-30 animate-pulse"
                        title="Call +91 9953255154"
                      >
                        <Phone className="w-4 h-4 fill-white group-hover/call:fill-black group-hover/call:text-black transition-colors" />
                      </a>

                      {(cardImgs[activeIdx] || cardImgs[0]) && (
                        <img
                          src={cardImgs[activeIdx] || cardImgs[0]}
                          alt={`${card.name} - View ${activeIdx + 1}`}
                          loading={cardIdx < 8 ? "eager" : "lazy"}
                          decoding="async"
                          fetchPriority={cardIdx < 4 ? "high" : "auto"}
                          draggable={false}
                          style={getImageStyle(card.id)}
                          className="absolute inset-0 w-full h-full object-contain object-center block select-none pointer-events-none z-10"
                          key={`${card.id}-${activeIdx}`}
                        />
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="p-4 sm:p-5 pb-8 sm:pb-9 space-y-3 flex-1 flex flex-col justify-between rounded-none text-white">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-medium block uppercase text-neutral-400 line-clamp-1">
                            {getCarCategories(card).join(" • ") || card.category}
                          </span>
                          <h3 className="text-sm sm:text-base font-semibold font-cinzel leading-tight mt-0.5 text-white line-clamp-1">
                            {card.name}
                          </h3>
                        </div>
                        <ChristmasTitleBadge />
                      </div>

                      <div className="space-y-1 pt-0.5">
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-baseline gap-1">
                            <span className="text-sm sm:text-base font-semibold leading-none text-white">
                              {formatPrice(card.dailyRate)}
                            </span>
                            <span className="text-[10px] sm:text-xs font-normal text-neutral-400">
                              / Day
                            </span>
                          </div>
                          {dailyPct && (
                            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                              <span className="text-neutral-500 line-through">
                                {formatPrice(card.originalDailyRate)}
                              </span>
                              <span className="font-medium text-[#FFE600]">{dailyPct}</span>
                            </div>
                          )}
                        </div>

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
                              <span className="font-medium text-[#FFE600]">{monthlyPct}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-[11px] font-normal text-neutral-300 pt-0.5">
                        <span>• {card.location || "Al Barsha"}</span>
                        <span>• Min Age {card.minAge || 21}</span>
                      </div>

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
                          className="group bg-[#1E7E34] hover:bg-white text-white hover:text-black border border-[#1E7E34] hover:border-white py-2.5 px-2 font-medium text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors text-center cursor-pointer"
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

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEnquiryCar({
                              id: card.id,
                              name: card.name,
                              images: cardImgs,
                              dailyRate: card.dailyRate,
                              selectedPlanLabel: "Daily / Monthly Inquiry",
                            });
                          }}
                          className="group bg-[#FFE600] hover:bg-white text-black font-semibold text-xs py-2.5 px-2 flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-black shrink-0" />
                          <span>Inquire Now</span>
                        </button>
                      </div>
                    </div>
                    <ChristmasCardBottomDecor />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <CarEnquiryModal
        car={enquiryCar}
        onClose={() => setEnquiryCar(null)}
        formatPrice={formatPrice}
      />

      <SiteFooter />
    </div>
  );
}

export default PriceFilterPage;
