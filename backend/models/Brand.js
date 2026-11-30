import mongoose from "mongoose";

const BrandSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  headline: { type: String, default: "" },
  description: { type: String, default: "" },
  heroTag: { type: String, default: "" },
  image: { type: String, default: "" },
  logo: { type: String, default: "" },
  carsCount: { type: String, default: "" },
  country: { type: String, default: "" },
  order: { type: Number, default: 0 }
}, {
  timestamps: true,
  strict: false
});

export const Brand = mongoose.model("Brand", BrandSchema);
