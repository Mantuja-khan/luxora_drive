import mongoose from "mongoose";

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    flashSaleHeading: { type: String, default: "SUPERCAR FLASH SALE" },
    flashSaleSubheading: {
      type: String,
      default: "LIMITED TIME SUPERCAR SPECIALS • UP TO 56% OFF",
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

export const SiteSettings = mongoose.model("SiteSettings", SiteSettingsSchema);
