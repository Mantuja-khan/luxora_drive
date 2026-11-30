/**
 * Client-Side API Utility for Luxora Drive (luxoradrive.com)
 * Connects Frontend directly to the Backend Express API at https://api.luxoradrive.com
 */

// Determine API base URL dynamically
export const API_BASE_URL: string =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_BACKEND_URL) ||
  (typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:4002"
    : "https://api.luxoradrive.com");

/**
 * Helper to execute JSON API requests
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; message?: string; [key: string]: any }> {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...((options.headers as Record<string, string>) || {})
  };

  try {
    const res = await fetch(url, { ...options, headers });
    const json = await res.json();
    return json;
  } catch (error: any) {
    console.warn(`[API Client Error on ${endpoint}]:`, error);
    return { success: false, message: error?.message || "Network error" };
  }
}

/**
 * Fetch all cars from Backend API
 */
export async function fetchApiCars(params?: {
  brand?: string;
  category?: string;
  flashOnly?: boolean;
  homeOnly?: boolean;
  search?: string;
}) {
  const query = new URLSearchParams();
  if (params?.brand) query.set("brand", params.brand);
  if (params?.category) query.set("category", params.category);
  if (params?.flashOnly) query.set("flashOnly", "true");
  if (params?.homeOnly) query.set("homeOnly", "true");
  if (params?.search) query.set("search", params.search);

  const qs = query.toString() ? `?${query.toString()}` : "";
  return apiRequest<any[]>(`/api/cars${qs}`);
}

/**
 * Fetch a single car by its ID
 */
export async function fetchApiCarById(id: string) {
  return apiRequest<any>(`/api/cars/${id}`);
}

/**
 * Fetch all categories from Backend API
 */
export async function fetchApiCategories() {
  return apiRequest<any[]>(`/api/categories`);
}

/**
 * Fetch all brands from Backend API
 */
export async function fetchApiBrands() {
  return apiRequest<any[]>(`/api/brands`);
}

/**
 * Login admin against Backend Express API
 */
export async function loginApiAdmin(credentials: { email: string; password: string }) {
  return apiRequest<{ token: string; user: any }>(`/api/auth/login`, {
    method: "POST",
    body: JSON.stringify(credentials)
  });
}

/**
 * Create a new vehicle (Protected - requires JWT token)
 */
export async function createApiCar(carData: any, token?: string) {
  return apiRequest<any>(`/api/cars`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(carData)
  });
}

/**
 * Update a vehicle (Protected - requires JWT token)
 */
export async function updateApiCar(id: string, updates: any, token?: string) {
  return apiRequest<any>(`/api/cars/${id}`, {
    method: "PUT",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(updates)
  });
}

/**
 * Delete a vehicle (Protected - requires JWT token)
 */
export async function deleteApiCar(id: string, token?: string) {
  return apiRequest<{ success: boolean }>(`/api/cars/${id}`, {
    method: "DELETE",
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
}
