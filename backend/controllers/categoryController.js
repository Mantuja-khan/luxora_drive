import { Category } from "../models/Category.js";
import { Car } from "../models/Car.js";
import { loadAllCarsMeta } from "./carController.js";
import {
  getRequestOrigin,
  getCategoriesCache,
  setCategoriesCache,
  getCategoriesInFlight,
  setCategoriesInFlight,
  categoryMediaCache,
  parseMediaData,
  sendParsedMedia,
  invalidateCategoriesCache,
  invalidateCarsCache,
} from "../utils/mediaCache.js";

const categoryNameToSlug = (name = "") =>
  String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const getCarCategoriesList = (car) => {
  const raw = [];
  if (Array.isArray(car?.categories)) raw.push(...car.categories);
  if (typeof car?.category === "string" && car.category.trim()) {
    raw.push(...car.category.split(",").map((s) => s.trim()));
  }
  const seen = new Set();
  const result = [];
  for (const item of raw) {
    const clean = (item || "").trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
};

const carMatchesCategoryBackend = (car, catName, catSlug) => {
  const norm = String(catSlug || categoryNameToSlug(catName)).toLowerCase().trim();
  const aName = String(catName || norm).toLowerCase().trim();
  const aSlug = categoryNameToSlug(aName);
  if (norm.includes("flash") || aName.includes("flash")) {
    if (car?.flashSale?.active) {
      const endMs = car.flashSale.endsAt ? new Date(car.flashSale.endsAt).getTime() : NaN;
      if (!Number.isFinite(endMs) || endMs > Date.now()) {
        return true;
      }
    }
  }
  const cats = getCarCategoriesList(car);
  return cats.some((catRaw) => {
    const cat = catRaw.toLowerCase().trim();
    const cSlug = categoryNameToSlug(cat);
    return (
      cat === norm ||
      cSlug === norm ||
      cat === aName ||
      cSlug === aSlug ||
      norm === cSlug.replace(/^rent-/, "") ||
      cSlug === `rent-${norm}` ||
      norm.includes(cSlug) ||
      cSlug.includes(norm) ||
      cat.includes(norm.replace(/-/g, " ")) ||
      norm.replace(/-/g, " ").includes(cat) ||
      cat.includes(aName) ||
      aName.includes(cat)
    );
  });
};

const sortCategories = (rawCategories) =>
  [...rawCategories].sort((a, b) => {
    const oa = typeof a.order === "number" ? a.order : 9999;
    const ob = typeof b.order === "number" ? b.order : 9999;
    if (oa !== ob) return oa - ob;
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

export const loadAllCategories = async () => {
  const cached = getCategoriesCache();
  if (cached) return cached;

  const existingInFlight = getCategoriesInFlight();
  if (existingInFlight) return existingInFlight;

  const p = (async () => {
    const rawCategories = await Category.find({}).lean();
    const sorted = sortCategories(rawCategories);
    setCategoriesCache(sorted);
    return sorted;
  })().finally(() => {
    setCategoriesInFlight(null);
  });

  setCategoriesInFlight(p);
  return p;
};

const toLightweightCategory = (c, origin) => {
  const ver = c.updatedAt ? new Date(c.updatedAt).getTime() : 1;
  const slugOrId = encodeURIComponent(c.id || c.slug);
  return {
    ...c,
    image: c.image ? `${origin}/api/categories/${slugOrId}/image?v=${ver}` : "",
    topCtaImage: c.topCtaImage ? `${origin}/api/categories/${slugOrId}/top-cta-image?v=${ver}` : "",
  };
};

// GET /api/categories
export const getCategories = async (req, res) => {
  try {
    const [categories, allCars] = await Promise.all([
      loadAllCategories(),
      loadAllCarsMeta().catch(() => []),
    ]);
    const withLiveCounts = categories.map((cat) => {
      const liveCount = allCars.filter((car) =>
        carMatchesCategoryBackend(car, cat.name, cat.slug)
      ).length;
      return {
        ...cat,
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
      data: withLiveCounts.map((c) => toLightweightCategory(c, origin)),
    });
  } catch (error) {
    console.error("[Get Categories Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/categories/:slugOrId/image | /top-cta-image
export const getCategoryMedia = (field) => async (req, res) => {
  try {
    const slugOrId = String(req.params.slugOrId || "").toLowerCase();
    await loadAllCategories();
    const cached = categoryMediaCache.get(`${slugOrId}:${field}`);
    if (cached) {
      return sendParsedMedia(res, cached);
    }
    const category = await Category.findOne({
      $or: [{ slug: req.params.slugOrId }, { id: req.params.slugOrId }],
    }).lean();
    if (!category || !category[field]) {
      return res.status(404).end();
    }
    return sendParsedMedia(res, parseMediaData(category[field]));
  } catch {
    return res.status(500).end();
  }
};

// GET /api/categories/:slugOrId
export const getCategoryBySlug = async (req, res) => {
  try {
    const { slugOrId } = req.params;
    const [categories, allCars] = await Promise.all([
      loadAllCategories(),
      loadAllCarsMeta().catch(() => []),
    ]);
    const found = categories.find(
      (c) => c.slug === slugOrId || c.id === slugOrId
    );
    if (!found) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    const liveCount = allCars.filter((car) =>
      carMatchesCategoryBackend(car, found.name, found.slug)
    ).length;
    const foundWithCount = { ...found, carsCount: String(liveCount) };
    if (req.query.raw === "true") {
      return res.json({ success: true, data: foundWithCount });
    }
    return res.json({ success: true, data: toLightweightCategory(foundWithCount, getRequestOrigin(req)) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const syncCarsForCategory = async (catName, catSlug, selectedCarIds) => {
  if (!Array.isArray(selectedCarIds)) return 0;
  const selectedSet = new Set(
    selectedCarIds.map((x) => String(x || "").toLowerCase()).filter(Boolean)
  );
  const allCars = await Car.find({}, { id: 1, category: 1, categories: 1 }).lean();
  const bulkOps = [];

  for (const car of allCars) {
    const carIdLower = String(car.id || "").toLowerCase();
    const shouldInclude = selectedSet.has(carIdLower);
    const currentList = getCarCategoriesList(car);
    const withoutThisCat = currentList.filter((label) => {
      const l = label.toLowerCase().trim();
      const lSlug = categoryNameToSlug(l);
      const tName = String(catName || "").toLowerCase().trim();
      const tSlug = String(catSlug || categoryNameToSlug(tName)).toLowerCase().trim();
      return !(l === tName || lSlug === tSlug || l === tSlug || lSlug === categoryNameToSlug(tName));
    });

    const nextCategories = shouldInclude ? [...withoutThisCat, catName] : withoutThisCat;
    const nextPrimary = nextCategories[0] || "";
    const prevKey = JSON.stringify({ category: car.category || "", categories: currentList });
    const nextKey = JSON.stringify({ category: nextPrimary, categories: nextCategories });

    if (prevKey !== nextKey) {
      bulkOps.push({
        updateOne: {
          filter: { id: car.id },
          update: { $set: { category: nextPrimary, categories: nextCategories } },
        },
      });
    }
  }

  if (bulkOps.length > 0) {
    await Car.bulkWrite(bulkOps);
  }
  invalidateCarsCache();
  invalidateCategoriesCache();
  return selectedSet.size;
};

// POST /api/categories
export const createCategory = async (req, res) => {
  try {
    const { selectedCarIds, ...data } = req.body || {};
    const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const id = data.id || `cat-${Date.now()}`;

    const existing = await Category.findOne({ $or: [{ slug }, { id }] });
    if (existing) {
      return res.status(400).json({ success: false, message: "Category with this slug or ID already exists" });
    }

    const category = new Category({
      ...data,
      id,
      slug,
      featuredOnHome: data.featuredOnHome ?? true
    });

    await category.save();
    invalidateCategoriesCache();

    let liveCount = null;
    if (Array.isArray(selectedCarIds)) {
      liveCount = await syncCarsForCategory(category.name, category.slug, selectedCarIds);
    }

    const plain = category.toObject();
    if (liveCount !== null) {
      plain.carsCount = String(liveCount);
    }
    return res.status(201).json({ success: true, data: toLightweightCategory(plain, getRequestOrigin(req)) });
  } catch (error) {
    console.error("[Create Category Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/categories/:id
export const updateCategory = async (req, res) => {
  try {
    const { selectedCarIds, ...updates } = req.body || {};
    const isProxyImg = typeof updates.image === "string" && /\/api\/categories\/[^/]+\/image/.test(updates.image);
    const isProxyTop = typeof updates.topCtaImage === "string" && /\/api\/categories\/[^/]+\/top-cta-image/.test(updates.topCtaImage);
    if (isProxyImg || isProxyTop) {
      const existing = await Category.findOne({
        $or: [{ id: req.params.id }, { slug: req.params.id }]
      }).lean();
      if (existing) {
        if (isProxyImg) updates.image = existing.image || "";
        if (isProxyTop) updates.topCtaImage = existing.topCtaImage || "";
      } else {
        if (isProxyImg) delete updates.image;
        if (isProxyTop) delete updates.topCtaImage;
      }
    }

    let category = await Category.findOneAndUpdate(
      { $or: [{ id: req.params.id }, { slug: req.params.id }] },
      { $set: updates },
      { new: true }
    );
    if (!category) {
      // Upsert category if it was an initial category not yet persisted in MongoDB
      const slug = updates.slug || req.params.id;
      category = new Category({
        ...updates,
        id: req.params.id,
        slug,
        featuredOnHome: updates.featuredOnHome ?? true
      });
      await category.save();
    }
    invalidateCategoriesCache();

    let liveCount = null;
    if (Array.isArray(selectedCarIds)) {
      liveCount = await syncCarsForCategory(category.name, category.slug, selectedCarIds);
    }

    const plain = category.toObject();
    if (liveCount !== null) {
      plain.carsCount = String(liveCount);
    }
    return res.json({ success: true, data: toLightweightCategory(plain, getRequestOrigin(req)) });
  } catch (error) {
    console.error("[Update Category Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/categories/:id
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOneAndDelete({
      $or: [{ id: req.params.id }, { slug: req.params.id }]
    });
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    invalidateCategoriesCache();
    return res.json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
