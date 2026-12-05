import express from "express";
import {
  getBrands,
  getBrandMedia,
  getBrandBySlug,
  createBrand,
  updateBrand,
  deleteBrand
} from "../controllers/brandController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.get("/", getBrands);
router.get("/:slugOrId/image", getBrandMedia("image"));
router.get("/:slugOrId/logo", getBrandMedia("logo"));
router.get("/:slugOrId", getBrandBySlug);

// Protected Admin routes
router.post("/", protectAdmin, createBrand);
router.put("/:id", protectAdmin, updateBrand);
router.delete("/:id", protectAdmin, deleteBrand);

export default router;
