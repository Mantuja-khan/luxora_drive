import {
  type CarDocument,
  type CategoryDocument,
  type BrandDocument,
  INITIAL_FLEET,
  INITIAL_CATEGORIES,
  INITIAL_BRANDS
} from "../types/car";

export * from "../types/car";

const MONGODB_URI =
  (typeof process !== "undefined" && process.env && process.env["MONGODB_URI"]) ||
  "mongodb+srv://mantujak_db_user:FA63NeJOeabcPEPE@luxoradrives.1rkfccj.mongodb.net/luxoradrive?retryWrites=true&w=majority&appName=luxoradrives";
const DB_NAME =
  (typeof process !== "undefined" && process.env && process.env["MONGODB_DB"]) ||
  "luxoradrive";

let cachedDb: any = null;
let isConnected = false;

// Helper to sanitize MongoDB BSON documents into pure, Seroval-serializable plain objects
function toPlainCar(doc: any): CarDocument {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return JSON.parse(
    JSON.stringify({
      ...rest,
      id: rest.id || (_id ? String(_id) : `car-${Date.now()}`),
    })
  );
}

function toPlainCars(docs: any[]): CarDocument[] {
  if (!Array.isArray(docs)) return [];
  return docs.map(toPlainCar);
}

// Dynamic loader that prevents bundler (rolldown/vite) from failing on Node-only binary packages during edge build
async function getMongoModule() {
  try {
    const dynamicImport = new Function("moduleName", "return import(moduleName)");
    const mod = await dynamicImport("mongodb");
    return mod;
  } catch (err) {
    return null;
  }
}

export async function getCarsDb() {
  if (cachedDb) return cachedDb;

  try {
    const mongo = await getMongoModule();
    if (!mongo || !mongo.MongoClient) {
      return null;
    }

    const client = new mongo.MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    await client.connect();
    isConnected = true;
    console.log(`[MongoDB] Connected successfully to: ${DB_NAME}`);
    cachedDb = client.db(DB_NAME);
    return cachedDb;
  } catch (err) {
    console.warn(`[MongoDB] Operating in resilient memory mode (server not reachable):`, err);
    return null;
  }
}

// In-memory fleet cache (cloned to avoid mutations)
let memoryFleet: CarDocument[] = INITIAL_FLEET.map((c) => ({ ...c }));

const sortCarsByOrder = (cars: CarDocument[]): CarDocument[] =>
  [...cars].sort((a, b) => {
    const oa = typeof a.order === "number" && a.order > 0 ? a.order : 999999;
    const ob = typeof b.order === "number" && b.order > 0 ? b.order : 999999;
    if (oa !== ob) return oa - ob;
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

export async function getAllCars(): Promise<CarDocument[]> {
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("cars");
      const mongoCars = await collection.find({}).sort({ createdAt: -1 }).toArray();
      if (mongoCars) {
        const clean = sortCarsByOrder(toPlainCars(mongoCars));
        memoryFleet = clean;
        return clean;
      }
    }
  } catch (err) {
    console.error("[MongoDB getAllCars error, using fallback]:", err);
  }
  return sortCarsByOrder(toPlainCars(memoryFleet));
}

