import {
  getAllCars,
  createCar,
  updateCar,
  deleteCar,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllBrands,
  createBrand,
  updateBrand,
  deleteBrand
} from "./mongodb";
import {
  type CarDocument,
  type CategoryDocument,
  type BrandDocument
} from "../types/car";

// Universal server function / RPC builder for React & TanStack compatibility
export function createServerFn(_opts?: any) {
  let fnValidator: any = null;
  const builder = {
    validator: (v: any) => {
      fnValidator = v;
      return builder;
    },
    handler: (handlerFn: any) => {
      return async (payload?: any) => {
        let arg = payload;
        if (fnValidator && payload?.data !== undefined) {
          arg = { data: fnValidator(payload.data) };
        }
        return handlerFn(arg || {});
      };
    }
  };
  return builder;
}

const cleanJson = <T>(val: T): T => {
  if (val === null || val === undefined) return val;
  return JSON.parse(JSON.stringify(val));
};

// Target Backend API URL for luxoradrive.com production or local dev
const envBackendUrl =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_BACKEND_URL) ||
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  (typeof process !== "undefined" && (process.env.VITE_BACKEND_URL || process.env.VITE_API_URL || process.env.BACKEND_URL)) ||
  "";

export const BACKEND_URL =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? "http://localhost:4002"
    : envBackendUrl || "https://api.luxoradrive.com";

function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("luxora_admin_token");
  } catch {
    return null;
  }
}

interface BackendResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  raw?: any;
  message?: string;
}

/**
 * Resilient fetch helper to query Backend Express API with Auth Token & no-cache
 */
