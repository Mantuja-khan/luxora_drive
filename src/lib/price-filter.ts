import { useState, useEffect, useCallback } from "react";

export type CurrencyCode = "AED" | "USD" | "EUR" | "GBP";

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rate: number;
  flag: string;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: "AED", label: "AED (UAE Dirham)", symbol: "AED ", rate: 1.0, flag: "🇦🇪" },
  { code: "USD", label: "USD (US Dollar)", symbol: "$", rate: 0.272, flag: "🇺🇸" },
  { code: "EUR", label: "EUR (Euro)", symbol: "€", rate: 0.252, flag: "🇪🇺" },
  { code: "GBP", label: "GBP (British Pound)", symbol: "£", rate: 0.218, flag: "🇬🇧" },
];

export interface PriceFilterState {
  minPrice: number | null;
  maxPrice: number | null;
  currency: CurrencyCode;
}

export const CURRENCY_STORAGE_KEY = "luxora_selected_currency";
export const CURRENCY_EVENT_NAME = "luxora_currency_change";
export const PRICE_FILTER_STORAGE_KEY = "luxora_price_filter";
export const PRICE_FILTER_EVENT_NAME = "luxora_price_filter_change";

const VALID_CURRENCIES: CurrencyCode[] = ["AED", "USD", "EUR", "GBP"];

export function isValidCurrencyCode(val: unknown): val is CurrencyCode {
  return typeof val === "string" && VALID_CURRENCIES.includes(val as CurrencyCode);
}

export function getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0]!;
}

export function getSavedCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "AED";
  try {
    const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (isValidCurrencyCode(saved)) return saved;
  } catch {}
  return "AED";
}

export function setSavedCurrency(code: CurrencyCode): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CURRENCY_STORAGE_KEY, code);
    window.dispatchEvent(new CustomEvent<CurrencyCode>(CURRENCY_EVENT_NAME, { detail: code }));
  } catch {}
}

export function getSavedPriceFilter(): PriceFilterState {
  const fallbackCurrency = getSavedCurrency();
  if (typeof window === "undefined") {
    return { minPrice: null, maxPrice: null, currency: fallbackCurrency };
  }
  try {
    const raw = localStorage.getItem(PRICE_FILTER_STORAGE_KEY);
    if (!raw) {
      return { minPrice: null, maxPrice: null, currency: fallbackCurrency };
    }
    const parsed = JSON.parse(raw);
    const minPrice =
      typeof parsed?.minPrice === "number" && Number.isFinite(parsed.minPrice) && parsed.minPrice >= 0
        ? parsed.minPrice
        : null;
    const maxPrice =
      typeof parsed?.maxPrice === "number" && Number.isFinite(parsed.maxPrice) && parsed.maxPrice >= 0
        ? parsed.maxPrice
        : null;
    const currency: CurrencyCode = isValidCurrencyCode(parsed?.currency)
      ? parsed.currency
      : fallbackCurrency;
    return { minPrice, maxPrice, currency };
  } catch {
    return { minPrice: null, maxPrice: null, currency: fallbackCurrency };
  }
}

export function setSavedPriceFilter(filter: PriceFilterState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PRICE_FILTER_STORAGE_KEY, JSON.stringify(filter));
    window.dispatchEvent(new CustomEvent<PriceFilterState>(PRICE_FILTER_EVENT_NAME, { detail: filter }));
  } catch {}
}

export function clearSavedPriceFilter(): void {
  const next: PriceFilterState = {
    minPrice: null,
    maxPrice: null,
    currency: getSavedCurrency(),
  };
  setSavedPriceFilter(next);
}

export function isPriceFilterActive(filter: PriceFilterState): boolean {
  return (
    (filter.minPrice !== null && Number.isFinite(filter.minPrice)) ||
    (filter.maxPrice !== null && Number.isFinite(filter.maxPrice))
  );
}

/**
 * Checks whether a vehicle's AED daily rate falls inside the user's selected
 * price range (converted into the user's chosen filter currency).
 */
export function matchesPriceFilter(aedDailyRate: number, filter: PriceFilterState): boolean {
  if (!isPriceFilterActive(filter)) return true;
  const numericRate = Number(aedDailyRate) || 0;
  const curr = getCurrencyConfig(filter.currency);
  const priceInFilterCurrency = Math.round(numericRate * curr.rate);

  if (filter.minPrice !== null && priceInFilterCurrency < filter.minPrice) {
    return false;
  }
  if (filter.maxPrice !== null && priceInFilterCurrency > filter.maxPrice) {
    return false;
  }
  return true;
}

export function formatPriceFilterRange(filter: PriceFilterState): string {
  if (!isPriceFilterActive(filter)) return "";
  const curr = getCurrencyConfig(filter.currency);
  const sym = curr.symbol;
  if (filter.minPrice !== null && filter.maxPrice !== null) {
    return `${sym}${filter.minPrice.toLocaleString()} – ${sym}${filter.maxPrice.toLocaleString()}/day`;
  }
  if (filter.minPrice !== null) {
    return `From ${sym}${filter.minPrice.toLocaleString()}/day`;
  }
  if (filter.maxPrice !== null) {
    return `Up to ${sym}${filter.maxPrice.toLocaleString()}/day`;
  }
  return "";
}

