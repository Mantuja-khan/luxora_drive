import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  headline: { type: String, default: "" },
  description: { type: String, default: "" },
  heroTag: { type: String, default: "" },
  image: { type: String, default: "" },
  topCtaImage: { type: String, default: "" },
  carsCount: { type: String, default: "" },
  featuredOnHome: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, {
  timestamps: true,
  strict: false
});

export const Category = mongoose.model("Category", CategorySchema);