async function callBackend<T>(endpoint: string, options: RequestInit = {}): Promise<BackendResult<T>> {
  if (!BACKEND_URL) {
    return { ok: false, status: 0, data: null, message: "No backend URL configured" };
  }

  const token = getAdminToken();
  const method = (options.method || "GET").toUpperCase();
  const isHeavyCatalogGet =
    method === "GET" &&
    (endpoint.startsWith("/api/cars") ||
      endpoint.startsWith("/api/categories") ||
      endpoint.startsWith("/api/brands"));
  const timeoutMs = isHeavyCatalogGet ? 180000 : 45000;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...((options.headers as Record<string, string>) || {})
    };

    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${BACKEND_URL}${endpoint}`, {
      ...options,
      cache: "no-store",
      signal: controller.signal,
      headers
    });

    clearTimeout(timer);

    let json: any = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }

    if (res.status === 401 && typeof window !== "undefined" && !endpoint.includes("/auth/login")) {
      // Clear stale/invalid token and notify Admin UI so user gets prompted cleanly
      try {
        localStorage.removeItem("luxora_admin_token");
        window.dispatchEvent(new Event("luxora:auth-expired"));
      } catch {}
    }

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        raw: json,
        message: json?.message || `HTTP ${res.status}`
      };
    }

    return {
      ok: true,
      status: res.status,
      data: (json?.data ?? json) as T,
      raw: json
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      data: null,
      message: err?.message || "Network unreachable"
    };
  }
}

function isLocalhostEnv(): boolean {
  return typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
}

const CACHE_TTL_MS = 60_000;
let memoryCarsCache: CarDocument[] | null = null;
let memoryCarsIsFull = false;
let memoryCarsFetchedAt = 0;
let inFlightCarsReq: Promise<CarDocument[]> | null = null;
let inFlightCarsIsFull = false;
const memoryCarByIdCache = new Map<string, CarDocument>();
const fetchedFullCarIds = new Set<string>();

let memoryCategoriesCache: CategoryDocument[] | null = null;
let memoryCategoriesFetchedAt = 0;
let inFlightCategoriesReq: Promise<CategoryDocument[]> | null = null;

let memoryBrandsCache: BrandDocument[] | null = null;
let memoryBrandsFetchedAt = 0;
let inFlightBrandsReq: Promise<BrandDocument[]> | null = null;

export function sortCarsByOrder<T extends { order?: number; createdAt?: string }>(cars: T[]): T[] {
  return [...cars].sort((a, b) => {
    const oa = typeof a.order === "number" && a.order > 0 ? a.order : 999999;
    const ob = typeof b.order === "number" && b.order > 0 ? b.order : 999999;
    if (oa !== ob) return oa - ob;
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });
}

function persistCarsToStorage(cars: CarDocument[]) {
  if (typeof window === "undefined" || !cars || cars.length === 0) return;
  try {
    localStorage.setItem("luxora_fleet_cars", JSON.stringify(cars));
    localStorage.setItem("luxora_fleet_cars_mode", "full");
  } catch {
    // Fallback 1: save cover image only
    try {
      const slimCars = cars.map((c) => ({
        ...c,
        images: Array.isArray(c.images) && c.images.length > 0 ? [c.images[0]] : []
      }));
      localStorage.setItem("luxora_fleet_cars", JSON.stringify(slimCars));
      localStorage.setItem("luxora_fleet_cars_mode", "slim");
    } catch {
      // Fallback 2: if 193 cover images exceed 5MB localStorage quota, store lightweight metadata (~300KB)
      try {
        const metaCars = cars.map((c) => ({ ...c, images: [] }));
        localStorage.setItem("luxora_fleet_cars", JSON.stringify(metaCars));
        localStorage.setItem("luxora_fleet_cars_mode", "meta");
      } catch {}
    }
  }
}

function updateCarsMemoryCache(cars: CarDocument[], isFullPayload = false) {
  const sorted = sortCarsByOrder(cars);
  memoryCarsCache = sorted;
  memoryCarsIsFull = isFullPayload;
  memoryCarsFetchedAt = Date.now();
  for (const c of sorted) {
    if (!c.id) continue;
    const key = c.id.toLowerCase();
    // Preserve full multi-image document in memoryCarByIdCache if already fetched individually
    if (isFullPayload || !fetchedFullCarIds.has(key)) {
      memoryCarByIdCache.set(key, c);
      if (isFullPayload) fetchedFullCarIds.add(key);
    }
  }
  persistCarsToStorage(sorted);
  return sorted;
}

export function invalidateFleetCache() {
  memoryCarsCache = null;
  memoryCarsIsFull = false;
  memoryCarsFetchedAt = 0;
  inFlightCarsReq = null;
  inFlightCarsIsFull = false;
  fetchedFullCarIds.clear();
}

const CACHE_SCHEMA_VERSION = "4";
if (typeof window !== "undefined") {
  try {
    if (localStorage.getItem("luxora_cache_version") !== CACHE_SCHEMA_VERSION) {
      localStorage.removeItem("luxora_fleet_cars");
      localStorage.removeItem("luxora_fleet_cars_mode");
      localStorage.removeItem("luxora_admin_categories");
      localStorage.removeItem("luxora_admin_brands");
      localStorage.setItem("luxora_cache_version", CACHE_SCHEMA_VERSION);
    }
  } catch {}
}

export function hasFullCarsInMemorySync(): boolean {
  if (memoryCarsCache && memoryCarsCache.length > 0) return true;
  if (typeof window !== "undefined") {
    try {
      const mode = localStorage.getItem("luxora_fleet_cars_mode");
      const raw = localStorage.getItem("luxora_fleet_cars");
      if (raw && mode !== "meta") {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0;
      }
    } catch {}
  }
  return false;
}

export function hasFullCarByIdSync(id: string): boolean {
  if (!id) return false;
  const lower = id.toLowerCase();
  const normalized = lower.replace(/-card$/, "");
  return fetchedFullCarIds.has(lower) || fetchedFullCarIds.has(normalized);
}

export function getCachedCarsSync(): CarDocument[] | null {
  if (memoryCarsCache && memoryCarsCache.length > 0) {
    return memoryCarsCache;
  }
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("luxora_fleet_cars");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return sortCarsByOrder(parsed);
        }
      }
    } catch {}
  }
  return null;
}

export function getCachedCarByIdSync(id: string): CarDocument | undefined {
  if (!id) return undefined;
  const lower = id.toLowerCase();
  const normalized = lower.replace(/-card$/, "");

  const fromMap = memoryCarByIdCache.get(lower) || memoryCarByIdCache.get(normalized);
  if (fromMap) return fromMap;

  const list = getCachedCarsSync();
  if (!list) return undefined;
  return (
    list.find((c) => c.id?.toLowerCase() === lower) ||
    list.find((c) => c.id?.toLowerCase() === normalized)
  );
}

// ==========================================
// CAR SERVER FUNCTIONS
// ==========================================

const carsUpdatedListeners = new Set<(cars: CarDocument[]) => void>();

export function onCarsUpdated(listener: (cars: CarDocument[]) => void): () => void {
  carsUpdatedListeners.add(listener);
  return () => {
    carsUpdatedListeners.delete(listener);
  };
}

function notifyCarsUpdated(cars: CarDocument[]) {
  const snapshot = cleanJson(cars);
  for (const listener of carsUpdatedListeners) {
    try {
      listener(snapshot);
    } catch {}
  }
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent("luxora:cars-updated", { detail: snapshot }));
    } catch {}
  }
}

function mergeWithExistingImages(cars: CarDocument[]): CarDocument[] {
  const storedMap = new Map<string, CarDocument>();
  if (memoryCarsCache) {
    for (const c of memoryCarsCache) {
      if (c.id) storedMap.set(c.id.toLowerCase(), c);
    }
  }
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("luxora_fleet_cars");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const c of parsed) {
            if (c?.id && !storedMap.has(c.id.toLowerCase())) {
              storedMap.set(c.id.toLowerCase(), c);
            }
          }
        }
      }
    } catch {}
  }
  return cars.map((c) => {
    const key = c.id ? c.id.toLowerCase() : "";
    const cachedFull = key ? memoryCarByIdCache.get(key) : undefined;
    const stored = key ? storedMap.get(key) : undefined;
    const bestImages =
      Array.isArray(c.images) && c.images.length > 0
        ? c.images
        : cachedFull && Array.isArray(cachedFull.images) && cachedFull.images.length > 0
        ? cachedFull.images
        : stored && Array.isArray(stored.images) && stored.images.length > 0
        ? stored.images
        : [];
    return { ...c, images: bestImages };
  });
}

let inFlightCoverHydration: Promise<void> | null = null;

async function hydrateMissingCoverImages(cars: CarDocument[]) {
  if (inFlightCoverHydration) return inFlightCoverHydration;
  const missing = cars.filter((c) => c.id && (!Array.isArray(c.images) || c.images.length === 0));
  if (missing.length === 0) return;

  const prioritized = [...missing].sort((a, b) => {
    const aPrio = (a.flashSale?.active ? 2 : 0) + (a.featuredOnHome !== false ? 1 : 0);
    const bPrio = (b.flashSale?.active ? 2 : 0) + (b.featuredOnHome !== false ? 1 : 0);
    return bPrio - aPrio;
  });

  const BATCH_SIZE = 10;
  const batches: string[][] = [];
  for (let i = 0; i < prioritized.length; i += BATCH_SIZE) {
    batches.push(prioritized.slice(i, i + BATCH_SIZE).map((c) => c.id));
  }

  inFlightCoverHydration = (async () => {
    let cursor = 0;
    const worker = async () => {
      while (cursor < batches.length) {
        const batchIds = batches[cursor++];
        if (!batchIds || batchIds.length === 0) continue;
        try {
          const res = await callBackend<CarDocument[]>(
            `/api/cars?slim=true&ids=${encodeURIComponent(batchIds.join(","))}`
          );
          if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
            const imgMap = new Map<string, string[]>();
            for (const doc of res.data) {
              if (doc?.id && Array.isArray(doc.images) && doc.images.length > 0) {
                const k = doc.id.toLowerCase();
                imgMap.set(k, doc.images);
                if (!fetchedFullCarIds.has(k)) {
                  memoryCarByIdCache.set(k, doc);
                }
              }
            }
            if (imgMap.size > 0 && memoryCarsCache) {
              memoryCarsCache = memoryCarsCache.map((c) => {
                const key = c.id?.toLowerCase();
                const foundImgs = key ? imgMap.get(key) : undefined;
                if (foundImgs && foundImgs.length > (c.images?.length || 0)) {
                  return { ...c, images: foundImgs };
                }
                return c;
              });
              persistCarsToStorage(memoryCarsCache);
              notifyCarsUpdated(memoryCarsCache);
            }
          }
        } catch {}
      }
    };
    await Promise.all([worker(), worker()]);
  })().finally(() => {
    inFlightCoverHydration = null;
  });

  return inFlightCoverHydration;
}

export const getCarsServerFn = createServerFn({ method: "GET" }).handler(async (payload?: any) => {
  const forceRefresh = Boolean(payload?.data?.forceRefresh);
  // Default to fast slim list (~2s vs ~17s 50MB full dump); visible cards hydrate full images via hydrateCarsByIds
  const slim = payload?.data?.slim !== undefined ? Boolean(payload.data.slim) : true;

  if (
    !forceRefresh &&
    memoryCarsCache &&
    (slim || memoryCarsIsFull) &&
    Date.now() - memoryCarsFetchedAt < CACHE_TTL_MS
  ) {
    const merged = mergeWithExistingImages(memoryCarsCache);
    return cleanJson(merged);
  }
  if (!forceRefresh && inFlightCarsReq && (slim || inFlightCarsIsFull)) {
    return cleanJson(await inFlightCarsReq);
  }

  inFlightCarsIsFull = !slim;
  inFlightCarsReq = (async () => {
    try {
      const endpoint = slim ? "/api/cars?slim=true" : "/api/cars";
      const res = await callBackend<CarDocument[]>(endpoint);
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        const merged = mergeWithExistingImages(res.data);
        const synced = updateCarsMemoryCache(
          merged,
          !slim && merged.every((c) => (c.images?.length || 0) > 0)
        );
        return synced;
      }
      // Keep cached MongoDB fleet intact instead of falling back to hardcoded demo data
      const cached = getCachedCarsSync();
      if (cached && cached.length > 0) {
        memoryCarsCache = cached;
        memoryCarsFetchedAt = Date.now();
        return cached;
      }
      return [];
    } finally {
      inFlightCarsReq = null;
      inFlightCarsIsFull = false;
    }
  })();

  return cleanJson(await inFlightCarsReq);
});

const inFlightHydrateById = new Map<string, Promise<CarDocument | null>>();

/**
 * Hydrates full multi-image car documents for a targeted list of visible card IDs in parallel
 * without downloading a 50MB full-fleet dump. Fires `onEachHydrated` immediately as each car arrives.
 */
export async function hydrateCarsByIds(
  ids: string[],
  onEachHydrated?: (doc: CarDocument) => void,
  concurrency = 4
): Promise<CarDocument[]> {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  const needFetch: string[] = [];

  for (const id of uniqueIds) {
    const key = id.toLowerCase();
    const cachedFull = fetchedFullCarIds.has(key) ? memoryCarByIdCache.get(key) : undefined;
    if (cachedFull && Array.isArray(cachedFull.images) && cachedFull.images.length > 0) {
      onEachHydrated?.(cleanJson(cachedFull));
    } else {
      needFetch.push(id);
    }
  }

  if (needFetch.length === 0) return [];

  const results: CarDocument[] = [];
  let cursor = 0;

  const worker = async () => {
    while (cursor < needFetch.length) {
      const idx = cursor++;
      const id = needFetch[idx];
      if (!id) continue;
      const key = id.toLowerCase();

      let req = inFlightHydrateById.get(key);
      if (!req) {
        req = getCarByIdServerFn({ data: { id } })
          .then((doc) => doc || null)
          .catch(() => null)
          .finally(() => {
            inFlightHydrateById.delete(key);
          });
        inFlightHydrateById.set(key, req);
      }

      const doc = await req;
      if (doc && doc.id) {
        // Also merge into memoryCarsCache if present
        if (memoryCarsCache) {
          memoryCarsCache = memoryCarsCache.map((c) =>
            c.id?.toLowerCase() === doc.id.toLowerCase() ? doc : c
          );
        }
        results.push(doc);
        onEachHydrated?.(doc);
      }
    }
  };

  const workers = Array.from({ length: Math.min(concurrency, needFetch.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export const getCarByIdServerFn = createServerFn({ method: "GET" })
  .validator((data: { id: string; forceRefresh?: boolean }) => cleanJson(data))
  .handler(async ({ data }) => {
    const lower = (data.id || "").toLowerCase();
    const cached = getCachedCarByIdSync(data.id);
    if (!data.forceRefresh && cached && fetchedFullCarIds.has(lower)) {
      return cleanJson(cached);
    }

    const res = await callBackend<CarDocument>(`/api/cars/${encodeURIComponent(data.id)}`);
    if (res.ok && res.data) {
      if (res.data.id) {
        const key = res.data.id.toLowerCase();
        memoryCarByIdCache.set(key, res.data);
        fetchedFullCarIds.add(key);
      }
      return cleanJson(res.data);
    }
    if (cached) return cleanJson(cached);
    const cars = await getAllCars();
    return cleanJson(cars.find((c) => c.id === data.id) || null);
  });

export const getHomeFeaturedCarsServerFn = createServerFn({ method: "GET" }).handler(async () => {
  if (memoryCarsCache && Date.now() - memoryCarsFetchedAt < CACHE_TTL_MS) {
    return cleanJson(memoryCarsCache.filter((c) => c.featuredOnHome !== false));
  }
  const res = await callBackend<CarDocument[]>("/api/cars?homeOnly=true");
  if (res.ok && Array.isArray(res.data)) {
    return cleanJson(sortCarsByOrder(res.data));
  }
  const cars = await getAllCars();
  return cleanJson(sortCarsByOrder(cars.filter((c) => c.featuredOnHome !== false)));
});

export const createCarServerFn = createServerFn({ method: "POST" })
  .validator((data: Omit<CarDocument, "id" | "createdAt" | "updatedAt">) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend<CarDocument>("/api/cars", {
      method: "POST",
      body: JSON.stringify(data)
    });
    if (res.ok && res.data) {
      invalidateFleetCache();
      if (res.data.id) {
        const key = res.data.id.toLowerCase();
        memoryCarByIdCache.set(key, res.data);
        fetchedFullCarIds.add(key);
      }
      return cleanJson(res.data);
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to save car to backend database");
    }
    const newCar = await createCar(data);
    invalidateFleetCache();
    return cleanJson(newCar);
  });

export const updateCarServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; updates: Partial<CarDocument> }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend<CarDocument>(`/api/cars/${data.id}`, {
      method: "PUT",
      body: JSON.stringify(data.updates)
    });
    if (res.ok && res.data) {
      invalidateFleetCache();
      if (res.data.id) {
        const key = res.data.id.toLowerCase();
        memoryCarByIdCache.set(key, res.data);
        fetchedFullCarIds.add(key);
      }
      return cleanJson(res.data);
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to update car in backend database");
    }
    const updated = await updateCar(data.id, data.updates);
    invalidateFleetCache();
    return cleanJson(updated);
  });

export const toggleFeaturedHomeServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; featuredOnHome: boolean }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend<CarDocument>(`/api/cars/${data.id}/featured`, {
      method: "PATCH",
      body: JSON.stringify({ featuredOnHome: data.featuredOnHome })
    });
    if (res.ok && res.data) {
      invalidateFleetCache();
      if (res.data.id) {
        const key = res.data.id.toLowerCase();
        memoryCarByIdCache.set(key, res.data);
        fetchedFullCarIds.add(key);
      }
      return cleanJson(res.data);
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to update featured status in backend database");
    }
    const updated = await updateCar(data.id, { featuredOnHome: data.featuredOnHome });
    invalidateFleetCache();
    return cleanJson(updated);
  });

export const toggleFlashSaleServerFn = createServerFn({ method: "POST" })
  .validator((data: {
    id: string;
    active: boolean;
    discountPercent?: number;
    dealPrice?: number;
    badgeText?: string;
    endsAt?: string;
  }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend<CarDocument>(`/api/cars/${data.id}/flash-sale`, {
      method: "PATCH",
      body: JSON.stringify(data)
    });
    if (res.ok && res.data) {
      // Ensure endsAt is also persisted via PUT if remote backend PATCH did not echo endsAt back
      let finalDoc = res.data;
      if (data.active && data.endsAt && !res.data.flashSale?.endsAt) {
        const putRes = await callBackend<CarDocument>(`/api/cars/${data.id}`, {
          method: "PUT",
          body: JSON.stringify({
            flashSale: {
              ...res.data.flashSale,
              active: true,
              discountPercent: data.discountPercent ?? res.data.flashSale?.discountPercent ?? 25,
              dealPrice: data.dealPrice ?? res.data.flashSale?.dealPrice,
              badgeText: data.badgeText ?? res.data.flashSale?.badgeText,
              endsAt: data.endsAt
            }
          })
        });
        if (putRes.ok && putRes.data) {
          finalDoc = putRes.data;
        }
      }
      invalidateFleetCache();
      if (finalDoc.id) {
        const key = finalDoc.id.toLowerCase();
        memoryCarByIdCache.set(key, finalDoc);
        fetchedFullCarIds.add(key);
      }
      return cleanJson(finalDoc);
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to update flash deal in backend database");
    }
    const updated = await updateCar(data.id, {
      flashSale: {
        active: data.active,
        discountPercent: data.discountPercent ?? 25,
        dealPrice: data.dealPrice,
        badgeText: data.badgeText ?? `${data.discountPercent ?? 25}% FLASH SALE`,
        ...(data.endsAt ? { endsAt: data.endsAt } : {})
      }
    });
    invalidateFleetCache();
    return cleanJson(updated);
  });

export const deleteCarServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend(`/api/cars/${data.id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      invalidateFleetCache();
      return cleanJson({ success: true });
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to delete car from backend database");
    }
    const success = await deleteCar(data.id);
    invalidateFleetCache();
    return cleanJson({ success });
  });

