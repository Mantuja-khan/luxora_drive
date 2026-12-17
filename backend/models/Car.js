import mongoose from "mongoose";

const CarSpecsSchema = new mongoose.Schema({
  engine: { type: String, default: "" },
  power: { type: String, default: "" },
  speed: { type: String, default: "" },
  accel: { type: String, default: "" },
  gear: { type: String, default: "" },
  weight: { type: String, default: "" },
}, { _id: false });

const CustomSpecSchema = new mongoose.Schema({
  label: { type: String, default: "" },
  value: { type: String, default: "" }
}, { _id: false });

const FeatureGroupSchema = new mongoose.Schema({
  heading: { type: String, default: "" },
  points: [{ type: String }]
}, { _id: false });

const FlashSaleSchema = new mongoose.Schema({
  active: { type: Boolean, default: false },
  discountPercent: { type: Number, default: 0 },
  dealPrice: { type: Number },
  badgeText: { type: String, default: "" },
  endsAt: { type: Date }
}, { _id: false });

const LeaseToOwnSchema = new mongoose.Schema({
  active: { type: Boolean, default: false },
  monthlyPrice: { type: Number, default: 0 },
  yearlyPrice: { type: Number, default: 0 },
  downPayment: { type: Number, default: 0 },
  durationMonths: { type: Number, default: 24 },
  totalOwnPrice: { type: Number, default: 0 }
}, { _id: false });

const CarSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  brand: { type: String, required: true },
  category: { type: String, required: true },
  categories: [{ type: String }],
  location: { type: String, required: true },
  dailyRate: { type: Number, required: true },
  originalDailyRate: { type: Number },
  weeklyRate: { type: Number },
  originalWeeklyRate: { type: Number },
  monthlyRate: { type: Number },
  originalMonthlyRate: { type: Number },
  images: [{ type: String }],
  description: { type: String, default: "" },
  specs: { type: CarSpecsSchema, default: () => ({}) },
  customSpecs: [CustomSpecSchema],
  features: [{ type: String }],
  featureGroups: [FeatureGroupSchema],
  flashSale: { type: FlashSaleSchema, default: () => ({ active: false, discountPercent: 0 }) },
  leaseToOwn: { type: LeaseToOwnSchema, default: () => ({ active: false, monthlyPrice: 0, yearlyPrice: 0, downPayment: 0, durationMonths: 24, totalOwnPrice: 0 }) },
  featuredOnHome: { type: Boolean, default: true }, // Select whether to show on Home Page
  order: { type: Number, default: 9999 }, // Display order number (1 = first, 2 = second, etc.)
}, {
  timestamps: true,
  strict: false
});

CarSchema.index({ createdAt: -1 });
CarSchema.index({ order: 1, createdAt: -1 });

export const Car = mongoose.model("Car", CarSchema);
