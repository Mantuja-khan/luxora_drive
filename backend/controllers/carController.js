import { Car } from "../models/Car.js";
import {
  getRequestOrigin,
  getCarsMetaCache,
  setCarsMetaCache,
  getCarsMetaInFlight,
  setCarsMetaInFlight,
  getCachedCarImage,
  setCachedCarImage,
  sendParsedMedia,
  invalidateCarsCache,
} from "../utils/mediaCache.js";

const sortCarsByOrder = (cars) =>
  [...cars].sort((a, b) => {
    const oa = typeof a.order === "number" && a.order > 0 ? a.order : 999999;
    const ob = typeof b.order === "number" && b.order > 0 ? b.order : 999999;
    if (oa !== ob) return oa - ob;
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

const buildCarImageUrls = (car, origin, slimLimit = 0, noImages = false) => {
  if (noImages) return [];
  const total = Number(car.imageCount ?? (Array.isArray(car.images) ? car.images.length : 0)) || 0;
  if (total === 0) return [];
  const count = slimLimit > 0 ? Math.min(total, slimLimit) : total;
  const ver = car.updatedAt ? new Date(car.updatedAt).getTime() : 1;
  return Array.from({ length: count }, (_, idx) => `${origin}/api/cars/${encodeURIComponent(car.id)}/image/${idx}?v=${ver}`);
};

const hydrateExpiredFlash = (car, now) => {
  if (car.flashSale?.active && car.flashSale?.endsAt) {
    const endMs = new Date(car.flashSale.endsAt).getTime();
    if (Number.isFinite(endMs) && endMs <= now) {
      return { ...car, flashSale: { ...car.flashSale, active: false } };
    }
  }
  return car;
};

let coverWarmingPromise = null;

export const loadAllCarsMeta = async () => {
  const cached = getCarsMetaCache();
  if (cached) return cached;

  const existingInFlight = getCarsMetaInFlight();
  if (existingInFlight) return existingInFlight;

  const reqPromise = (async () => {
    const rawCars = await Car.aggregate([
      { $match: {} },
      { $addFields: { imageCount: { $size: { $ifNull: ["$images", []] } } } },
      { $project: { images: 0 } },
    ]);
    const sorted = sortCarsByOrder(rawCars);
    setCarsMetaCache(sorted);
    return sorted;
  })().finally(() => {
    setCarsMetaInFlight(null);
  });

  setCarsMetaInFlight(reqPromise);
  return reqPromise;
};

export const warmCarCoverImages = async () => {
  if (coverWarmingPromise) return coverWarmingPromise;
  coverWarmingPromise = (async () => {
    try {
      const meta = await loadAllCarsMeta();
      const ids = meta.filter((c) => Number(c.imageCount) > 0 && !getCachedCarImage(c.id, 0)).map((c) => c.id);
      const BATCH = 20;
      const chunks = [];
      for (let i = 0; i < ids.length; i += BATCH) {
        chunks.push(ids.slice(i, i + BATCH));
      }
      let cursor = 0;
      const worker = async () => {
        while (cursor < chunks.length) {
          const sliceIds = chunks[cursor++];
          if (!sliceIds || sliceIds.length === 0) continue;
          const docs = await Car.find(
            { id: { $in: sliceIds } },
            { id: 1, images: { $slice: 1 } }
          ).lean();
          for (const doc of docs) {
            if (doc?.id && Array.isArray(doc.images) && doc.images[0]) {
              setCachedCarImage(doc.id, 0, doc.images[0]);
            }
          }
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      if (ids.length > 0) {
        console.log(`[Cache] Warmed ${ids.length} car cover images in memory.`);
      }
    } catch (err) {
      console.warn("[Cache] Car cover warmup warning:", err?.message || err);
    } finally {
      coverWarmingPromise = null;
    }
  })();
  return coverWarmingPromise;
};

// GET /api/cars (Query filters: brand, category, flashOnly, homeOnly, slim, noImages, imageLimit, ids, skip, limit, raw)
export const getCars = async (req, res) => {
  try {
    const { brand, category, flashOnly, homeOnly, leaseOnly, search, slim, noImages, imageLimit, ids, skip, limit, raw } = req.query;

    if (raw === "true") {
      const filter = {};
      if (brand && brand !== "ALL") filter.brand = new RegExp(brand, "i");
      const rawDocs = await Car.find(filter).lean();
      return res.json({ success: true, count: rawDocs.length, data: sortCarsByOrder(rawDocs) });
    }

    const allMeta = await loadAllCarsMeta();
    const now = Date.now();

    let filtered = allMeta.map((car) => hydrateExpiredFlash(car, now));

    if (brand && brand !== "ALL") {
      const brandReg = new RegExp(brand, "i");
      filtered = filtered.filter((c) => brandReg.test(String(c.brand || "")));
    }
    if (category && category !== "ALL") {
      const catReg = new RegExp(category, "i");
      filtered = filtered.filter(
        (c) =>
          catReg.test(String(c.category || "")) ||
          (Array.isArray(c.categories) && c.categories.some((x) => catReg.test(String(x || ""))))
      );
    }
    if (flashOnly === "true") {
      filtered = filtered.filter((c) => Boolean(c.flashSale?.active));
    }
    if (leaseOnly === "true") {
      filtered = filtered.filter((c) => Boolean(c.leaseToOwn?.active));
    }
    if (homeOnly === "true") {
      filtered = filtered.filter((c) => c.featuredOnHome !== false);
    }
    if (ids && typeof ids === "string") {
      const idSet = new Set(ids.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean));
      if (idSet.size > 0) {
        filtered = filtered.filter((c) => idSet.has(String(c.id || "").toLowerCase()));
      }
    }
    if (search) {
      const searchReg = new RegExp(search, "i");
      filtered = filtered.filter(
        (c) =>
          searchReg.test(String(c.name || "")) ||
          searchReg.test(String(c.brand || "")) ||
          searchReg.test(String(c.location || ""))
      );
    }

    const origin = getRequestOrigin(req);
    const parsedLimit = Number(imageLimit);
    const omitImages = noImages === "true" || imageLimit === "0";
    // Return all proxy image URLs when imageLimit is not specified so cards need zero extra hydration calls
    const sliceLimit = parsedLimit > 0 ? parsedLimit : 0;
    const isSlimCard = slim === "true" && req.query.includeDetails !== "true";

    const withImageUrls = filtered.map((car) => {
      const images = buildCarImageUrls(car, origin, sliceLimit, omitImages);
      if (isSlimCard) {
        return {
          id: car.id,
          name: car.name,
          brand: car.brand,
          category: car.category,
          categories: car.categories,
          location: car.location,
          dailyRate: car.dailyRate,
          originalDailyRate: car.originalDailyRate,
          weeklyRate: car.weeklyRate,
          originalWeeklyRate: car.originalWeeklyRate,
          monthlyRate: car.monthlyRate,
          originalMonthlyRate: car.originalMonthlyRate,
          flashSale: car.flashSale,
          leaseToOwn: car.leaseToOwn,
          featuredOnHome: car.featuredOnHome,
          order: car.order,
          createdAt: car.createdAt,
          updatedAt: car.updatedAt,
          imageCount: car.imageCount,
          images,
        };
      }
      return {
        ...car,
        images,
      };
    });

    const parsedSkip = Math.max(0, Number(skip) || 0);
    const parsedPageLimit = Number(limit);
    const paged =
      parsedPageLimit > 0 ? withImageUrls.slice(parsedSkip, parsedSkip + parsedPageLimit) : withImageUrls;

    return res.json({ success: true, count: paged.length, total: withImageUrls.length, data: paged });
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

    if (req.query.raw === "true") {
      const car =
        (await Car.findOne({ id: rawId }).lean()) ||
        (await Car.findOne({ id: new RegExp(`^${escapedId}$`, "i") }).lean());
      if (!car) {
        return res.status(404).json({ success: false, message: "Car not found" });
      }
      return res.json({ success: true, data: car });
    }

    // Serve lightweight fast response with proxy image URLs from cache when available
    const allMeta = await loadAllCarsMeta();
    const metaMatch = allMeta.find((c) => String(c.id || "").toLowerCase() === rawId.toLowerCase());
    if (metaMatch) {
      const origin = getRequestOrigin(req);
      const hydrated = hydrateExpiredFlash(metaMatch, Date.now());
      return res.json({
        success: true,
        data: {
          ...hydrated,
          images: buildCarImageUrls(hydrated, origin, 0, false),
        },
      });
    }

    const car =
      (await Car.findOne({ id: rawId }).lean()) ||
      (await Car.findOne({ id: new RegExp(`^${escapedId}$`, "i") }).lean());
    if (!car) {
      return res.status(404).json({ success: false, message: "Car not found" });
    }
    const origin = getRequestOrigin(req);
    return res.json({
      success: true,
      data: {
        ...hydrateExpiredFlash(car, Date.now()),
        images: buildCarImageUrls(car, origin, 0, false),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/cars/:id/image/:idx (Fast binary image serving with RAM cache + browser HTTP cache)
export const getCarImage = async (req, res) => {
  try {
    const rawId = req.params.id || "";
    const idx = Math.max(0, Number(req.params.idx) || 0);

    const cached = getCachedCarImage(rawId, idx);
    if (cached) {
      return sendParsedMedia(res, cached);
    }

    const escapedId = rawId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const doc =
      (await Car.findOne({ id: rawId }, { id: 1, images: { $slice: [idx, 1] } }).lean()) ||
      (await Car.findOne({ id: new RegExp(`^${escapedId}$`, "i") }, { id: 1, images: { $slice: [idx, 1] } }).lean());

    if (!doc || !Array.isArray(doc.images) || !doc.images[0]) {
      return res.status(404).end();
    }

    const parsed = setCachedCarImage(doc.id || rawId, idx, doc.images[0]);
    return sendParsedMedia(res, parsed);
  } catch (error) {
    console.error("[Get Car Image Error]:", error);
    return res.status(500).end();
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
    invalidateCarsCache(newId);
    const origin = getRequestOrigin(req);
    const plain = car.toObject();
    return res.status(201).json({
      success: true,
      message: "Car created in MongoDB",
      data: { ...plain, images: buildCarImageUrls(plain, origin, 0, false) }
    });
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

    // Preserve original stored images in MongoDB if the editor submitted back our proxy URLs
    if (Array.isArray(updates.images)) {
      const hasProxyUrls = updates.images.some(
        (u) => typeof u === "string" && /\/api\/cars\/[^/]+\/image\/\d+/.test(u)
      );
      if (hasProxyUrls) {
        const existing = await Car.findOne({ id: req.params.id }, { images: 1 }).lean();
        if (existing && Array.isArray(existing.images)) {
          updates.images = updates.images
            .map((u) => {
              if (typeof u === "string") {
                const match = u.match(/\/api\/cars\/[^/]+\/image\/(\d+)/);
                if (match) {
                  return existing.images[Number(match[1])] || "";
                }
              }
              return u;
            })
            .filter(Boolean);
        }
      }
    }

    const car = await Car.findOneAndUpdate(
      { id: req.params.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!car) {
      return res.status(404).json({ success: false, message: "Car not found" });
    }

    invalidateCarsCache(car.id);
    const origin = getRequestOrigin(req);
    const plain = car.toObject();
    return res.json({
      success: true,
      message: "Car updated in MongoDB",
      data: { ...plain, images: buildCarImageUrls(plain, origin, 0, false) }
    });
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

    invalidateCarsCache(car.id);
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
    invalidateCarsCache(car.id);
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
    invalidateCarsCache(req.params.id);
    return res.json({ success: true, message: "Car deleted from MongoDB" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