// Server RPC to verify current Admin JWT token
export const verifyAdminSessionServerFn = createServerFn({ method: "GET" }).handler(async () => {
  const token = getAdminToken();
  if (!token) {
    return { valid: false };
  }
  const res = await callBackend<any>("/api/auth/verify", { method: "GET" });
  if (res.status === 401) {
    return { valid: false };
  }
  return { valid: true };
});

// Server RPC to authenticate Admin
export const loginAdminServerFn = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => cleanJson(data))
  .handler(async ({ data }) => {
    // 1. Authenticate against Backend REST API to receive real signed JWT
    const res = await callBackend<any>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data)
    });

    const token = res.raw?.token || res.data?.token;
    if (res.ok && token) {
      return cleanJson({
        success: true,
        user: res.raw?.user || res.data?.user || {
          email: data.email,
          role: "Fleet Director & Super Admin",
          name: "Luxora Master Admin"
        },
        token
      });
    }

    // If backend explicitly rejected credentials (401/400/429), return the error
    if (res.status > 0) {
      return cleanJson({
        success: false,
        status: res.status,
        locked: Boolean(res.raw?.locked || res.status === 429),
        lockedUntil: res.raw?.lockedUntil || null,
        remainingAttempts: res.raw?.remainingAttempts,
        message: res.message || "Invalid credentials"
      });
    }

    // Offline fallback ONLY on localhost when backend server isn't running
    if (
      isLocalhostEnv() &&
      String(data.email || "").trim().toLowerCase() === "luxoradriveuae@gmail.com" &&
      data.password === "luxorauae@789"
    ) {
      return cleanJson({
        success: true,
        user: {
          email: "luxoradriveuae@gmail.com",
          role: "Fleet Director & Super Admin",
          name: "Luxora Master Admin"
        },
        token: `luxora-local-token-${Date.now()}`
      });
    }

    return cleanJson({
      success: false,
      message: res.message || "Unable to connect to authentication server"
    });
  });

