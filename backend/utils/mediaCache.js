// Shared server-side RAM cache and binary image helpers to eliminate 20s-60s base64 JSON transfers

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_GALLERY_CACHE = 250;

export const getRequestOrigin = (req) => {
  const proto = String(req.headers["x-forwarded-proto"] || req.protocol || "http")
    .split(",")[0]
    .trim();
  const host = req.headers["x-forwarded-host"] || req.get("host") || "";
  return host ? `${proto}://${host}` : "";
};

export const parseMediaData = (rawValue) => {
  if (!rawValue || typeof rawValue !== "string") return null;
  if (!rawValue.startsWith("data:")) {
    return { redirectUrl: rawValue };
  }
  const base64Match = rawValue.match(/^data:([^;]+);base64,(.+)$/s);
  if (base64Match) {
    return {
      contentType: base64Match[1] || "image/webp",
      buffer: Buffer.from(base64Match[2], "base64"),
    };
  }
  const utf8Match = rawValue.match(/^data:([^,;]+)(?:;[^,]*)?,(.*)$/s);
  if (utf8Match) {
    return {
      contentType: utf8Match[1] || "image/svg+xml",
      buffer: Buffer.from(decodeURIComponent(utf8Match[2]), "utf8"),
    };
  }
  return null;
};

export const sendParsedMedia = (res, parsed, cacheSeconds = 31536000) => {
  if (!parsed) {
    return res.status(404).end();
  }
  if (parsed.redirectUrl) {
    return res.redirect(302, parsed.redirectUrl);
  }
  res.setHeader("Content-Type", parsed.contentType);
  res.setHeader("Content-Length", String(parsed.buffer.length));
  res.setHeader("ETag", `W/"img-${parsed.buffer.length}"`);
  res.setHeader(
    "Cache-Control",
    `public, max-age=${cacheSeconds}, immutable`
  );
  return res.status(200).send(parsed.buffer);
};

// --------------------
// Cars Meta & Image Caches
// --------------------
export const carCoverCache = new Map(); // key: carId.toLowerCase() -> parsed media
export const carGalleryCache = new Map(); // key: `${carId.toLowerCase()}:${idx}` -> parsed media

let carsMetaCache = null;
let carsMetaFetchedAt = 0;
let carsMetaInFlight = null;

export const getCarsMetaCache = () => {
  if (carsMetaCache && Date.now() - carsMetaFetchedAt < CACHE_TTL_MS) {
    return carsMetaCache;
  }
  return null;
};

export const setCarsMetaCache = (list) => {
  carsMetaCache = list;
  carsMetaFetchedAt = Date.now();
};

export const getCarsMetaInFlight = () => carsMetaInFlight;
export const setCarsMetaInFlight = (p) => {
  carsMetaInFlight = p;
};

export const setCachedCarImage = (carId, idx, rawValue) => {
  if (!carId || !rawValue) return;
  const parsed = parseMediaData(rawValue);
  if (!parsed) return;
  const lowerId = String(carId).toLowerCase();
  if (Number(idx) === 0) {
    carCoverCache.set(lowerId, parsed);
    return parsed;
  }
  const key = `${lowerId}:${idx}`;
  if (carGalleryCache.size >= MAX_GALLERY_CACHE && !carGalleryCache.has(key)) {
    const oldestKey = carGalleryCache.keys().next().value;
    if (oldestKey) carGalleryCache.delete(oldestKey);
  }
  carGalleryCache.set(key, parsed);
  return parsed;
};

export const getCachedCarImage = (carId, idx) => {
  const lowerId = String(carId).toLowerCase();
  if (Number(idx) === 0) {
    return carCoverCache.get(lowerId) || null;
  }
  return carGalleryCache.get(`${lowerId}:${idx}`) || null;
};

export const invalidateCarsCache = (carId) => {
  carsMetaCache = null;
  carsMetaFetchedAt = 0;
  if (carId) {
    const lowerId = String(carId).toLowerCase();
    carCoverCache.delete(lowerId);
    for (const k of Array.from(carGalleryCache.keys())) {
      if (k.startsWith(`${lowerId}:`)) {
        carGalleryCache.delete(k);
      }
    }
  } else {
    carCoverCache.clear();
    carGalleryCache.clear();
  }
};

// --------------------
// Brands Cache
// --------------------
let brandsCache = null;
let brandsFetchedAt = 0;
let brandsInFlight = null;
export const brandMediaCache = new Map(); // key: `${idLower}:image|logo` -> parsed media

export const getBrandsCache = () => {
  if (brandsCache && Date.now() - brandsFetchedAt < CACHE_TTL_MS) {
    return brandsCache;
  }
  return null;
};

export const setBrandsCache = (brands) => {
  brandsCache = brands;
  brandsFetchedAt = Date.now();
  brandMediaCache.clear();
  for (const b of brands) {
    const keyBase = String(b.id || b.slug || "").toLowerCase();
    if (!keyBase) continue;
    const imgParsed = parseMediaData(b.image);
    const logoParsed = parseMediaData(b.logo);
    if (imgParsed) brandMediaCache.set(`${keyBase}:image`, imgParsed);
    if (logoParsed) brandMediaCache.set(`${keyBase}:logo`, logoParsed);
  }
};

export const getBrandsInFlight = () => brandsInFlight;
export const setBrandsInFlight = (p) => {
  brandsInFlight = p;
};

export const invalidateBrandsCache = () => {
  brandsCache = null;
  brandsFetchedAt = 0;
  brandMediaCache.clear();
};

// --------------------
// Categories Cache
// --------------------
let categoriesCache = null;
let categoriesFetchedAt = 0;
let categoriesInFlight = null;
export const categoryMediaCache = new Map(); // key: `${idLower}:image|topCtaImage` -> parsed media

export const getCategoriesCache = () => {
  if (categoriesCache && Date.now() - categoriesFetchedAt < CACHE_TTL_MS) {
    return categoriesCache;
  }
  return null;
};

export const setCategoriesCache = (categories) => {
  categoriesCache = categories;
  categoriesFetchedAt = Date.now();
  categoryMediaCache.clear();
  for (const c of categories) {
    const keyBase = String(c.id || c.slug || "").toLowerCase();
    if (!keyBase) continue;
    const imgParsed = parseMediaData(c.image);
    const topParsed = parseMediaData(c.topCtaImage);
    if (imgParsed) categoryMediaCache.set(`${keyBase}:image`, imgParsed);
    if (topParsed) categoryMediaCache.set(`${keyBase}:topCtaImage`, topParsed);
  }
};

export const getCategoriesInFlight = () => categoriesInFlight;
export const setCategoriesInFlight = (p) => {
  categoriesInFlight = p;
};

export const invalidateCategoriesCache = () => {
  categoriesCache = null;
  categoriesFetchedAt = 0;
  categoryMediaCache.clear();
};
