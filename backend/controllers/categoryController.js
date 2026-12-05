import { Category } from "../models/Category.js";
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
} from "../utils/mediaCache.js";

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
    const categories = await loadAllCategories();
    if (req.query.raw === "true") {
      return res.json({ success: true, count: categories.length, data: categories });
    }
    const origin = getRequestOrigin(req);
    return res.json({
      success: true,
      count: categories.length,
      data: categories.map((c) => toLightweightCategory(c, origin)),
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
    const categories = await loadAllCategories();
    const found = categories.find(
      (c) => c.slug === slugOrId || c.id === slugOrId
    );
    if (!found) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    if (req.query.raw === "true") {
      return res.json({ success: true, data: found });
    }
    return res.json({ success: true, data: toLightweightCategory(found, getRequestOrigin(req)) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/categories
export const createCategory = async (req, res) => {
  try {
    const data = req.body;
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
    return res.status(201).json({ success: true, data: toLightweightCategory(category.toObject(), getRequestOrigin(req)) });
  } catch (error) {
    console.error("[Create Category Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/categories/:id
export const updateCategory = async (req, res) => {
  try {
    const updates = { ...req.body };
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
    return res.json({ success: true, data: toLightweightCategory(category.toObject(), getRequestOrigin(req)) });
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