// ==========================================
// CATEGORY SERVER FUNCTIONS
// ==========================================

export const getCategoriesServerFn = createServerFn({ method: "GET" }).handler(async (payload?: any) => {
  const forceRefresh = Boolean(payload?.data?.forceRefresh);
  if (!forceRefresh && memoryCategoriesCache && Date.now() - memoryCategoriesFetchedAt < CACHE_TTL_MS) {
    return cleanJson(memoryCategoriesCache);
  }
  if (!forceRefresh && inFlightCategoriesReq) {
    return cleanJson(await inFlightCategoriesReq);
  }

  inFlightCategoriesReq = (async () => {
    try {
      const res = await callBackend<CategoryDocument[]>("/api/categories");
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        memoryCategoriesCache = res.data;
        memoryCategoriesFetchedAt = Date.now();
        return res.data;
      }
      // Never inject hardcoded 4-category fallback; use cached MongoDB categories if available
      if (typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem("luxora_admin_categories");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              return parsed;
            }
          }
        } catch {}
      }
      return memoryCategoriesCache || [];
    } finally {
      inFlightCategoriesReq = null;
    }
  })();

  return cleanJson(await inFlightCategoriesReq);
});

export const createCategoryServerFn = createServerFn({ method: "POST" })
  .validator((data: Omit<CategoryDocument, "id" | "createdAt" | "updatedAt"> & { selectedCarIds?: string[] }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend<CategoryDocument>("/api/categories", {
      method: "POST",
      body: JSON.stringify(data)
    });
    if (res.ok && res.data) {
      memoryCategoriesCache = null;
      if (Array.isArray(data?.selectedCarIds)) {
        memoryCarsCache = null;
        memoryCarByIdCache.clear();
      }
      return cleanJson(res.data);
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to save category to backend database");
    }
    const { selectedCarIds: _ignored, ...catPayload } = data;
    const newCat = await createCategory(catPayload);
    memoryCategoriesCache = null;
    return cleanJson(newCat);
  });

