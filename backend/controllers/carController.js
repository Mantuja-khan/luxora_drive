import { Car } from "../models/Car.js";

const sortCarsByOrder = (cars) =>
  [...cars].sort((a, b) => {
    const oa = typeof a.order === "number" && a.order > 0 ? a.order : 999999;
    const ob = typeof b.order === "number" && b.order > 0 ? b.order : 999999;
    if (oa !== ob) return oa - ob;
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

// GET /api/cars (Query filters: brand, category, flashOnly, homeOnly, slim, noImages, imageLimit, ids, skip, limit)
export const getCars = async (req, res) => {
  try {
    const { brand, category, flashOnly, homeOnly, search, slim, noImages, imageLimit, ids, skip, limit } = req.query;
    const filter = {};

    if (brand && brand !== "ALL") {
      filter.brand = new RegExp(brand, "i");
    }
    const andConditions = [];
    if (category && category !== "ALL") {
      const catReg = new RegExp(category, "i");
      andConditions.push({ $or: [{ category: catReg }, { categories: catReg }] });
    }
    if (flashOnly === "true") {
      andConditions.push({ "flashSale.active": true });
    }
    if (homeOnly === "true") {
      andConditions.push({ featuredOnHome: { $ne: false } });
    }
    if (ids && typeof ids === "string") {
      const idList = ids
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      if (idList.length > 0) {
        andConditions.push({ id: { $in: idList } });
      }
    }
    if (search) {
      andConditions.push({
        $or: [
          { name: new RegExp(search, "i") },
          { brand: new RegExp(search, "i") },
          { location: new RegExp(search, "i") }
        ]
      });
    }
    if (andConditions.length === 1) {
      Object.assign(filter, andConditions[0]);
    } else if (andConditions.length > 1) {
      filter.$and = andConditions;
    }

    // IMPORTANT: Do NOT .sort() in MongoDB without index because large base64 image arrays exceed MongoDB's 32MB sort RAM limit (500 error).
    // Fast metadata mode (noImages=true or imageLimit=0) omits heavy base64 images (~300KB for ~200 cars);
    // slim=true projects only the 1st cover image ($slice: 1).
    const parsedLimit = Number(imageLimit);
    const projection =
      noImages === "true" || imageLimit === "0"
        ? { images: 0 }
        : parsedLimit > 0
        ? { images: { $slice: parsedLimit } }
        : slim === "true"
        ? { images: { $slice: 1 } }
        : {};
    const rawCars = await Car.find(filter, projection).lean();
    const now = Date.now();
    const hydratedCars = rawCars.map((car) => {
      if (car.flashSale?.active && car.flashSale?.endsAt) {
        const endMs = new Date(car.flashSale.endsAt).getTime();
        if (Number.isFinite(endMs) && endMs <= now) {
          return { ...car, flashSale: { ...car.flashSale, active: false } };
        }
      }
      return car;
    });
    const finalList =
      flashOnly === "true"
        ? hydratedCars.filter((car) => Boolean(car.flashSale?.active))
        : hydratedCars;
    const sortedCars = sortCarsByOrder(finalList);
    const parsedSkip = Math.max(0, Number(skip) || 0);
    const parsedPageLimit = Number(limit);
    const cars =
      parsedPageLimit > 0 ? sortedCars.slice(parsedSkip, parsedSkip + parsedPageLimit) : sortedCars;
    return res.json({ success: true, count: cars.length, total: sortedCars.length, data: cars });
  } catch (error) {
    console.error("[Get Cars Error]:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/cars/:id
export const getCarById = async (req, res) => {
  try {
    const rawId = req.params.id || "";
    const escapedId = rawId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const car =
      (await Car.findOne({ id: rawId }).lean()) ||
      (await Car.findOne({ id: new RegExp(`^${escapedId}$`, "i") }).lean());
    if (!car) {
      return res.status(404).json({ success: false, message: "Car not found" });
    }
    return res.json({ success: true, data: car });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/cars (Create new car)
export const createCar = async (req, res) => {
  try {
    const carData = req.body;
    const newId = carData.id || `car-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const parsedOrder = Number(carData.order);

    const car = new Car({
      ...carData,
      id: newId,
      featuredOnHome: carData.featuredOnHome ?? true,
      order: Number.isFinite(parsedOrder) && parsedOrder > 0 ? Math.floor(parsedOrder) : 9999
    });

    await car.save();
    return res.status(201).json({ success: true, message: "Car created in MongoDB", data: car });
  } catch (error) {
    console.error("[Create Car Error]:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

// PUT /api/cars/:id (Update car)
export const updateCar = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.order !== undefined) {
      const parsedOrder = Number(updates.order);
      updates.order = Number.isFinite(parsedOrder) && parsedOrder > 0 ? Math.floor(parsedOrder) : 9999;
    }

    const car = await Car.findOneAndUpdate(
      { id: req.params.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!car) {
      return res.status(404).json({ success: false, message: "Car not found" });
    }

    return res.json({ success: true, message: "Car updated in MongoDB", data: car });
  } catch (error) {
    console.error("[Update Car Error]:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

// PATCH /api/cars/:id/featured (Toggle featured on Home Page)
export const toggleFeaturedHome = async (req, res) => {
  try {
    const { featuredOnHome } = req.body;
    const car = await Car.findOneAndUpdate(
      { id: req.params.id },
      { $set: { featuredOnHome } },
      { new: true }
    );

    if (!car) {
      return res.status(404).json({ success: false, message: "Car not found" });
    }

    return res.json({ success: true, message: "Home showcase updated", data: car });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// PATCH /api/cars/:id/flash-sale (Toggle or configure Flash Sale & Offers)
export const toggleFlashSale = async (req, res) => {
  try {
    const { active, discountPercent, dealPrice, badgeText, endsAt } = req.body;
    const car = await Car.findOne({ id: req.params.id });

    if (!car) {
      return res.status(404).json({ success: false, message: "Car not found" });
    }

    const discount = discountPercent ?? car.flashSale?.discountPercent ?? 25;
    const price = dealPrice ?? Math.round(car.dailyRate * (1 - discount / 100));

    car.flashSale = {
      active: Boolean(active),
      discountPercent: discount,
      dealPrice: price,
      badgeText: badgeText || `${discount}% FLASH SALE`,
      ...(endsAt ? { endsAt: new Date(endsAt) } : {})
    };

    await car.save();
    return res.json({ success: true, message: "Flash Sale offer updated in MongoDB", data: car });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE /api/cars/:id
export const deleteCar = async (req, res) => {
  try {
    const car = await Car.findOneAndDelete({ id: req.params.id });
    if (!car) {
      return res.status(404).json({ success: false, message: "Car not found" });
    }
    return res.json({ success: true, message: "Car deleted from MongoDB" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
