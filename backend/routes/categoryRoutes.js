import express from "express";
import {
  getCategories,
  getCategoryMedia,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory
} from "../controllers/categoryController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.get("/", getCategories);
router.get("/:slugOrId/image", getCategoryMedia("image"));
router.get("/:slugOrId/top-cta-image", getCategoryMedia("topCtaImage"));
router.get("/:slugOrId", getCategoryBySlug);

// Protected Admin routes
router.post("/", protectAdmin, createCategory);
router.put("/:id", protectAdmin, updateCategory);
router.delete("/:id", protectAdmin, deleteCategory);

export default router;