export const updateCategoryServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; updates: Partial<CategoryDocument> & { selectedCarIds?: string[] } }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend<CategoryDocument>(`/api/categories/${data.id}`, {
      method: "PUT",
      body: JSON.stringify(data.updates)
    });
    if (res.ok && res.data) {
      memoryCategoriesCache = null;
      if (Array.isArray(data?.updates?.selectedCarIds)) {
        memoryCarsCache = null;
        memoryCarByIdCache.clear();
      }
      return cleanJson(res.data);
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to update category in backend database");
    }
    const { selectedCarIds: _ignored, ...catUpdates } = data.updates;
    const updated = await updateCategory(data.id, catUpdates);
    memoryCategoriesCache = null;
    return cleanJson(updated);
  });

export const deleteCategoryServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend(`/api/categories/${data.id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      memoryCategoriesCache = null;
      return cleanJson({ success: true });
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to delete category from backend database");
    }
    const success = await deleteCategory(data.id);
    memoryCategoriesCache = null;
    return cleanJson({ success });
  });

// ==========================================
// BRAND SERVER FUNCTIONS
// ==========================================

export const getBrandsServerFn = createServerFn({ method: "GET" }).handler(async (payload?: any) => {
  const forceRefresh = Boolean(payload?.data?.forceRefresh);
  if (!forceRefresh && memoryBrandsCache && Date.now() - memoryBrandsFetchedAt < CACHE_TTL_MS) {
    return cleanJson(memoryBrandsCache);
  }
  if (!forceRefresh && inFlightBrandsReq) {
    return cleanJson(await inFlightBrandsReq);
  }

  inFlightBrandsReq = (async () => {
    try {
      const res = await callBackend<BrandDocument[]>("/api/brands");
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        memoryBrandsCache = res.data;
        memoryBrandsFetchedAt = Date.now();
        return res.data;
      }
      if (typeof window !== "undefined") {
        try {
          const stored = localStorage.getItem("luxora_admin_brands");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              return parsed;
            }
          }
        } catch {}
      }
      return memoryBrandsCache || [];
    } finally {
      inFlightBrandsReq = null;
    }
  })();

  return cleanJson(await inFlightBrandsReq);
});

export const createBrandServerFn = createServerFn({ method: "POST" })
  .validator((data: Omit<BrandDocument, "id" | "createdAt" | "updatedAt">) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend<BrandDocument>("/api/brands", {
      method: "POST",
      body: JSON.stringify(data)
    });
    if (res.ok && res.data) {
      memoryBrandsCache = null;
      return cleanJson(res.data);
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to save brand to backend database");
    }
    const newBrand = await createBrand(data);
    memoryBrandsCache = null;
    return cleanJson(newBrand);
  });

export const updateBrandServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; updates: Partial<BrandDocument> }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend<BrandDocument>(`/api/brands/${data.id}`, {
      method: "PUT",
      body: JSON.stringify(data.updates)
    });
    if (res.ok && res.data) {
      memoryBrandsCache = null;
      return cleanJson(res.data);
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to update brand in backend database");
    }
    const updated = await updateBrand(data.id, data.updates);
    memoryBrandsCache = null;
    return cleanJson(updated);
  });

export const deleteBrandServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => cleanJson(data))
  .handler(async ({ data }) => {
    const res = await callBackend(`/api/brands/${data.id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      memoryBrandsCache = null;
      return cleanJson({ success: true });
    }
    if (res.status > 0 || !isLocalhostEnv()) {
      throw new Error(res.message || "Failed to delete brand from backend database");
    }
    const success = await deleteBrand(data.id);
    memoryBrandsCache = null;
    return cleanJson({ success });
  });

