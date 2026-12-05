import express from "express";
import { SiteSettings } from "../models/SiteSettings.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

const DEFAULT_SETTINGS = {
  key: "global",
  flashSaleHeading: "SUPERCAR FLASH SALE",
  flashSaleSubheading: "LIMITED TIME SUPERCAR SPECIALS • UP TO 56% OFF",
};

// GET /api/settings
router.get("/", async (req, res) => {
  try {
    const doc = await SiteSettings.findOne({ key: "global" }).lean();
    return res.json({
      success: true,
      data: {
        flashSaleHeading: doc?.flashSaleHeading || DEFAULT_SETTINGS.flashSaleHeading,
        flashSaleSubheading: doc?.flashSaleSubheading || DEFAULT_SETTINGS.flashSaleSubheading,
      },
    });
  } catch (error) {
    return res.json({
      success: true,
      data: DEFAULT_SETTINGS,
    });
  }
});

// PUT /api/settings
router.put("/", protectAdmin, async (req, res) => {
  try {
    const { flashSaleHeading, flashSaleSubheading } = req.body || {};
    const updateFields = {};
    if (typeof flashSaleHeading === "string") {
      updateFields.flashSaleHeading = flashSaleHeading.trim() || DEFAULT_SETTINGS.flashSaleHeading;
    }
    if (typeof flashSaleSubheading === "string") {
      updateFields.flashSaleSubheading = flashSaleSubheading.trim() || DEFAULT_SETTINGS.flashSaleSubheading;
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: "global" },
      { $set: { key: "global", ...updateFields } },
      { upsert: true, new: true }
    ).lean();

    return res.json({
      success: true,
      data: {
        flashSaleHeading: updated.flashSaleHeading,
        flashSaleSubheading: updated.flashSaleSubheading,
      },
    });
  } catch (error) {
    console.error("[Update SiteSettings Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
