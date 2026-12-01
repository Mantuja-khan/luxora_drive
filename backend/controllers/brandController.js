import { Brand } from "../models/Brand.js";

// GET /api/brands
export const getBrands = async (req, res) => {
  try {
    const rawBrands = await Brand.find({}).lean();
    const brands = [...rawBrands].sort((a, b) => {
      const oa = typeof a.order === "number" ? a.order : 9999;
      const ob = typeof b.order === "number" ? b.order : 9999;
      if (oa !== ob) return oa - ob;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });
    return res.json({ success: true, count: brands.length, data: brands });
  } catch (error) {
    console.error("[Get Brands Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/brands/:slugOrId
export const getBrandBySlug = async (req, res) => {
  try {
    const { slugOrId } = req.params;
    const brand = await Brand.findOne({
      $or: [{ slug: slugOrId }, { id: slugOrId }]
    });
    if (!brand) {
      return res.status(404).json({ success: false, message: "Brand not found" });
    }
    return res.json({ success: true, data: brand });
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
    return res.status(201).json({ success: true, data: brand });
  } catch (error) {
    console.error("[Create Brand Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/brands/:id
export const updateBrand = async (req, res) => {
  try {
    let brand = await Brand.findOneAndUpdate(
      { $or: [{ id: req.params.id }, { slug: req.params.id }] },
      { $set: req.body },
      { new: true }
    );
    if (!brand) {
      // Upsert brand if it was an initial brand not yet persisted in MongoDB
      const slug = req.body.slug || req.params.id;
      brand = new Brand({
        ...req.body,
        id: req.params.id,
        slug
      });
      await brand.save();
    }
    return res.json({ success: true, data: brand });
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
    return res.json({ success: true, message: "Brand deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