// ==========================================
// SITE SETTINGS (Flash Sale Heading, Promo Banners, etc.)
// ==========================================

export interface PromoBannerConfig {
  heading: string;
  subheading: string;
  image: string;
  categorySlug?: string;
}

export interface SiteSettingsData {
  flashSaleHeading: string;
  flashSaleSubheading: string;
  promoBanner1: PromoBannerConfig;
  promoBanner2: PromoBannerConfig;
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  flashSaleHeading: "SUPERCAR FLASH SALE",
  flashSaleSubheading: "LIMITED TIME SUPERCAR SPECIALS • UP TO 56% OFF",
  promoBanner1: {
    heading: "NEED A CAR ??",
    subheading:
      "Instant 24/7 delivery • 0% security deposit options • Comprehensive VIP insurance.",
    image: "",
    categorySlug: "",
  },
  promoBanner2: {
    heading: "WEEKEND ESCAPE ??",
    subheading:
      "Rent 4 days and get 1 day completely free • Free hotel / private villa handover.",
    image: "",
    categorySlug: "",
  },
};

const normalizePromoBanner = (
  raw: Partial<PromoBannerConfig> | undefined,
  fallback: PromoBannerConfig
): PromoBannerConfig => ({
  heading:
    typeof raw?.heading === "string" && raw.heading.trim() ? raw.heading.trim() : fallback.heading,
  subheading:
    typeof raw?.subheading === "string" && raw.subheading.trim()
      ? raw.subheading.trim()
      : fallback.subheading,
  image: typeof raw?.image === "string" ? raw.image.trim() : fallback.image,
  categorySlug:
    typeof raw?.categorySlug === "string" ? raw.categorySlug.trim() : fallback.categorySlug || "",
});

