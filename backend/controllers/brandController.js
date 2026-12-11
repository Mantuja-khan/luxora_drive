import { Brand } from "../models/Brand.js";
import { loadAllCarsMeta } from "./carController.js";
import {
  getRequestOrigin,
  getBrandsCache,
  setBrandsCache,
  getBrandsInFlight,
  setBrandsInFlight,
  brandMediaCache,
  parseMediaData,
  sendParsedMedia,
  invalidateBrandsCache,
} from "../utils/mediaCache.js";

const normalizeBrandSlug = (val = "") =>
  String(val)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const carMatchesBrandBackend = (car, brandName, brandSlug) => {
  const norm = normalizeBrandSlug(brandSlug || brandName);
  const targetName = String(brandName || "").toLowerCase().trim();
  const targetSlug = normalizeBrandSlug(targetName);
  const b = String(car?.brand || "").toLowerCase().trim();
  const bSlug = normalizeBrandSlug(b);
  const n = String(car?.name || "").toLowerCase().trim();
  return (
    (b && (b === norm || bSlug === norm || b === targetName || bSlug === targetSlug)) ||
    (b.length > 1 &&
      norm.length > 0 &&
      (b.includes(norm) ||
        norm.includes(b) ||
        (targetName && (b.includes(targetName) || targetName.includes(b))))) ||
    (norm.length > 1 && n.includes(norm)) ||
    (norm === "mercedes" && (b.includes("mercedes") || n.includes("g63"))) ||
    (norm === "lamborghini" && (b.includes("lambo") || n.includes("huracan"))) ||
    (norm === "porsche" && (b.includes("porsche") || n.includes("911"))) ||
    (norm === "ferrari" && (b.includes("ferrari") || n.includes("f8"))) ||
    (norm === "nissan" && (b.includes("nissan") || n.includes("patrol"))) ||
    (norm === "range-rover" && (b.includes("rover") || n.includes("defender")))
  );
};

const sortBrands = (rawBrands) =>
  [...rawBrands].sort((a, b) => {
    const oa = typeof a.order === "number" ? a.order : 9999;
    const ob = typeof b.order === "number" ? b.order : 9999;
    if (oa !== ob) return oa - ob;
    return String(a.name || "").localeCompare(String(b.name || ""));
  });

export const loadAllBrands = async () => {
  const cached = getBrandsCache();
  if (cached) return cached;

  const existingInFlight = getBrandsInFlight();
  if (existingInFlight) return existingInFlight;

  const p = (async () => {
    const rawBrands = await Brand.find({}).lean();
    const sorted = sortBrands(rawBrands);
    setBrandsCache(sorted);
    return sorted;
  })().finally(() => {
    setBrandsInFlight(null);
  });

  setBrandsInFlight(p);
  return p;
};

const toLightweightBrand = (b, origin) => {
  const ver = b.updatedAt ? new Date(b.updatedAt).getTime() : 1;
  const slugOrId = encodeURIComponent(b.id || b.slug);
  return {
    ...b,
    image: b.image ? `${origin}/api/brands/${slugOrId}/image?v=${ver}` : "",
    logo: b.logo ? `${origin}/api/brands/${slugOrId}/logo?v=${ver}` : "",
  };
};

