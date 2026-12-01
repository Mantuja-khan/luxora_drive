import { Category } from "../models/Category.js";

// GET /api/categories
export const getCategories = async (req, res) => {
  try {
    const rawCategories = await Category.find({}).lean();
    const categories = [...rawCategories].sort((a, b) => {
      const oa = typeof a.order === "number" ? a.order : 9999;
      const ob = typeof b.order === "number" ? b.order : 9999;
      if (oa !== ob) return oa - ob;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
    return res.json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    console.error("[Get Categories Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/categories/:slugOrId
export const getCategoryBySlug = async (req, res) => {
  try {
    const { slugOrId } = req.params;
    const category = await Category.findOne({
      $or: [{ slug: slugOrId }, { id: slugOrId }]
    });
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    return res.json({ success: true, data: category });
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
    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    console.error("[Create Category Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/categories/:id
export const updateCategory = async (req, res) => {
  try {
    let category = await Category.findOneAndUpdate(
      { $or: [{ id: req.params.id }, { slug: req.params.id }] },
      { $set: req.body },
      { new: true }
    );
    if (!category) {
      // Upsert category if it was an initial category not yet persisted in MongoDB
      const slug = req.body.slug || req.params.id;
      category = new Category({
        ...req.body,
        id: req.params.id,
        slug,
        featuredOnHome: req.body.featuredOnHome ?? true
      });
      await category.save();
    }
    return res.json({ success: true, data: category });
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
    return res.json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