const SITE_SETTINGS_STORAGE_KEY = "luxora_site_settings";

export function getSavedSiteSettingsSync(): SiteSettingsData {
  if (typeof window === "undefined") return { ...DEFAULT_SITE_SETTINGS };
  try {
    const raw = localStorage.getItem(SITE_SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        flashSaleHeading: parsed?.flashSaleHeading || DEFAULT_SITE_SETTINGS.flashSaleHeading,
        flashSaleSubheading: parsed?.flashSaleSubheading || DEFAULT_SITE_SETTINGS.flashSaleSubheading,
        promoBanner1: normalizePromoBanner(parsed?.promoBanner1, DEFAULT_SITE_SETTINGS.promoBanner1),
        promoBanner2: normalizePromoBanner(parsed?.promoBanner2, DEFAULT_SITE_SETTINGS.promoBanner2),
      };
    }
  } catch {}
  return { ...DEFAULT_SITE_SETTINGS };
}

export const getSiteSettingsServerFn = createServerFn({ method: "GET" }).handler(async () => {
  const res = await callBackend<SiteSettingsData>("/api/settings");
  if (res.ok && res.data) {
    const merged: SiteSettingsData = {
      flashSaleHeading: res.data.flashSaleHeading || DEFAULT_SITE_SETTINGS.flashSaleHeading,
      flashSaleSubheading: res.data.flashSaleSubheading || DEFAULT_SITE_SETTINGS.flashSaleSubheading,
      promoBanner1: normalizePromoBanner(res.data.promoBanner1, DEFAULT_SITE_SETTINGS.promoBanner1),
      promoBanner2: normalizePromoBanner(res.data.promoBanner2, DEFAULT_SITE_SETTINGS.promoBanner2),
    };
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(merged));
      } catch {}
    }
    return cleanJson(merged);
  }
  return cleanJson(getSavedSiteSettingsSync());
});