export async function createCar(
  carData: Omit<CarDocument, "id" | "createdAt" | "updatedAt">
): Promise<CarDocument> {
  const newCar: CarDocument = {
    ...carData,
    featuredOnHome: carData.featuredOnHome ?? true,
    order: typeof carData.order === "number" && carData.order > 0 ? carData.order : 9999,
    id: `car-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("cars");
      // Clone to ensure newCar object stays clean without _id: ObjectId
      await collection.insertOne({ ...newCar });
    }
  } catch (err) {
    console.error("[MongoDB createCar error, saving to memory]:", err);
  }

  const clean = toPlainCar(newCar);
  memoryFleet = [clean, ...memoryFleet];
  return clean;
}

export async function updateCar(
  id: string,
  updates: Partial<CarDocument>
): Promise<CarDocument | null> {
  const updatedAt = new Date().toISOString();
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("cars");
      await collection.updateOne({ id }, { $set: { ...updates, updatedAt } });
      const updatedDoc = await collection.findOne({ id });
      if (updatedDoc) {
        const clean = toPlainCar(updatedDoc);
        const idx = memoryFleet.findIndex((c) => c.id === id);
        if (idx !== -1) {
          memoryFleet[idx] = clean;
        }
        return clean;
      }
    }
  } catch (err) {
    console.error("[MongoDB updateCar error, updating memory]:", err);
  }

  const idx = memoryFleet.findIndex((c) => c.id === id);
  if (idx !== -1) {
    memoryFleet[idx] = toPlainCar({ ...memoryFleet[idx], ...updates, updatedAt });
    return memoryFleet[idx];
  }
  return null;
}

export async function deleteCar(id: string): Promise<boolean> {
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("cars");
      await collection.deleteOne({ id });
    }
  } catch (err) {
    console.error("[MongoDB deleteCar error, deleting from memory]:", err);
  }

  const initialLen = memoryFleet.length;
  memoryFleet = memoryFleet.filter((c) => c.id !== id);
  return memoryFleet.length < initialLen;
}

// ==========================================
// CATEGORIES DATABASE & IN-MEMORY OPERATIONS
// ==========================================

let memoryCategories: CategoryDocument[] = INITIAL_CATEGORIES.map((c) => ({ ...c }));

function toPlainCategory(doc: any): CategoryDocument {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return JSON.parse(
    JSON.stringify({
      ...rest,
      id: rest.id || (_id ? String(_id) : `cat-${Date.now()}`),
    })
  );
}

function toPlainCategories(docs: any[]): CategoryDocument[] {
  if (!Array.isArray(docs)) return [];
  return docs.map(toPlainCategory);
}

export async function getAllCategories(): Promise<CategoryDocument[]> {
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("categories");
      const mongoCats = await collection.find({}).sort({ order: 1, createdAt: -1 }).toArray();
      if (mongoCats && mongoCats.length > 0) {
        const clean = toPlainCategories(mongoCats);
        memoryCategories = clean;
        return clean;
      }
    }
  } catch (err) {
    console.error("[MongoDB getAllCategories error, using fallback]:", err);
  }
  return toPlainCategories(memoryCategories);
}

export async function createCategory(
  categoryData: Omit<CategoryDocument, "id" | "createdAt" | "updatedAt">
): Promise<CategoryDocument> {
  const slug =
    categoryData.slug ||
    categoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const id = `cat-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const now = new Date().toISOString();

  const newCat: CategoryDocument = {
    ...categoryData,
    id,
    slug,
    featuredOnHome: categoryData.featuredOnHome ?? true,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("categories");
      await collection.insertOne({ ...newCat });
    }
  } catch (err) {
    console.error("[MongoDB createCategory error, saving to memory]:", err);
  }

  const clean = toPlainCategory(newCat);
  memoryCategories = [clean, ...memoryCategories];
  return clean;
}

export async function updateCategory(
  id: string,
  updates: Partial<CategoryDocument>
): Promise<CategoryDocument | null> {
  const updatedAt = new Date().toISOString();
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("categories");
      await collection.updateOne(
        { $or: [{ id }, { slug: id }] },
        { $set: { ...updates, updatedAt } }
      );
      const updatedDoc = await collection.findOne({ $or: [{ id }, { slug: id }] });
      if (updatedDoc) {
        const clean = toPlainCategory(updatedDoc);
        const idx = memoryCategories.findIndex((c) => c.id === id || c.slug === id);
        if (idx !== -1) {
          memoryCategories[idx] = clean;
        }
        return clean;
      }
    }
  } catch (err) {
    console.error("[MongoDB updateCategory error, updating memory]:", err);
  }

  const idx = memoryCategories.findIndex((c) => c.id === id || c.slug === id);
  if (idx !== -1) {
    memoryCategories[idx] = toPlainCategory({ ...memoryCategories[idx], ...updates, updatedAt });
    return memoryCategories[idx];
  }
  return null;
}

