import { useState, useEffect } from "react";
import { createFileRoute, Link, useParams } from "@/lib/router";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CarEnquiryModal } from "@/components/layout/CarEnquiryModal";
import {
  getCarByIdServerFn,
  getCachedCarByIdSync,
  onCarsUpdated,
} from "@/lib/cars-api";
import { type CarDocument } from "@/types/car";
import { DEFAULT_CAR_PLACEHOLDER_IMAGE } from "@/data/cars";
import { getCurrencyConfig, useSyncedCurrency } from "@/lib/price-filter";
import { useDragSlider } from "@/lib/drag-slider";
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Key,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from "lucide-react";

export const Route = createFileRoute("/lease-to-own/$carId" as any)({
  head: () => ({
    meta: [
      { title: "Lease to Own Offer | Luxora Drive Dubai" },
      {
        name: "description",
        content:
          "View Lease to Own down payment, monthly payment, duration and total ownership price for this luxury vehicle at Luxora Drive Dubai.",
      },
    ],
  }),
  component: LeaseToOwnDetailPage,
});

const OWNERSHIP_STEPS = [
  { num: 1, label: "Choose Plan" },
  { num: 2, label: "Documents" },
  { num: 3, label: "Drive Now" },
  { num: 4, label: "Own the Car" },
];

