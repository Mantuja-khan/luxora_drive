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
const BACKEND_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_BACKEND_URL) ||
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  (typeof process !== "undefined" && (process.env.VITE_BACKEND_URL || process.env.VITE_API_URL || process.env.BACKEND_URL)) ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:4002"
    : "https://api.luxoradrive.com");

/**
 * Resilient fetch helper to query Backend Express API (if active)
 */
async function fetchFromBackend<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
  if (!BACKEND_URL) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${BACKEND_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...((options.headers as any) || {})
      }
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? json;
  } catch {
    return null;
  }
}

// ==========================================
// CAR SERVER FUNCTIONS
// ==========================================

// Server RPC to fetch all cars (Backend REST API -> MongoDB Atlas fallback)
export const getCarsServerFn = createServerFn({ method: "GET" }).handler(async () => {
  const backendCars = await fetchFromBackend<CarDocument[]>("/api/cars");
  if (Array.isArray(backendCars) && backendCars.length > 0) {
    return cleanJson(backendCars);
  }
  const cars = await getAllCars();
  return cleanJson(cars);
});

// Server RPC to fetch cars specifically featured on the storefront home page
export const getHomeFeaturedCarsServerFn = createServerFn({ method: "GET" }).handler(async () => {
  const backendCars = await fetchFromBackend<CarDocument[]>("/api/cars?homeOnly=true");
  if (Array.isArray(backendCars) && backendCars.length > 0) {
    return cleanJson(backendCars);
  }
  const cars = await getAllCars();
  return cleanJson(cars.filter((c) => c.featuredOnHome !== false));
});

// Server RPC to create a new car in MongoDB
export const createCarServerFn = createServerFn({ method: "POST" })
  .validator((data: Omit<CarDocument, "id" | "createdAt" | "updatedAt">) => cleanJson(data))
  .handler(async ({ data }) => {
    // Attempt backend save
    await fetchFromBackend("/api/cars", {
      method: "POST",
      body: JSON.stringify(data)
    });
    const newCar = await createCar(data);
    return cleanJson(newCar);
  });

// Server RPC to update a car in MongoDB
export const updateCarServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; updates: Partial<CarDocument> }) => cleanJson(data))
  .handler(async ({ data }) => {
    // Attempt backend update
    await fetchFromBackend(`/api/cars/${data.id}`, {
      method: "PUT",
      body: JSON.stringify(data.updates)
    });
    const updated = await updateCar(data.id, data.updates);
    return cleanJson(updated);
  });

// Server RPC to toggle featured on home page
export const toggleFeaturedHomeServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; featuredOnHome: boolean }) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend(`/api/cars/${data.id}/featured`, {
      method: "PATCH",
      body: JSON.stringify({ featuredOnHome: data.featuredOnHome })
    });
    const updated = await updateCar(data.id, { featuredOnHome: data.featuredOnHome });
    return cleanJson(updated);
  });

// Server RPC to toggle / update flash sale
export const toggleFlashSaleServerFn = createServerFn({ method: "POST" })
  .validator((data: {
    id: string;
    active: boolean;
    discountPercent?: number;
    dealPrice?: number;
    badgeText?: string;
  }) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend(`/api/cars/${data.id}/flash-sale`, {
      method: "PATCH",
      body: JSON.stringify(data)
    });
    const updated = await updateCar(data.id, {
      flashSale: {
        active: data.active,
        discountPercent: data.discountPercent ?? 25,
        dealPrice: data.dealPrice,
        badgeText: data.badgeText ?? `${data.discountPercent ?? 25}% FLASH SALE`
      }
    });
    return cleanJson(updated);
  });

// Server RPC to delete a car from MongoDB
export const deleteCarServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend(`/api/cars/${data.id}`, {
      method: "DELETE"
    });
    const success = await deleteCar(data.id);
    return cleanJson({ success });
  });

// Server RPC to authenticate Admin
export const loginAdminServerFn = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => cleanJson(data))
  .handler(async ({ data }) => {
    // 1. Try Backend REST API auth if online
    const backendRes = await fetchFromBackend<{ token: string; user: any; success: boolean }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data)
    });
    if (backendRes && backendRes.token) {
      return cleanJson({
        success: true,
        user: backendRes.user || {
          email: data.email,
          role: "Fleet Director & Super Admin",
          name: "Luxora Master Admin"
        },
        token: backendRes.token
      });
    }

    // 2. Direct fallback authentication
    if (data.email === "admin@luxoradrive.com" && data.password === "admin123") {
      return cleanJson({
        success: true,
        user: {
          email: "admin@luxoradrive.com",
          role: "Fleet Director & Super Admin",
          name: "Luxora Master Admin"
        },
        token: `luxora-jwt-token-${Date.now()}`
      });
    }
    return cleanJson({
      success: false,
      message: "Invalid credentials"
    });
  });

// ==========================================
// CATEGORY SERVER FUNCTIONS
// ==========================================

export const getCategoriesServerFn = createServerFn({ method: "GET" }).handler(async () => {
  const backendCats = await fetchFromBackend<CategoryDocument[]>("/api/categories");
  if (Array.isArray(backendCats) && backendCats.length > 0) {
    return cleanJson(backendCats);
  }
  const categories = await getAllCategories();
  return cleanJson(categories);
});

export const createCategoryServerFn = createServerFn({ method: "POST" })
  .validator((data: Omit<CategoryDocument, "id" | "createdAt" | "updatedAt">) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend("/api/categories", {
      method: "POST",
      body: JSON.stringify(data)
    });
    const newCat = await createCategory(data);
    return cleanJson(newCat);
  });

export const updateCategoryServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; updates: Partial<CategoryDocument> }) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend(`/api/categories/${data.id}`, {
      method: "PUT",
      body: JSON.stringify(data.updates)
    });
    const updated = await updateCategory(data.id, data.updates);
    return cleanJson(updated);
  });

export const deleteCategoryServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend(`/api/categories/${data.id}`, {
      method: "DELETE"
    });
    const success = await deleteCategory(data.id);
    return cleanJson({ success });
  });

// ==========================================
// BRAND SERVER FUNCTIONS
// ==========================================

export const getBrandsServerFn = createServerFn({ method: "GET" }).handler(async () => {
  const backendBrands = await fetchFromBackend<BrandDocument[]>("/api/brands");
  if (Array.isArray(backendBrands) && backendBrands.length > 0) {
    return cleanJson(backendBrands);
  }
  const brands = await getAllBrands();
  return cleanJson(brands);
});

export const createBrandServerFn = createServerFn({ method: "POST" })
  .validator((data: Omit<BrandDocument, "id" | "createdAt" | "updatedAt">) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend("/api/brands", {
      method: "POST",
      body: JSON.stringify(data)
    });
    const newBrand = await createBrand(data);
    return cleanJson(newBrand);
  });

export const updateBrandServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; updates: Partial<BrandDocument> }) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend(`/api/brands/${data.id}`, {
      method: "PUT",
      body: JSON.stringify(data.updates)
    });
    const updated = await updateBrand(data.id, data.updates);
    return cleanJson(updated);
  });

export const deleteBrandServerFn = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => cleanJson(data))
  .handler(async ({ data }) => {
    await fetchFromBackend(`/api/brands/${data.id}`, {
      method: "DELETE"
    });
    const success = await deleteBrand(data.id);
    return cleanJson({ success });
  });