export async function deleteCategory(id: string): Promise<boolean> {
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("categories");
      await collection.deleteOne({ $or: [{ id }, { slug: id }] });
    }
  } catch (err) {
    console.error("[MongoDB deleteCategory error, deleting from memory]:", err);
  }

  const initialLen = memoryCategories.length;
  memoryCategories = memoryCategories.filter((c) => c.id !== id && c.slug !== id);
  return memoryCategories.length < initialLen;
}

// ==========================================
// BRANDS DATABASE & IN-MEMORY OPERATIONS
// ==========================================

let memoryBrands: BrandDocument[] = INITIAL_BRANDS.map((b) => ({ ...b }));

function toPlainBrand(doc: any): BrandDocument {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return JSON.parse(
    JSON.stringify({
      ...rest,
      id: rest.id || (_id ? String(_id) : `brand-${Date.now()}`),
    })
  );
}

function toPlainBrands(docs: any[]): BrandDocument[] {
  if (!Array.isArray(docs)) return [];
  return docs.map(toPlainBrand);
}

export async function getAllBrands(): Promise<BrandDocument[]> {
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("brands");
      const count = await collection.countDocuments();
      if (count === 0) {
        const seedData = INITIAL_BRANDS.map((b) => ({ ...b }));
        await collection.insertMany(seedData);
      }
      const mongoBrands = await collection.find({}).sort({ order: 1, name: 1 }).toArray();
      if (mongoBrands && mongoBrands.length > 0) {
        const clean = toPlainBrands(mongoBrands);
        memoryBrands = clean;
        return clean;
      }
    }
  } catch (err) {
    console.error("[MongoDB getAllBrands error, using fallback]:", err);
  }
  return toPlainBrands(memoryBrands);
}

export async function createBrand(
  brandData: Omit<BrandDocument, "id" | "createdAt" | "updatedAt">
): Promise<BrandDocument> {
  const slug =
    brandData.slug ||
    brandData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const id = slug || `brand-${Date.now()}`;
  const now = new Date().toISOString();

  const newBrand: BrandDocument = {
    ...brandData,
    id,
    slug,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("brands");
      await collection.insertOne({ ...newBrand });
    }
  } catch (err) {
    console.error("[MongoDB createBrand error, saving to memory]:", err);
  }

  const clean = toPlainBrand(newBrand);
  memoryBrands = [clean, ...memoryBrands];
  return clean;
}

export async function updateBrand(
  id: string,
  updates: Partial<BrandDocument>
): Promise<BrandDocument | null> {
  const updatedAt = new Date().toISOString();
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("brands");
      await collection.updateOne(
        { $or: [{ id }, { slug: id }] },
        { $set: { ...updates, updatedAt } }
      );
      const updatedDoc = await collection.findOne({ $or: [{ id }, { slug: id }] });
      if (updatedDoc) {
        const clean = toPlainBrand(updatedDoc);
        const idx = memoryBrands.findIndex((b) => b.id === id || b.slug === id);
        if (idx !== -1) {
          memoryBrands[idx] = clean;
        }
        return clean;
      }
    }
  } catch (err) {
    console.error("[MongoDB updateBrand error, updating memory]:", err);
  }

  const idx = memoryBrands.findIndex((b) => b.id === id || b.slug === id);
  if (idx !== -1) {
    memoryBrands[idx] = toPlainBrand({ ...memoryBrands[idx], ...updates, updatedAt });
    return memoryBrands[idx];
  }
  return null;
}

export async function deleteBrand(id: string): Promise<boolean> {
  try {
    const db = await getCarsDb();
    if (db) {
      const collection = db.collection("brands");
      await collection.deleteOne({ $or: [{ id }, { slug: id }] });
    }
  } catch (err) {
    console.error("[MongoDB deleteBrand error, deleting from memory]:", err);
  }

  const initialLen = memoryBrands.length;
  memoryBrands = memoryBrands.filter((b) => b.id !== id && b.slug !== id);
  return memoryBrands.length < initialLen;
}