export function LeaseToOwnDetailPage() {
  const { carId } = useParams<{ carId: string }>();
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency("AED");
  const [car, setCar] = useState<CarDocument | null>(() =>
    carId ? getCachedCarByIdSync(carId) || null : null
  );
  const [loading, setLoading] = useState<boolean>(() => !(carId && getCachedCarByIdSync(carId)));

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  const {
    getDragProps: getHeroDragProps,
    getImageStyle: getHeroImageStyle,
    consumeSuppressedClick: consumeHeroSuppressedClick,
  } = useDragSlider();
  const {
    getDragProps: getLbDragProps,
    getImageStyle: getLbImageStyle,
    consumeSuppressedClick: consumeLbSuppressedClick,
  } = useDragSlider();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveImageIndex(0);

    if (!carId) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    const cached = getCachedCarByIdSync(carId);
    if (cached) {
      setCar(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }

    getCarByIdServerFn({ data: { id: carId } })
      .then((found) => {
        if (isMounted) {
          setCar(found || null);
          if (found) {
            document.title = `${found.name} — Lease to Own | Luxora Drive Dubai`;
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    const unsub = onCarsUpdated(() => {
      getCarByIdServerFn({ data: { id: carId } })
        .then((found) => {
          if (isMounted && found) setCar(found);
        })
        .catch(() => {});
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, [carId]);

  useEffect(() => {
    if (!isLightboxOpen || typeof document === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isLightboxOpen]);

  const formatPrice = (aedAmount: number) => {
    const cfg = getCurrencyConfig(selectedCurrency);
    const val = Math.round((Number(aedAmount) || 0) * cfg.rate);
    return `${cfg.symbol}${val.toLocaleString()}`;
  };

  if (loading && !car) {
    return (
      <div className="min-h-screen bg-[#07080b] text-white flex flex-col">
        <SiteNavbar
          selectedCurrency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
        />
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-7 aspect-[16/10] bg-neutral-900 border border-neutral-800" />
            <div className="lg:col-span-5 space-y-4">
              <div className="h-9 w-3/4 bg-neutral-800" />
              <div className="h-64 bg-neutral-900 border border-neutral-800" />
              <div className="h-12 bg-[#FFE600]/20" />
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-[#07080b] text-white flex flex-col">
        <SiteNavbar
          selectedCurrency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
        />
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="text-3xl font-semibold uppercase text-white">Vehicle Not Found</h1>
          <p className="text-sm text-neutral-400 max-w-md">
            This Lease to Own vehicle offer is currently unavailable.
          </p>
          <Link
            to="/lease-to-own"
            className="inline-flex items-center gap-2 bg-[#FFE600] hover:bg-white text-black font-semibold text-xs uppercase px-6 py-3 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Lease to Own</span>
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const carImages =
    Array.isArray(car.images) && car.images.length > 0
      ? car.images
      : [DEFAULT_CAR_PLACEHOLDER_IMAGE];

  const lease = car.leaseToOwn;
  const downPayment = Number(lease?.downPayment) || 0;
  const monthlyPayment = Number(lease?.monthlyPrice) || Number(car.monthlyRate) || 0;
  const durationMonths = Number(lease?.durationMonths) > 0 ? Number(lease?.durationMonths) : 24;
  const computedTotal = downPayment + monthlyPayment * Math.max(1, durationMonths - 1);
  const totalOwnPrice = Number(lease?.totalOwnPrice) > 0 ? Number(lease?.totalOwnPrice) : computedTotal;

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : carImages.length - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev < carImages.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
      />

      <main className="flex-1 w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 py-4 sm:py-6 space-y-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-neutral-400 flex-wrap">
          <Link to="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
          <Link to="/lease-to-own" className="hover:text-white transition-colors">
            Lease to Own
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
          <span className="text-[#FFE600] font-medium truncate max-w-[240px] sm:max-w-none">
            {car.name}
          </span>
        </nav>

        {/* Top 2-Column Lease to Own Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-10 items-start">
          {/* Left Column: Car Images (same interactive showcase + thumbnails) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[500px] min-h-[260px] sm:min-h-[340px] bg-black border border-neutral-800 overflow-hidden group shadow-2xl">
              {carImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Previous view"
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#FFE600] hover:text-amber-300 hover:scale-110 active:scale-95 transition-all z-30 cursor-pointer drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                  >
                    <ChevronLeft className="w-8 h-8 stroke-[3]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Next view"
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#FFE600] hover:text-amber-300 hover:scale-110 active:scale-95 transition-all z-30 cursor-pointer drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                  >
                    <ChevronRight className="w-8 h-8 stroke-[3]" />
                  </button>
                </>
              )}

              <div
                {...getHeroDragProps(
                  `lto-hero-${car.id}`,
                  carImages.length,
                  handlePrevImage,
                  handleNextImage
                )}
                onClick={() => {
                  if (consumeHeroSuppressedClick()) return;
                  setLightboxZoom(1);
                  setIsLightboxOpen(true);
                }}
                title="Drag to slide photos or click to enlarge"
                className="w-full h-full flex items-center justify-center relative cursor-grab active:cursor-grabbing overflow-hidden touch-pan-y"
              >
                <img
                  src={carImages[activeImageIndex] || carImages[0]}
                  alt={`${car.name} view ${activeImageIndex + 1}`}
                  draggable={false}
                  style={getHeroImageStyle(`lto-hero-${car.id}`)}
                  className="w-full h-full object-contain object-center select-none pointer-events-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setLightboxZoom(1);
                  setIsLightboxOpen(true);
                }}
                className="absolute bottom-3 left-3 z-30 text-[10px] font-semibold uppercase tracking-wider bg-black/80 hover:bg-[#FFE600] text-white hover:text-black border border-white/20 hover:border-[#FFE600] px-2.5 py-1 backdrop-blur-md transition-colors cursor-pointer"
              >
                VIEW ALL ({carImages.length})
              </button>

              <div className="absolute bottom-3 right-3 z-30 text-[10px] font-mono font-medium bg-black/80 border border-white/20 text-white px-2.5 py-1 backdrop-blur-md">
                {activeImageIndex + 1} / {carImages.length}
              </div>
            </div>

            {carImages.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 sm:gap-2.5">
                {carImages.map((imgSrc, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative aspect-video border p-0 bg-black flex items-center justify-center cursor-pointer overflow-hidden transition-all shadow-md ${
                      activeImageIndex === idx
                        ? "border-2 border-[#FFE600] shadow-[0_0_12px_rgba(255,230,0,0.4)]"
                        : "border-neutral-800 hover:border-neutral-600 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={`${car.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-contain p-0.5 pointer-events-none"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Car Name + Choose Your Ownership + Get This Car Now */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <h1 className="text-2xl sm:text-3xl xl:text-4xl font-semibold text-white tracking-tight leading-tight uppercase font-poster">
                {car.name}
              </h1>
            </div>

            {/* Choose Your Ownership Card */}
            <div className="bg-[#12141f] border border-neutral-800 p-5 sm:p-6 space-y-5 shadow-2xl">
              <div className="border-b border-neutral-800 pb-3">
                <h2 className="text-base sm:text-lg font-semibold text-white uppercase tracking-wide">
                  Choose Your <span className="text-[#FFE600]">Ownership</span>
                </h2>
              </div>

              <div className="space-y-3.5 text-sm">
                {/* Down Payment */}
                <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#0b0d14] border border-neutral-800">
                  <span className="text-xs sm:text-sm text-neutral-300 font-medium">
                    Down Payment
                  </span>
                  <span className="text-base sm:text-lg font-semibold text-white whitespace-nowrap">
                    {formatPrice(downPayment)}
                  </span>
                </div>

                {/* Monthly Payment (From 2nd Month) */}
                <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#0b0d14] border border-neutral-800">
                  <div>
                    <span className="text-xs sm:text-sm text-neutral-300 font-medium block">
                      Monthly Payment
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      (from 2nd month)
                    </span>
                  </div>
                  <span className="text-base sm:text-lg font-semibold text-white whitespace-nowrap">
                    {formatPrice(monthlyPayment)}{" "}
                    <span className="text-xs font-normal text-neutral-400">/ Month</span>
                  </span>
                </div>

                {/* Duration */}
                <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#0b0d14] border border-neutral-800">
                  <span className="text-xs sm:text-sm text-neutral-300 font-medium">
                    Duration
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-white whitespace-nowrap">
                    {durationMonths} Months
                  </span>
                </div>

                {/* Total to Own Car Price */}
                <div className="flex items-center justify-between gap-3 px-4 py-4 bg-[#1c1f2e] border-2 border-[#FFE600]">
                  <span className="text-xs sm:text-sm text-[#FFE600] font-semibold uppercase tracking-wider">
                    Total to Own Car Price
                  </span>
                  <span className="text-lg sm:text-xl font-semibold text-[#FFE600] whitespace-nowrap">
                    {formatPrice(totalOwnPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Single Action Button: Get This Car Now */}
            <button
              type="button"
              onClick={() => setIsEnquiryOpen(true)}
              className="w-full py-3.5 px-6 bg-[#FFE600] hover:bg-white text-black font-semibold text-sm uppercase tracking-wider rounded-none shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Key className="w-4 h-4 text-black" />
              <span>Get This Car Now</span>
            </button>
          </div>
        </div>

        {/* =====================================================================
            EASY STEPS TO OWN THIS CAR (Matches Reference Design in Dark Gold Theme)
            ===================================================================== */}
        <section className="bg-[#0e1018] border border-neutral-800 p-6 sm:p-10 shadow-2xl space-y-8 sm:space-y-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#1a1d2b] border border-neutral-700 flex items-center justify-center shrink-0 text-[#FFE600]">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-[28px] font-semibold text-white tracking-tight leading-tight">
                Easy Steps to Own This Car
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
                A simple and transparent process
              </p>
            </div>
          </div>

          {/* 4-Step Connected Horizontal Stepper */}
          <div className="relative pt-2 pb-2">
            {/* Horizontal Connecting Line across Steps 1 to 4 (desktop/tablet) */}
            <div
              className="hidden sm:block absolute top-[26px] left-[12.5%] right-[12.5%] h-px bg-neutral-700/80 z-0"
              aria-hidden="true"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-4 relative z-10">
              {OWNERSHIP_STEPS.map((step) => {
                const isFirst = step.num === 1;
                return (
                  <div
                    key={step.num}
                    className="flex flex-col items-center text-center gap-3"
                  >
                    <div
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-sm sm:text-base font-semibold transition-all ${
                        isFirst
                          ? "bg-[#FFE600] text-black shadow-[0_0_20px_rgba(255,230,0,0.45)]"
                          : "bg-[#151824] text-neutral-300 border border-neutral-700"
                      }`}
                    >
                      {step.num}
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-white tracking-tight">
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Fullscreen Image Lightbox */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-[99999] h-[100dvh] w-screen bg-black/95 backdrop-blur-xl flex flex-col justify-between p-0 sm:p-5 select-none animate-in fade-in duration-200 overflow-hidden"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3 text-white z-20 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs sm:text-sm font-medium text-white truncate">
              {car.name} ({activeImageIndex + 1}/{carImages.length})
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
                disabled={lightboxZoom <= 1}
                className="w-8 h-8 bg-neutral-900 border border-neutral-700 text-white hover:bg-[#FFE600] hover:text-black disabled:opacity-40 flex items-center justify-center cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxZoom(1)}
                className="px-2 h-8 bg-neutral-900 border border-neutral-700 text-xs font-mono text-white hover:text-[#FFE600] flex items-center gap-1 cursor-pointer"
                aria-label="Reset zoom"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{Math.round(lightboxZoom * 100)}%</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))))}
                disabled={lightboxZoom >= 3}
                className="w-8 h-8 bg-neutral-900 border border-neutral-700 text-white hover:bg-[#FFE600] hover:text-black disabled:opacity-40 flex items-center justify-center cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="w-8 h-8 bg-neutral-900 border border-neutral-700 text-white hover:bg-[#FFE600] hover:text-black flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            {...(lightboxZoom === 1
              ? getLbDragProps(
                  `lto-lb-${car.id}`,
                  carImages.length,
                  handlePrevImage,
                  handleNextImage
                )
              : {})}
            onClick={(e) => {
              e.stopPropagation();
              if (consumeLbSuppressedClick()) return;
            }}
            className="relative flex-1 w-full flex items-center justify-center overflow-hidden min-h-0"
          >
            {carImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevImage();
                  }}
                  aria-label="Previous image"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#FFE600] hover:scale-110 z-30 cursor-pointer"
                >
                  <ChevronLeft className="w-8 h-8 stroke-[3]" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextImage();
                  }}
                  aria-label="Next image"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#FFE600] hover:scale-110 z-30 cursor-pointer"
                >
                  <ChevronRight className="w-8 h-8 stroke-[3]" />
                </button>
              </>
            )}

            <img
              src={carImages[activeImageIndex] || carImages[0]}
              alt={`${car.name} enlarged view`}
              draggable={false}
              style={{
                ...(lightboxZoom === 1 ? getLbImageStyle(`lto-lb-${car.id}`) : {}),
                transform:
                  lightboxZoom > 1
                    ? `scale(${lightboxZoom})`
                    : getLbImageStyle(`lto-lb-${car.id}`)?.transform,
              }}
              className="max-w-full max-h-full object-contain select-none"
            />
          </div>
        </div>
      )}

      {/* Enquiry Modal for Get This Car Now */}
      <CarEnquiryModal
        car={
          isEnquiryOpen
            ? {
                id: car.id,
                name: car.name,
                images: carImages,
                dailyRate: monthlyPayment,
                selectedPlanLabel: `Lease to Own — Down: ${formatPrice(downPayment)}, Monthly (from 2nd month): ${formatPrice(monthlyPayment)}, Duration: ${durationMonths} Months, Total: ${formatPrice(totalOwnPrice)}`,
              }
            : null
        }
        onClose={() => setIsEnquiryOpen(false)}
        formatPrice={formatPrice}
      />
    </div>
  );
}

export default LeaseToOwnDetailPage;