// GET /api/brands
export const getBrands = async (req, res) => {
  try {
    const [brands, allCars] = await Promise.all([
      loadAllBrands(),
      loadAllCarsMeta().catch(() => []),
    ]);
    const withLiveCounts = brands.map((brand) => {
      const liveCount = allCars.filter((car) =>
        carMatchesBrandBackend(car, brand.name, brand.slug)
      ).length;
      return {
        ...brand,
        carsCount: String(liveCount),
      };
    });
    if (req.query.raw === "true") {
      return res.json({ success: true, count: withLiveCounts.length, data: withLiveCounts });
    }
    const origin = getRequestOrigin(req);
    return res.json({
      success: true,
      count: withLiveCounts.length,
      data: withLiveCounts.map((b) => toLightweightBrand(b, origin)),
    });
  } catch (error) {
    console.error("[Get Brands Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/brands/:slugOrId/image | /logo
export const getBrandMedia = (field) => async (req, res) => {
  try {
    const slugOrId = String(req.params.slugOrId || "").toLowerCase();
    await loadAllBrands();
    const cached = brandMediaCache.get(`${slugOrId}:${field}`);
    if (cached) {
      return sendParsedMedia(res, cached);
    }
    const brand = await Brand.findOne({
      $or: [{ slug: req.params.slugOrId }, { id: req.params.slugOrId }],
    }).lean();
    if (!brand || !brand[field]) {
      return res.status(404).end();
    }
    return sendParsedMedia(res, parseMediaData(brand[field]));
  } catch {
    return res.status(500).end();
  }
};

// GET /api/brands/:slugOrId
export const getBrandBySlug = async (req, res) => {
  try {
    const { slugOrId } = req.params;
    const [brands, allCars] = await Promise.all([
      loadAllBrands(),
      loadAllCarsMeta().catch(() => []),
    ]);
    const found = brands.find(
      (b) => b.slug === slugOrId || b.id === slugOrId
    );
    if (!found) {
      return res.status(404).json({ success: false, message: "Brand not found" });
    }
    const liveCount = allCars.filter((car) =>
      carMatchesBrandBackend(car, found.name, found.slug)
    ).length;
    const foundWithCount = { ...found, carsCount: String(liveCount) };
    if (req.query.raw === "true") {
      return res.json({ success: true, data: foundWithCount });
    }
    return res.json({ success: true, data: toLightweightBrand(foundWithCount, getRequestOrigin(req)) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/brands
export const createBrand = async (req, res) => {
  try {
    const data = req.body;
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const id = data.id || slug;

    const existing = await Brand.findOne({ $or: [{ slug }, { id }] });
    if (existing) {
      return res.status(400).json({ success: false, message: "Brand with this slug or ID already exists" });
    }

    const brand = new Brand({
      ...data,
      id,
      slug
    });

    await brand.save();
    invalidateBrandsCache();
    return res.status(201).json({ success: true, data: toLightweightBrand(brand.toObject(), getRequestOrigin(req)) });
  } catch (error) {
    console.error("[Create Brand Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/brands/:id
export const updateBrand = async (req, res) => {
  try {
    const updates = { ...req.body };
    const isProxyImage = typeof updates.image === "string" && /\/api\/brands\/[^/]+\/image/.test(updates.image);
    const isProxyLogo = typeof updates.logo === "string" && /\/api\/brands\/[^/]+\/logo/.test(updates.logo);
    if (isProxyImage || isProxyLogo) {
      const existing = await Brand.findOne({
        $or: [{ id: req.params.id }, { slug: req.params.id }]
      }).lean();
      if (existing) {
        if (isProxyImage) updates.image = existing.image || "";
        if (isProxyLogo) updates.logo = existing.logo || "";
      } else {
        if (isProxyImage) delete updates.image;
        if (isProxyLogo) delete updates.logo;
      }
    }

    let brand = await Brand.findOneAndUpdate(
      { $or: [{ id: req.params.id }, { slug: req.params.id }] },
      { $set: updates },
      { new: true }
    );
    if (!brand) {
      // Upsert brand if it was an initial brand not yet persisted in MongoDB
      const slug = updates.slug || req.params.id;
      brand = new Brand({
        ...updates,
        id: req.params.id,
        slug
      });
      await brand.save();
    }
    invalidateBrandsCache();
    return res.json({ success: true, data: toLightweightBrand(brand.toObject(), getRequestOrigin(req)) });
  } catch (error) {
    console.error("[Update Brand Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/brands/:id
export const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findOneAndDelete({
      $or: [{ id: req.params.id }, { slug: req.params.id }]
    });
    if (!brand) {
      return res.status(404).json({ success: false, message: "Brand not found" });
    }
    invalidateBrandsCache();
    return res.json({ success: true, message: "Brand deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
