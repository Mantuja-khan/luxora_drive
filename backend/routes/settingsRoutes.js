import express from "express";
import { SiteSettings } from "../models/SiteSettings.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

const DEFAULT_SETTINGS = {
  key: "global",
  flashSaleHeading: "SUPERCAR FLASH SALE",
  flashSaleSubheading: "LIMITED TIME SUPERCAR SPECIALS • UP TO 56% OFF",
  promoBanner1: {
    heading: "NEED A CAR ??",
    subheading:
      "Instant 24/7 delivery • 0% security deposit options • Comprehensive VIP insurance.",
    image: "",
    categorySlug: "",
  },
  promoBanner2: {
    heading: "WEEKEND ESCAPE ??",
    subheading:
      "Rent 4 days and get 1 day completely free • Free hotel / private villa handover.",
    image: "",
    categorySlug: "",
  },
};

const normalizePromoBanner = (incoming, fallback) => ({
  heading:
    typeof incoming?.heading === "string" && incoming.heading.trim()
      ? incoming.heading.trim()
      : fallback.heading,
  subheading:
    typeof incoming?.subheading === "string" && incoming.subheading.trim()
      ? incoming.subheading.trim()
      : fallback.subheading,
  image: typeof incoming?.image === "string" ? incoming.image.trim() : fallback.image,
  categorySlug:
    typeof incoming?.categorySlug === "string"
      ? incoming.categorySlug.trim()
      : fallback.categorySlug || "",
});

const formatSettingsResponse = (doc) => ({
  flashSaleHeading: doc?.flashSaleHeading || DEFAULT_SETTINGS.flashSaleHeading,
  flashSaleSubheading: doc?.flashSaleSubheading || DEFAULT_SETTINGS.flashSaleSubheading,
  promoBanner1: normalizePromoBanner(doc?.promoBanner1, DEFAULT_SETTINGS.promoBanner1),
  promoBanner2: normalizePromoBanner(doc?.promoBanner2, DEFAULT_SETTINGS.promoBanner2),
});

// GET /api/settings
router.get("/", async (req, res) => {
  try {
    const doc = await SiteSettings.findOne({ key: "global" }).lean();
    return res.json({
      success: true,
      data: formatSettingsResponse(doc),
    });
  } catch (error) {
    return res.json({
      success: true,
      data: formatSettingsResponse(null),
    });
  }
});

// PUT /api/settings
router.put("/", protectAdmin, async (req, res) => {
  try {
    const { flashSaleHeading, flashSaleSubheading, promoBanner1, promoBanner2 } = req.body || {};
    const updateFields = {};
    if (typeof flashSaleHeading === "string") {
      updateFields.flashSaleHeading = flashSaleHeading.trim() || DEFAULT_SETTINGS.flashSaleHeading;
    }
    if (typeof flashSaleSubheading === "string") {
      updateFields.flashSaleSubheading =
        flashSaleSubheading.trim() || DEFAULT_SETTINGS.flashSaleSubheading;
    }
    if (promoBanner1 && typeof promoBanner1 === "object") {
      updateFields.promoBanner1 = normalizePromoBanner(promoBanner1, DEFAULT_SETTINGS.promoBanner1);
    }
    if (promoBanner2 && typeof promoBanner2 === "object") {
      updateFields.promoBanner2 = normalizePromoBanner(promoBanner2, DEFAULT_SETTINGS.promoBanner2);
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      { $set: { key: "global", ...updateFields } },
      { upsert: true, new: true }
    ).lean();

    return res.json({
      success: true,
      data: formatSettingsResponse(updated),
    });
  } catch (error) {
    console.error("[Update SiteSettings Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
