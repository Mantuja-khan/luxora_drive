import mongoose from "mongoose";

const PromoBannerSchema = new mongoose.Schema(
  {
    heading: { type: String, default: "" },
    subheading: { type: String, default: "" },
    image: { type: String, default: "" },
    categorySlug: { type: String, default: "" },
  },
  { _id: false }
);

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    flashSaleHeading: { type: String, default: "SUPERCAR FLASH SALE" },
    flashSaleSubheading: {
      type: String,
      default: "LIMITED TIME SUPERCAR SPECIALS • UP TO 56% OFF",
    },
    promoBanner1: {
      type: PromoBannerSchema,
      default: () => ({
        heading: "NEED A CAR ??",
        subheading:
          "Instant 24/7 delivery • 0% security deposit options • Comprehensive VIP insurance.",
        image: "",
        categorySlug: "",
      }),
    },
    promoBanner2: {
      type: PromoBannerSchema,
      default: () => ({
        heading: "WEEKEND ESCAPE ??",
        subheading:
          "Rent 4 days and get 1 day completely free • Free hotel / private villa handover.",
        image: "",
        categorySlug: "",
      }),
    },
  },
  {
    timestamps: true,
    strict: false,
  }
);

export const SiteSettings = mongoose.model("SiteSettings", SiteSettingsSchema);