export const updateSiteSettingsServerFn = createServerFn({ method: "POST" })
  .validator((data: Partial<SiteSettingsData>) => cleanJson(data))
  .handler(async ({ data }) => {
    const current = getSavedSiteSettingsSync();
    const nextLocal: SiteSettingsData = {
      flashSaleHeading:
        typeof data.flashSaleHeading === "string"
          ? data.flashSaleHeading.trim() || DEFAULT_SITE_SETTINGS.flashSaleHeading
          : current.flashSaleHeading,
      flashSaleSubheading:
        typeof data.flashSaleSubheading === "string"
          ? data.flashSaleSubheading.trim() || DEFAULT_SITE_SETTINGS.flashSaleSubheading
          : current.flashSaleSubheading,
      promoBanner1: data.promoBanner1
        ? normalizePromoBanner(data.promoBanner1, DEFAULT_SITE_SETTINGS.promoBanner1)
        : current.promoBanner1,
      promoBanner2: data.promoBanner2
        ? normalizePromoBanner(data.promoBanner2, DEFAULT_SITE_SETTINGS.promoBanner2)
        : current.promoBanner2,
    };

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(nextLocal));
        window.dispatchEvent(new CustomEvent("luxora:settings-updated", { detail: nextLocal }));
      } catch {}
    }

    const res = await callBackend<SiteSettingsData>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    });

    if (res.ok && res.data) {
      const serverMerged: SiteSettingsData = {
        flashSaleHeading: res.data.flashSaleHeading || nextLocal.flashSaleHeading,
        flashSaleSubheading: res.data.flashSaleSubheading || nextLocal.flashSaleSubheading,
        promoBanner1: normalizePromoBanner(res.data.promoBanner1, nextLocal.promoBanner1),
        promoBanner2: normalizePromoBanner(res.data.promoBanner2, nextLocal.promoBanner2),
      };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(serverMerged));
          window.dispatchEvent(new CustomEvent("luxora:settings-updated", { detail: serverMerged }));
        } catch {}
      }
      return cleanJson(serverMerged);
    }
    return cleanJson(nextLocal);
  });

export interface ContactInquiryPayload {
  name: string;
  phone: string;
  email?: string;
  serviceType?: string;
  location?: string;
  message: string;
}

export async function sendContactInquiry(
  payload: ContactInquiryPayload
): Promise<{ success: boolean; message: string }> {
  const res = await callBackend<{ success?: boolean; message?: string }>("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(res.message || "Failed to send inquiry. Please try again.");
  }
  return {
    success: true,
    message: res.message || "Inquiry sent successfully.",
  };
}

export interface InstagramReelItem {
  code: string;
  url: string;
  videoUrl: string;
  thumbnailUrl: string;
}

export async function getInstagramReels(codes: string[]): Promise<InstagramReelItem[]> {
  const query = codes.length > 0 ? `?codes=${encodeURIComponent(codes.join(","))}` : "";
  const res = await callBackend<{ reels?: InstagramReelItem[] }>(`/api/instagram-reels${query}`);
  if (res.ok) {
    const list = (res.data as any)?.reels || (res.raw as any)?.reels;
    if (Array.isArray(list)) {
      return list;
    }
  }
  return [];
}
