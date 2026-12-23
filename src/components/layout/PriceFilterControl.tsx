import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { SlidersHorizontal, X, RotateCcw, Check } from "lucide-react";
import { useNavigate } from "@/lib/router";
import {
  CURRENCIES,
  type CurrencyCode,
  getCurrencyConfig,
  usePriceFilter,
  setSavedCurrency,
  isPriceFilterActive,
} from "@/lib/price-filter";

interface PriceFilterControlProps {
  activeCurrency: CurrencyCode;
  onCurrencyChange?: (code: CurrencyCode) => void;
  canShowIntroHint?: boolean;
  lightSurface?: boolean;
}

const FILTER_HINT_MESSAGE = "Find Your Dream Car With Luxora Filter";
let hasShownFilterHintOnce = false;

const PRESET_BANDS_AED = [
  { label: "Budget", minAed: null, maxAed: 1000 },
  { label: "Mid Luxury", minAed: 1000, maxAed: 2500 },
  { label: "Supercar", minAed: 2500, maxAed: 5000 },
  { label: "Hyper / VIP", minAed: 5000, maxAed: null },
];

export function PriceFilterControl({
  activeCurrency,
  onCurrencyChange,
  canShowIntroHint = true,
  lightSurface = false,
}: PriceFilterControlProps) {
  const navigate = useNavigate();
  const { priceFilter, isActive, applyFilter, clearFilter } = usePriceFilter();
  const [isOpen, setIsOpen] = useState(false);
  const [showFilterHint, setShowFilterHint] = useState(false);
  const [typedLength, setTypedLength] = useState(0);

  // Show upward target arrow + typing message once when website opens, auto-hide after 5s
  useEffect(() => {
    if (!canShowIntroHint || hasShownFilterHintOnce) return;
    hasShownFilterHintOnce = true;
    setShowFilterHint(true);
    setTypedLength(0);

    let idx = 0;
    const typeInterval = setInterval(() => {
      idx += 1;
      setTypedLength(idx);
      if (idx >= FILTER_HINT_MESSAGE.length) {
        clearInterval(typeInterval);
      }
    }, 45);

    const hideTimer = setTimeout(() => {
      setShowFilterHint(false);
    }, 5000);

    return () => {
      clearInterval(typeInterval);
      clearTimeout(hideTimer);
    };
  }, [canShowIntroHint]);

  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(
    isActive ? priceFilter.currency : activeCurrency
  );
  const [minInput, setMinInput] = useState<string>(
    priceFilter.minPrice !== null ? String(priceFilter.minPrice) : ""
  );
  const [maxInput, setMaxInput] = useState<string>(
    priceFilter.maxPrice !== null ? String(priceFilter.maxPrice) : ""
  );

  // Sync draft state when opening modal or external filter updates
  useEffect(() => {
    if (isOpen) {
      setDraftCurrency(isActive ? priceFilter.currency : activeCurrency);
      setMinInput(priceFilter.minPrice !== null ? String(priceFilter.minPrice) : "");
      setMaxInput(priceFilter.maxPrice !== null ? String(priceFilter.maxPrice) : "");
    }
  }, [isOpen, isActive, priceFilter.currency, priceFilter.minPrice, priceFilter.maxPrice, activeCurrency]);

  // Close on Escape key & lock background scroll when open
  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const draftCurrencyConfig = getCurrencyConfig(draftCurrency);

  const handleSelectDraftCurrency = (nextCode: CurrencyCode) => {
    if (nextCode === draftCurrency) return;
    const prevRate = draftCurrencyConfig.rate;
    const nextRate = getCurrencyConfig(nextCode).rate;

    // Convert any entered numbers cleanly to the newly chosen currency
    if (minInput.trim() !== "") {
      const parsedMin = Number(minInput);
      if (Number.isFinite(parsedMin) && parsedMin >= 0) {
        const aedVal = parsedMin / prevRate;
        setMinInput(String(Math.round(aedVal * nextRate)));
      }
    }
    if (maxInput.trim() !== "") {
      const parsedMax = Number(maxInput);
      if (Number.isFinite(parsedMax) && parsedMax >= 0) {
        const aedVal = parsedMax / prevRate;
        setMaxInput(String(Math.round(aedVal * nextRate)));
      }
    }
    setDraftCurrency(nextCode);
  };

  const scaleFromAed = (aedVal: number | null): number | null => {
    if (aedVal === null) return null;
    const raw = aedVal * draftCurrencyConfig.rate;
    if (draftCurrency === "AED") return aedVal;
    return Math.round(raw / 10) * 10;
  };

  const handleApplyPreset = (minAed: number | null, maxAed: number | null) => {
    const scaledMin = scaleFromAed(minAed);
    const scaledMax = scaleFromAed(maxAed);
    setMinInput(scaledMin !== null ? String(scaledMin) : "");
    setMaxInput(scaledMax !== null ? String(scaledMax) : "");
  };

  const handleApply = (e?: React.FormEvent) => {
    e?.preventDefault();
    const rawMin = minInput.trim() === "" ? null : Number(minInput);
    const rawMax = maxInput.trim() === "" ? null : Number(maxInput);

    let finalMin = rawMin !== null && Number.isFinite(rawMin) && rawMin >= 0 ? Math.round(rawMin) : null;
    let finalMax = rawMax !== null && Number.isFinite(rawMax) && rawMax >= 0 ? Math.round(rawMax) : null;

    if (finalMin !== null && finalMax !== null && finalMin > finalMax) {
      [finalMin, finalMax] = [finalMax, finalMin];
    }

    // Sync active site currency so car cards show prices in user's selected currency
    setSavedCurrency(draftCurrency);
    onCurrencyChange?.(draftCurrency);

    const nextFilter = {
      minPrice: finalMin,
      maxPrice: finalMax,
      currency: draftCurrency,
    };

    if (isPriceFilterActive(nextFilter)) {
      applyFilter(nextFilter);
      setIsOpen(false);
      const params = new URLSearchParams();
      if (finalMin !== null) params.set("min", String(finalMin));
      if (finalMax !== null) params.set("max", String(finalMax));
      params.set("currency", draftCurrency);
      navigate(`/filter?${params.toString()}`);
      return;
    } else {
      clearFilter();
    }
    setIsOpen(false);
  };

  const handleClear = () => {
    setMinInput("");
    setMaxInput("");
    clearFilter();
    setIsOpen(false);
  };

  const activeCurrCfg = getCurrencyConfig(priceFilter.currency);

  return (
    <>
      {/* Icon-only Filter trigger placed to the LEFT of Currency + 5s typing callout below */}
      <div className="relative flex items-center">
        <button
          type="button"
          onClick={() => {
            setShowFilterHint(false);
            setIsOpen(true);
          }}
          aria-label="Filter cars by price range"
          title="Filter by Price Range"
          className={`relative flex items-center justify-center p-2 rounded-none border shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95 focus:outline-none ${
            lightSurface
              ? isActive
                ? "bg-white/70 hover:bg-white text-black border-black/30"
                : "bg-transparent hover:bg-black/10 text-black border-black/30"
              : isActive
                ? "bg-neutral-900/90 hover:bg-neutral-800 text-[#FFE600] border-neutral-700"
                : "bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border-neutral-700"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" />
          {isActive && (
            <span
              className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#FFE600]"
              aria-hidden="true"
            />
          )}
        </button>

        {showFilterHint && (
          <div
            className="absolute right-[-44px] sm:right-[-28px] top-full mt-2 z-[70] pointer-events-none flex flex-col items-end animate-in fade-in duration-200"
            role="status"
            aria-live="polite"
          >
            {/* Upward arrow targeting the filter icon directly above */}
            <div className="mr-[52px] sm:mr-[36px] -mb-0.5 text-[#FFE600] animate-bounce drop-shadow-[0_2px_6px_rgba(255,230,0,0.6)]">
              <svg
                width="16"
                height="18"
                viewBox="0 0 16 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M8 16V2M8 2L2 8M8 2L14 8"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Typing Message Box (dark luxury pill without yellow outline) */}
            <div className="bg-[#0d0f17]/95 backdrop-blur-md border border-neutral-700/80 px-3 py-1.5 shadow-2xl whitespace-nowrap">
              <span className="text-[11px] sm:text-xs font-medium text-white tracking-wide">
                {FILTER_HINT_MESSAGE.slice(0, typedLength)}
              </span>
              <span className="inline-block w-[2px] h-3.5 bg-[#FFE600] ml-0.5 align-middle animate-pulse" />
            </div>
          </div>
        )}
      </div>

      {/* Price Range & Currency Filter Modal (Portaled to document.body so navbar transforms never trap fixed positioning) */}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setIsOpen(false)}
          >
          <div
            className="w-full max-w-md bg-[#0f1118] border border-neutral-800 shadow-2xl rounded-none overflow-hidden text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-[#12141e] border-b border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-[#FFE600]/10 border border-[#FFE600]/40 flex items-center justify-center text-[#FFE600]">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-white">
                    Price Range Filter
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Filter cars by daily rate &amp; preferred currency
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Filter"
                className="w-8 h-8 flex items-center justify-center bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApply} className="p-5 space-y-5">
              {/* Currency Selector */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                  Select Currency
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {CURRENCIES.map((curr) => {
                    const selected = draftCurrency === curr.code;
                    return (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => handleSelectDraftCurrency(curr.code)}
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-bold uppercase border rounded-none cursor-pointer transition-all ${
                          selected
                            ? "bg-[#FFE600] text-black border-[#FFE600] shadow-sm"
                            : "bg-[#141724] text-neutral-300 border-neutral-800 hover:border-neutral-600 hover:text-white"
                        }`}
                      >
                        <span>{curr.flag}</span>
                        <span>{curr.code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Min & Max Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                    Min Price / Day
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-xs font-bold text-[#FFE600] pointer-events-none">
                      {draftCurrencyConfig.symbol.trim()}
                    </span>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="0"
                      value={minInput}
                      onChange={(e) => setMinInput(e.target.value)}
                      className={`w-full bg-[#141724] border border-neutral-700 focus:border-[#FFE600] outline-none text-sm font-bold text-white py-2.5 pr-3 rounded-none transition-colors ${
                        draftCurrency === "AED" ? "pl-11" : "pl-7"
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                    Max Price / Day
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-xs font-bold text-[#FFE600] pointer-events-none">
                      {draftCurrencyConfig.symbol.trim()}
                    </span>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="Any"
                      value={maxInput}
                      onChange={(e) => setMaxInput(e.target.value)}
                      className={`w-full bg-[#141724] border border-neutral-700 focus:border-[#FFE600] outline-none text-sm font-bold text-white py-2.5 pr-3 rounded-none transition-colors ${
                        draftCurrency === "AED" ? "pl-11" : "pl-7"
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Quick Range Presets */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Quick Ranges ({draftCurrency})
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {PRESET_BANDS_AED.map((band) => {
                    const sMin = scaleFromAed(band.minAed);
                    const sMax = scaleFromAed(band.maxAed);
                    const sym = draftCurrencyConfig.symbol;
                    const rangeText =
                      sMin !== null && sMax !== null
                        ? `${sym}${sMin.toLocaleString()} – ${sym}${sMax.toLocaleString()}`
                        : sMin !== null
                        ? `${sym}${sMin.toLocaleString()}+`
                        : `Under ${sym}${sMax?.toLocaleString()}`;
                    const isSelectedPreset =
                      (minInput === "" ? null : Number(minInput)) === sMin &&
                      (maxInput === "" ? null : Number(maxInput)) === sMax;
                    return (
                      <button
                        key={band.label}
                        type="button"
                        onClick={() => handleApplyPreset(band.minAed, band.maxAed)}
                        className={`text-left px-3 py-2 border text-xs transition-colors cursor-pointer rounded-none ${
                          isSelectedPreset
                            ? "bg-[#FFE600]/15 border-[#FFE600] text-[#FFE600]"
                            : "bg-[#141724] border-neutral-800 text-neutral-300 hover:border-neutral-600"
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider font-bold text-neutral-400">
                          {band.label}
                        </div>
                        <div className="font-black text-xs mt-0.5">{rangeText}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center gap-2.5 pt-2 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700 text-xs font-bold uppercase tracking-wider cursor-pointer rounded-none transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Remove Filter</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#FFE600] hover:bg-yellow-400 text-black text-xs font-black uppercase tracking-wider cursor-pointer rounded-none transition-colors shadow-md"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Apply Filter</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

interface ActivePriceFilterBannerProps {
  rangeLabel: string;
  onClear: () => void;
  totalBeforeFilter?: number;
  filteredCount?: number;
}

export function ActivePriceFilterBanner({
  rangeLabel,
  onClear,
  totalBeforeFilter,
  filteredCount,
}: ActivePriceFilterBannerProps) {
  if (!rangeLabel) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#12141e] border border-[#FFE600]/40 px-3.5 py-2.5 text-xs">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-[#FFE600] font-black uppercase tracking-wider">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Price Filter:</span>
        </span>
        <span className="font-bold text-white">{rangeLabel}</span>
        {typeof totalBeforeFilter === "number" && typeof filteredCount === "number" && (
          <span className="text-neutral-400">
            ({filteredCount} of {totalBeforeFilter} vehicles)
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onClear}
        className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 hover:text-[#FFE600] text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
      >
        <X className="w-3 h-3" />
        <span>Remove Filter</span>
      </button>
    </div>
  );
}