/**
 * Hook keeping component currency synchronized across navbar, filter modal, and route changes.
 */
export function useSyncedCurrency(
  externalCurrency?: CurrencyCode,
  onExternalChange?: (c: CurrencyCode) => void
): [CurrencyCode, (c: CurrencyCode) => void] {
  const [internalCurrency, setInternalCurrency] = useState<CurrencyCode>(() =>
    externalCurrency ?? getSavedCurrency()
  );

  useEffect(() => {
    if (externalCurrency && externalCurrency !== internalCurrency) {
      setInternalCurrency(externalCurrency);
    }
  }, [externalCurrency, internalCurrency]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleCurrencyEvent = (e: Event) => {
      const detail = (e as CustomEvent<CurrencyCode>).detail;
      if (isValidCurrencyCode(detail)) {
        setInternalCurrency(detail);
        onExternalChange?.(detail);
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CURRENCY_STORAGE_KEY && isValidCurrencyCode(e.newValue)) {
        setInternalCurrency(e.newValue);
        onExternalChange?.(e.newValue);
      }
    };

    window.addEventListener(CURRENCY_EVENT_NAME, handleCurrencyEvent);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(CURRENCY_EVENT_NAME, handleCurrencyEvent);
      window.removeEventListener("storage", handleStorage);
    };
  }, [onExternalChange]);

  const setCurrency = useCallback(
    (code: CurrencyCode) => {
      setInternalCurrency(code);
      setSavedCurrency(code);
      onExternalChange?.(code);
    },
    [onExternalChange]
  );

  return [externalCurrency ?? internalCurrency, setCurrency];
}

/**
 * Hook subscribing to global price range filter changes across all car listing views.
 */
export function usePriceFilter() {
  const [priceFilter, setPriceFilterState] = useState<PriceFilterState>(() => getSavedPriceFilter());

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleFilterEvent = (e: Event) => {
      const detail = (e as CustomEvent<PriceFilterState>).detail;
      if (detail) {
        setPriceFilterState(detail);
      } else {
        setPriceFilterState(getSavedPriceFilter());
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === PRICE_FILTER_STORAGE_KEY) {
        setPriceFilterState(getSavedPriceFilter());
      }
    };

    window.addEventListener(PRICE_FILTER_EVENT_NAME, handleFilterEvent);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(PRICE_FILTER_EVENT_NAME, handleFilterEvent);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const applyFilter = useCallback((next: PriceFilterState) => {
    setPriceFilterState(next);
    setSavedPriceFilter(next);
  }, []);

  const clearFilter = useCallback(() => {
    clearSavedPriceFilter();
    setPriceFilterState({
      minPrice: null,
      maxPrice: null,
      currency: getSavedCurrency(),
    });
  }, []);

  return {
    priceFilter,
    isActive: isPriceFilterActive(priceFilter),
    rangeLabel: formatPriceFilterRange(priceFilter),
    applyFilter,
    clearFilter,
  };
}

/**
 * Computes weekly discount by comparing actual weeklyRate against custom originalWeeklyRate (if > weeklyRate) or dailyRate * 7.
 */
export function computeWeeklyDiscount(
  dailyRate: number,
  weeklyRate: number,
  originalWeeklyRate?: number
): {
  baseTotal: number;
  discountPercent: number;
} {
  const actual = Number(weeklyRate) || 0;
  const customOriginal = Number(originalWeeklyRate) || 0;
  const baseTotal =
    customOriginal > actual && customOriginal > 0
      ? Math.round(customOriginal)
      : Math.round((Number(dailyRate) || 0) * 7);
  if (baseTotal > 0 && actual > 0 && actual < baseTotal) {
    return {
      baseTotal,
      discountPercent: Math.round(((baseTotal - actual) / baseTotal) * 100),
    };
  }
  return { baseTotal, discountPercent: 0 };
}

/**
 * Computes monthly discount by comparing actual monthlyRate against custom originalMonthlyRate (if > monthlyRate) or dailyRate * 30.
 */
export function computeMonthlyDiscount(
  dailyRate: number,
  monthlyRate: number,
  originalMonthlyRate?: number
): {
  baseTotal: number;
  discountPercent: number;
} {
  const actual = Number(monthlyRate) || 0;
  const customOriginal = Number(originalMonthlyRate) || 0;
  const baseTotal =
    customOriginal > actual && customOriginal > 0
      ? Math.round(customOriginal)
      : Math.round((Number(dailyRate) || 0) * 30);
  if (baseTotal > 0 && actual > 0 && actual < baseTotal) {
    return {
      baseTotal,
      discountPercent: Math.round(((baseTotal - actual) / baseTotal) * 100),
    };
  }
  return { baseTotal, discountPercent: 0 };
}
