import { useState, useEffect, useMemo } from "react";
import { createFileRoute, useNavigate, Link } from "@/lib/router";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  getCarsServerFn,
  sortCarsByOrder,
  getCachedCarsSync,
  hasFullCarsInMemorySync,
  onCarsUpdated,
} from "@/lib/cars-api";
import { type CarDocument } from "@/types/car";
import { DEFAULT_CAR_PLACEHOLDER_IMAGE } from "@/data/cars";
import leaseOwnImg from "@/assets/leaseown.webp";
import { getCurrencyConfig, useSyncedCurrency } from "@/lib/price-filter";
import { useDragSlider } from "@/lib/drag-slider";
import { ChevronRight, ArrowRight, Key } from "lucide-react";

export const Route = createFileRoute("/lease-to-own" as any)({
  head: () => ({
    meta: [
      { title: "Lease to Own | Luxora Drive Luxury Car Ownership Dubai" },
      {
        name: "description",
        content:
          "Explore Luxora Drive Lease to Own luxury cars and SUVs in Dubai with flexible monthly & yearly plans and simple ownership terms.",
      },
    ],
  }),
  component: LeaseToOwnPage,
});

export function LeaseToOwnPage() {
  const navigate = useNavigate();
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency("AED");

  const [cars, setCars] = useState<CarDocument[]>(() =>
    hasFullCarsInMemorySync() ? sortCarsByOrder(getCachedCarsSync() || []) : []
  );
  const [loading, setLoading] = useState<boolean>(() => !hasFullCarsInMemorySync());
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});
  const { getDragProps, getImageStyle, consumeSuppressedClick } = useDragSlider();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Lease to Own | Luxora Drive Dubai";

    let isMounted = true;
    const loadCars = () => {
      getCarsServerFn({ data: { slim: true } })
        .then((serverCars) => {
          if (isMounted && Array.isArray(serverCars)) {
            setCars(sortCarsByOrder(serverCars));
          }
        })
        .catch(() => {})
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    };

    loadCars();
    const unsubscribe = onCarsUpdated(() => {
      getCarsServerFn({ data: { forceRefresh: true, slim: true } })
        .then((serverCars) => {
          if (isMounted && Array.isArray(serverCars)) {
            setCars(sortCarsByOrder(serverCars));
          }
        })
        .catch(() => {});
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const leaseCars = useMemo(
    () => cars.filter((c) => Boolean(c.leaseToOwn?.active)),
    [cars]
  );

  const formatPrice = (aedAmount: number) => {
    const cfg = getCurrencyConfig(selectedCurrency);
    const val = Math.round((Number(aedAmount) || 0) * cfg.rate);
    return `${cfg.symbol}${val.toLocaleString()}`;
  };

  const handleCardPrevImage = (id: string, total: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (total <= 1) return;
    setCardImageIndices((prev) => {
      const cur = prev[id] || 0;
      return { ...prev, [id]: cur > 0 ? cur - 1 : total - 1 };
    });
  };

  const handleCardNextImage = (id: string, total: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (total <= 1) return;
    setCardImageIndices((prev) => {
      const cur = prev[id] || 0;
      return { ...prev, [id]: cur < total - 1 ? cur + 1 : 0 };
    });
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
      />

      <main className="flex-1 w-full">
        {/* Top CTA Banner Image (leaseown.webp) */}
        <section className="w-full bg-[#07080b] border-b border-neutral-800 p-0 m-0 overflow-hidden">
          <div className="w-full overflow-hidden relative bg-[#07080b]">
            <img
              src={leaseOwnImg}
              alt="Luxora Drive Lease to Own"
              className="w-full h-auto max-h-[560px] object-cover object-center block"
            />
          </div>
        </section>

        {/* Top Hero Header */}
        <section className="w-full bg-gradient-to-b from-[#12141e] via-[#0b0d14] to-[#07080b] border-b border-neutral-800 py-8 sm:py-12 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1600px] mx-auto space-y-4">
            <nav className="flex items-center gap-2 text-xs text-neutral-400">
              <Link to="/" className="hover:text-[#FFE600] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
              <span className="text-[#FFE600] font-medium">Lease to Own</span>
            </nav>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-3xl">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#FFE600]">
                  <Key className="w-3.5 h-3.5" />
                  <span>FLEXIBLE VEHICLE OWNERSHIP DUBAI</span>
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white uppercase font-poster tracking-tight leading-tight">
                  Lease to <span className="text-[#FFE600]">Own</span>
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-2xl">
                  Drive your dream luxury car or SUV today with flexible monthly &amp; yearly Lease-to-Own plans in
                  Dubai. Transparent pricing with an easy path to full ownership.
                </p>
              </div>

              <div className="px-4 py-2 bg-[#11131b] border border-neutral-800 text-xs text-neutral-300 self-start md:self-auto">
                <span className="text-[#FFE600] font-semibold">{leaseCars.length}</span>{" "}
                {leaseCars.length === 1 ? "Vehicle" : "Vehicles"} Available
              </div>
            </div>
          </div>
        </section>

        {/* Lease to Own Grid */}
        <section className="w-full py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1600px] mx-auto">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-[#12141c] border border-neutral-800 overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[16/10] bg-neutral-900" />
                    <div className="p-5 space-y-3">
                      <div className="h-5 w-3/4 bg-neutral-800" />
                      <div className="h-4 w-1/2 bg-neutral-800" />
                      <div className="h-4 w-1/2 bg-neutral-800" />
                      <div className="h-10 w-full bg-[#FFE600]/20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : leaseCars.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {leaseCars.map((card, cardIdx) => {
                  const cardImgs =
                    Array.isArray(card.images) && card.images.length > 0
                      ? card.images
                      : [DEFAULT_CAR_PLACEHOLDER_IMAGE];
                  const activeImgIdx = (cardImageIndices[card.id] || 0) % cardImgs.length;
                  const monthlyVal =
                    Number(card.leaseToOwn?.monthlyPrice) || Number(card.monthlyRate) || 0;
                  const yearlyVal =
                    Number(card.leaseToOwn?.yearlyPrice) || monthlyVal * 12;

                  return (
                    <div
                      key={card.id}
                      onClick={() => {
                        if (consumeSuppressedClick()) return;
                        navigate({ to: "/lease-to-own/$carId", params: { carId: card.id } });
                      }}
                      className="bg-[#12141c] border border-neutral-800 hover:border-[#FFE600]/70 rounded-none shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col justify-between group cursor-pointer"
                    >
                      {/* Car Image Box with multi-image drag & chevrons */}
                      <div
                        {...getDragProps(
                          `lto-${card.id}`,
                          cardImgs.length,
                          () => handleCardPrevImage(card.id, cardImgs.length),
                          () => handleCardNextImage(card.id, cardImgs.length)
                        )}
                        className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-black overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y"
                      >
                        {cardImgs.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => handleCardPrevImage(card.id, cardImgs.length, e)}
                              aria-label="Previous view"
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-medium text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                            >
                              &lt;
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleCardNextImage(card.id, cardImgs.length, e)}
                              aria-label="Next view"
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-medium text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                            >
                              &gt;
                            </button>
                            <div className="absolute bottom-2.5 inset-x-0 flex justify-center items-center gap-1.5 z-20 pointer-events-none">
                              {cardImgs.map((_, dotIdx) =>
                                activeImgIdx === dotIdx ? (
                                  <span key={dotIdx} className="w-5 h-1.5 bg-[#FFE600] shadow" />
                                ) : (
                                  <span key={dotIdx} className="w-1.5 h-1.5 rounded-full bg-white/60" />
                                )
                              )}
                            </div>
                          </>
                        )}

                        <img
                          src={cardImgs[activeImgIdx] || cardImgs[0]}
                          alt={`${card.name} - View ${activeImgIdx + 1}`}
                          loading={cardIdx < 8 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                          style={getImageStyle(`lto-${card.id}`)}
                          className="absolute inset-0 w-full h-full object-contain object-center block select-none pointer-events-none z-10"
                        />
                      </div>

                      {/* Card Body: Car Name + Monthly & Yearly Price ONLY + View Offer Button ONLY */}
                      <div className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-between text-white">
                        <div className="space-y-3">
                          <h3 className="text-sm sm:text-base font-semibold text-white leading-snug line-clamp-1">
                            {card.name}
                          </h3>

                          {/* Monthly & Yearly Prices */}
                          <div className="space-y-1.5 pt-0.5">
                            <div className="flex items-baseline justify-between">
                              <span className="text-xs text-neutral-400">Monthly</span>
                              <div className="flex items-baseline gap-1">
                                <span className="text-sm sm:text-base font-semibold text-white leading-none">
                                  {formatPrice(monthlyVal)}
                                </span>
                                <span className="text-[11px] text-neutral-400 font-normal">/ Month</span>
                              </div>
                            </div>

                            <div className="flex items-baseline justify-between">
                              <span className="text-xs text-neutral-400">Yearly</span>
                              <div className="flex items-baseline gap-1">
                                <span className="text-sm sm:text-base font-semibold text-[#FFE600] leading-none">
                                  {formatPrice(yearlyVal)}
                                </span>
                                <span className="text-[11px] text-neutral-400 font-normal">/ Year</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* View Offer Button Only */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate({ to: "/lease-to-own/$carId", params: { carId: card.id } });
                          }}
                          className="w-full flex items-center justify-center gap-2 bg-[#FFE600] hover:bg-white text-black py-2.5 px-4 rounded-none text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          <span>View Offer</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-20 text-center border border-neutral-800 bg-[#0d0f17] p-8 space-y-4">
                <div className="w-16 h-16 mx-auto bg-neutral-900 border border-neutral-800 flex items-center justify-center text-[#FFE600]">
                  <Key className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-semibold text-white uppercase tracking-wider">
                  No Lease to Own Vehicles Selected Yet
                </h2>
                <p className="text-sm text-neutral-400 max-w-md mx-auto">
                  Select cars in the Admin Panel under the Lease to Own tab to showcase them here with monthly &amp;
                  yearly ownership plans.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#FFE600] hover:bg-white text-black font-semibold text-xs uppercase tracking-wider transition-colors"
                >
                  <span>Back to Fleet Home</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default LeaseToOwnPage;
