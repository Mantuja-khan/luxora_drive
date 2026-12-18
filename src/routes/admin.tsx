import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Car,
  Plus,
  Trash2,
  Edit3,
  Search,
  Filter,
  Zap,
  Tag,
  DollarSign,
  ShieldCheck,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Database,
  Image as ImageIcon,
  KeyRound,
  Lock,
  Layers,
  MapPin,
  Clock,
  Gauge,
  Fuel,
  Info,
  ChevronRight,
  RefreshCw,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Check,
  Upload,
  Globe,
  Compass,
  Key
} from "lucide-react";
import {
  getCarsServerFn,
  onCarsUpdated,
  getCarByIdServerFn,
  createCarServerFn,
  updateCarServerFn,
  deleteCarServerFn,
  toggleFeaturedHomeServerFn,
  toggleFlashSaleServerFn,
  loginAdminServerFn,
  verifyAdminSessionServerFn,
  getCategoriesServerFn,
  createCategoryServerFn,
  updateCategoryServerFn,
  deleteCategoryServerFn,
  getBrandsServerFn,
  createBrandServerFn,
  updateBrandServerFn,
  deleteBrandServerFn,
  sortCarsByOrder,
  getSavedSiteSettingsSync,
  getSiteSettingsServerFn,
  updateSiteSettingsServerFn,
  type PromoBannerConfig
} from "../lib/cars-api";
import {
  type CarDocument,
  type CategoryDocument,
  type BrandDocument
} from "../types/car";
import { Button } from "@/components/ui/button";
import { isFlashDealActiveNow, getFlashRemainingSeconds } from "@/lib/flash-sale";
import { computeWeeklyDiscount, computeMonthlyDiscount } from "@/lib/price-filter";
import { carMatchesCategory, carMatchesBrand, getCarCategories, categoryNameToSlug } from "@/data/cars";

export const Route = createFileRoute("/admin")({
  component: AdminDashboardPage,
});

// Supported Dubai Locations (Al Barsha only)
const LOCATION_OPTIONS = [
  "Al Barsha"
];

interface CarFormState {
  id?: string;
  name: string;
  brand: string;
  category: string;
  categories: string[];
  location: string;
  dailyRate: number | "";
  originalDailyRate: number | "";
  weeklyRate: number | "";
  originalWeeklyRate: number | "";
  monthlyRate: number | "";
  originalMonthlyRate: number | "";
  images: string[];
  newImageUrl: string;
  description: string;
  specs: {
    engine: string;
    power: string;
    speed: string;
    accel: string;
    gear: string;
    weight: string;
  };
  customSpecs: { label: string; value: string }[];
  features: string[];
  newFeatureInput: string;
  featureGroups: { heading: string; points: string[]; newPointInput?: string }[];
  flashSale: {
    active: boolean;
    discountPercent: number | "";
    dealPrice: number | "";
    badgeText: string;
    durationHours: number;
    endsAt?: string;
  };
  featuredOnHome: boolean;
  order: string;
}

const parsePriceInput = (raw: string): number | "" => {
  if (raw.trim() === "") return "";
  const num = Number(raw);
  return Number.isFinite(num) ? Math.max(0, num) : "";
};

const DEFAULT_CAR_SPEC_ROWS: { label: string; value: string }[] = [
  { label: "Make", value: "" },
  { label: "Car Type", value: "" },
  { label: "Door", value: "" },
  { label: "Passengers", value: "" },
  { label: "Gear", value: "" },
  { label: "Luggages", value: "" }
];

const emptyCarFormState: CarFormState = {
  name: "",
  brand: "",
  category: "",
  categories: [],
  location: "Al Barsha",
  dailyRate: "",
  originalDailyRate: "",
  weeklyRate: "",
  originalWeeklyRate: "",
  monthlyRate: "",
  originalMonthlyRate: "",
  images: [],
  newImageUrl: "",
  description: "",
  specs: {
    engine: "",
    power: "",
    speed: "",
    accel: "",
    gear: "",
    weight: ""
  },
  customSpecs: DEFAULT_CAR_SPEC_ROWS.map((s) => ({ ...s })),
  features: [],
  newFeatureInput: "",
  featureGroups: [],
  flashSale: {
    active: false,
    discountPercent: "",
    dealPrice: "",
    badgeText: "FLASH SALE",
    durationHours: 24,
    endsAt: ""
  },
  featuredOnHome: true,
  order: ""
};

interface CategoryFormState {
  id?: string;
  name: string;
  slug: string;
  topCtaImage: string;
  carsCount: string;
  image: string;
  featuredOnHome: boolean;
  selectedCarIds: string[];
}

const emptyCategoryFormState: CategoryFormState = {
  name: "",
  slug: "",
  image: "",
  topCtaImage: "",
  carsCount: "0",
  featuredOnHome: true,
  selectedCarIds: []
};

interface BrandFormState {
  id?: string;
  name: string;
  slug: string;
  image: string; // brand logo / image
  carsCount: string;
}

const emptyBrandFormState: BrandFormState = {
  name: "",
  slug: "",
  image: "",
  carsCount: ""
};

function AdminDashboardPage() {
  // Navigation Tabs: 'cars' | 'categories' | 'brands' | 'promotions' | 'lease-to-own'
  const [activeTab, setActiveTab] = useState<"cars" | "categories" | "brands" | "promotions" | "lease-to-own">("cars");

  // Auth state & 3-Attempt 24-Hour Browser Lockout Guard
  const AUTH_GUARD_KEY = "luxora_admin_auth_guard";
  const MAX_AUTH_ATTEMPTS = 3;
  const AUTH_LOCKOUT_MS = 24 * 60 * 60 * 1000;
  const ADMIN_AUTH_EMAIL = "luxoradriveuae@gmail.com";
  const ADMIN_AUTH_PASS = "luxorauae@789";

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [loginError, setLoginError] = useState<string>("");
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [lockedUntilMs, setLockedUntilMs] = useState<number | null>(null);
  const [lockNowTick, setLockNowTick] = useState<number>(() => Date.now());

  // Cars State
  const [cars, setCars] = useState<CarDocument[]>([]);
  const [isLoadingCars, setIsLoadingCars] = useState<boolean>(false);
  const [filterBrand, setFilterBrand] = useState<string>("ALL");
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [filterHomeOnly, setFilterHomeOnly] = useState<boolean>(false);
  const [filterFlashOnly, setFilterFlashOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [orderDrafts, setOrderDrafts] = useState<Record<string, string>>({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);

  // Categories State
  const [categories, setCategories] = useState<CategoryDocument[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState<boolean>(false);

  // Brands State
  const [brands, setBrands] = useState<BrandDocument[]>([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState<boolean>(false);

  // Car Modal State
  const [isCarModalOpen, setIsCarModalOpen] = useState<boolean>(false);
  const [isEditingCar, setIsEditingCar] = useState<boolean>(false);
  const [carFormData, setCarFormData] = useState<CarFormState>(emptyCarFormState);
  const [newHeadingInput, setNewHeadingInput] = useState<string>("");
  const [isSavingCar, setIsSavingCar] = useState<boolean>(false);
  const [isLoadingEditImages, setIsLoadingEditImages] = useState<boolean>(false);
  const [carSaveMessage, setCarSaveMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Quick Flash Deal Timing Modal State
  const [flashModalCar, setFlashModalCar] = useState<CarDocument | null>(null);
  const [flashModalHours, setFlashModalHours] = useState<number>(24);
  const [flashModalDiscount, setFlashModalDiscount] = useState<number | "">(25);
  const [flashModalDealPrice, setFlashModalDealPrice] = useState<number | "">("");
  const [flashModalBadge, setFlashModalBadge] = useState<string>("25% FLASH SALE");
  const [isSavingFlashModal, setIsSavingFlashModal] = useState<boolean>(false);

  // Home Flash Deals Section Heading Settings
  const [flashHeadingInput, setFlashHeadingInput] = useState<string>(() => getSavedSiteSettingsSync().flashSaleHeading);
  const [flashSubheadingInput, setFlashSubheadingInput] = useState<string>(() => getSavedSiteSettingsSync().flashSaleSubheading);
  const [isSavingHeading, setIsSavingHeading] = useState<boolean>(false);
  const [headingSavedMsg, setHeadingSavedMsg] = useState<string>("");

  // Home Promotional Banners (2 Banners)
  const [promoBanner1, setPromoBanner1] = useState<PromoBannerConfig>(
    () => getSavedSiteSettingsSync().promoBanner1
  );
  const [promoBanner2, setPromoBanner2] = useState<PromoBannerConfig>(
    () => getSavedSiteSettingsSync().promoBanner2
  );
  const [isSavingPromos, setIsSavingPromos] = useState<boolean>(false);
  const [promoSavedMsg, setPromoSavedMsg] = useState<string>("");

  // Lease to Own Admin Tab State
  type LeaseDraft = {
    active: boolean;
    monthlyPrice: string;
    yearlyPrice: string;
    downPayment: string;
    durationMonths: string;
    totalOwnPrice: string;
  };
  const [leaseDrafts, setLeaseDrafts] = useState<Record<string, LeaseDraft>>({});
  const [leaseSearchQuery, setLeaseSearchQuery] = useState<string>("");
  const [leaseShowSelectedOnly, setLeaseShowSelectedOnly] = useState<boolean>(false);
  const [savingLeaseId, setSavingLeaseId] = useState<string | null>(null);
  const [savedLeaseId, setSavedLeaseId] = useState<string | null>(null);
  const [leaseError, setLeaseError] = useState<string>("");

  const getLeaseDraft = (car: CarDocument): LeaseDraft => {
    const existing = leaseDrafts[car.id];
    if (existing) return existing;
    const lto = car.leaseToOwn;
    return {
      active: Boolean(lto?.active),
      monthlyPrice: lto?.monthlyPrice ? String(lto.monthlyPrice) : "",
      yearlyPrice: lto?.yearlyPrice ? String(lto.yearlyPrice) : "",
      downPayment: lto?.downPayment ? String(lto.downPayment) : "",
      durationMonths: lto?.durationMonths ? String(lto.durationMonths) : "24",
      totalOwnPrice: lto?.totalOwnPrice ? String(lto.totalOwnPrice) : "",
    };
  };

  const updateLeaseDraft = (car: CarDocument, patch: Partial<LeaseDraft>) => {
    const current = getLeaseDraft(car);
    setLeaseDrafts((prev) => ({
      ...prev,
      [car.id]: { ...current, ...patch },
    }));
  };

  const handleSaveLeaseOffer = async (car: CarDocument, overrideActive?: boolean) => {
    const draft = getLeaseDraft(car);
    const active = overrideActive !== undefined ? overrideActive : draft.active;
    const monthlyNum = Number(draft.monthlyPrice) || 0;
    const yearlyNum = Number(draft.yearlyPrice) || (monthlyNum > 0 ? monthlyNum * 12 : 0);
    const downNum = Number(draft.downPayment) || 0;
    const durationNum = Math.max(2, Number(draft.durationMonths) || 24);
    const autoTotal = downNum + monthlyNum * Math.max(1, durationNum - 1);
    const totalNum = Number(draft.totalOwnPrice) > 0 ? Number(draft.totalOwnPrice) : autoTotal;

    setSavingLeaseId(car.id);
    setLeaseError("");
    try {
      const updated = await updateCarServerFn({
        data: {
          id: car.id,
          updates: {
            leaseToOwn: {
              active,
              monthlyPrice: monthlyNum,
              yearlyPrice: yearlyNum,
              downPayment: downNum,
              durationMonths: durationNum,
              totalOwnPrice: totalNum,
            },
          },
        },
      });
      setCars((prev) =>
        prev.map((c) => (c.id === car.id ? { ...c, leaseToOwn: updated.leaseToOwn } : c))
      );
      setLeaseDrafts((prev) => {
        const copy = { ...prev };
        delete copy[car.id];
        return copy;
      });
      setSavedLeaseId(car.id);
      setTimeout(() => {
        setSavedLeaseId((cur) => (cur === car.id ? null : cur));
      }, 2500);
    } catch (err: any) {
      setLeaseError(err?.message || `Failed to save Lease to Own settings for ${car.name}`);
    } finally {
      setSavingLeaseId(null);
    }
  };

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [isEditingCategory, setIsEditingCategory] = useState<boolean>(false);
  const [categoryFormData, setCategoryFormData] = useState<CategoryFormState>(emptyCategoryFormState);
  const [categoryCarSearch, setCategoryCarSearch] = useState<string>("");
  const [isSavingCategory, setIsSavingCategory] = useState<boolean>(false);
  const [categorySaveMessage, setCategorySaveMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Brand Modal State
  const [isBrandModalOpen, setIsBrandModalOpen] = useState<boolean>(false);
  const [isEditingBrand, setIsEditingBrand] = useState<boolean>(false);
  const [brandFormData, setBrandFormData] = useState<BrandFormState>(emptyBrandFormState);
  const [isSavingBrand, setIsSavingBrand] = useState<boolean>(false);
  const [brandSaveMessage, setBrandSaveMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Check & verify auth on mount + listen for session expiry
  useEffect(() => {
    const handleAuthExpired = () => {
      setIsAuthenticated(false);
      setIsCarModalOpen(false);
      setIsCategoryModalOpen(false);
      setIsBrandModalOpen(false);
      setLoginError("Your admin session expired or was invalid. Please sign in again.");
    };
    window.addEventListener("luxora:auth-expired", handleAuthExpired);

    const token = localStorage.getItem("luxora_admin_token");
    try {
      const guardRaw = localStorage.getItem(AUTH_GUARD_KEY);
      if (guardRaw) {
        const parsedGuard = JSON.parse(guardRaw);
        if (parsedGuard?.lockedUntil && Date.now() < Number(parsedGuard.lockedUntil)) {
          setLockedUntilMs(Number(parsedGuard.lockedUntil));
        } else if (parsedGuard?.lockedUntil && Date.now() >= Number(parsedGuard.lockedUntil)) {
          localStorage.removeItem(AUTH_GUARD_KEY);
          setLockedUntilMs(null);
        }
      }
    } catch {}
    if (token) {
      const isLegacyFake =
        token.startsWith("demo-token-") ||
        token.startsWith("luxora-jwt-token-") ||
        (window.location.hostname !== "localhost" && token.split(".").length !== 3);
      if (isLegacyFake) {
        localStorage.removeItem("luxora_admin_token");
        setIsAuthenticated(false);
      } else {
        setIsAuthenticated(true);
        verifyAdminSessionServerFn().then((res) => {
          if (!res.valid) {
            handleAuthExpired();
          } else {
            fetchAllData();
          }
        }).catch(() => {
          fetchAllData();
        });
      }
    }

    return () => {
      window.removeEventListener("luxora:auth-expired", handleAuthExpired);
    };
  }, []);

  const isAuthLocked = Boolean(lockedUntilMs && lockNowTick < lockedUntilMs);

  useEffect(() => {
    if (!lockedUntilMs) return;
    const interval = setInterval(() => {
      const now = Date.now();
      setLockNowTick(now);
      if (now >= lockedUntilMs) {
        setLockedUntilMs(null);
        setLoginError("");
        try {
          localStorage.removeItem(AUTH_GUARD_KEY);
        } catch {}
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [lockedUntilMs]);

  const formatLockoutRemaining = (untilMs: number): string => {
    const diff = Math.max(0, Math.ceil((untilMs - lockNowTick) / 1000));
    const hrs = Math.floor(diff / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    return `${String(hrs).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s`;
  };

  const recordFailedAuthAttempt = (overrideLockedUntil?: number | null) => {
    const now = Date.now();
    if (overrideLockedUntil && overrideLockedUntil > now) {
      try {
        localStorage.setItem(AUTH_GUARD_KEY, JSON.stringify({ attempts: MAX_AUTH_ATTEMPTS, lockedUntil: overrideLockedUntil }));
      } catch {}
      setLockedUntilMs(overrideLockedUntil);
      setLockNowTick(now);
      setLoginError("Too many failed attempts. Admin login is disabled in this browser for 24 hours.");
      return;
    }

    let prevAttempts = 0;
    try {
      const raw = localStorage.getItem(AUTH_GUARD_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!parsed?.lockedUntil || now >= Number(parsed.lockedUntil)) {
          prevAttempts = Number(parsed?.attempts) || 0;
        }
      }
    } catch {}

    const nextAttempts = prevAttempts + 1;
    if (nextAttempts >= MAX_AUTH_ATTEMPTS) {
      const until = now + AUTH_LOCKOUT_MS;
      try {
        localStorage.setItem(AUTH_GUARD_KEY, JSON.stringify({ attempts: nextAttempts, lockedUntil: until }));
      } catch {}
      setLockedUntilMs(until);
      setLockNowTick(now);
      setLoginError("Too many failed login attempts (3/3). Access is disabled in this browser for 24 hours.");
    } else {
      try {
        localStorage.setItem(AUTH_GUARD_KEY, JSON.stringify({ attempts: nextAttempts, lockedUntil: null }));
      } catch {}
      const remaining = MAX_AUTH_ATTEMPTS - nextAttempts;
      setLoginError(`Invalid email or password. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining before 24-hour lock.`);
    }
  };

  const fetchAllData = async () => {
    fetchCars();
    fetchCategories();
    fetchBrands();
    getSiteSettingsServerFn()
      .then((settings) => {
        if (settings) {
          setFlashHeadingInput(settings.flashSaleHeading);
          setFlashSubheadingInput(settings.flashSaleSubheading);
          if (settings.promoBanner1) setPromoBanner1(settings.promoBanner1);
          if (settings.promoBanner2) setPromoBanner2(settings.promoBanner2);
        }
      })
      .catch(() => {});
  };

  // Preserve 100% original uploaded image quality & dimensions without canvas downscaling/lossy re-encoding
  const readFileAsOriginalDataUrl = (file: File): Promise<string | null> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve((event.target?.result as string) || null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

  const handlePromoImageUpload = async (
    target: "promoBanner1" | "promoBanner2",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const rawData = await readFileAsOriginalDataUrl(file);
    if (!rawData) return;
    if (target === "promoBanner1") {
      setPromoBanner1((prev) => ({ ...prev, image: rawData }));
    } else {
      setPromoBanner2((prev) => ({ ...prev, image: rawData }));
    }
  };

  const handleSavePromoBanners = async () => {
    setIsSavingPromos(true);
    setPromoSavedMsg("");
    try {
      const saved = await updateSiteSettingsServerFn({
        data: {
          promoBanner1,
          promoBanner2,
        },
      });
      if (saved.promoBanner1) setPromoBanner1(saved.promoBanner1);
      if (saved.promoBanner2) setPromoBanner2(saved.promoBanner2);
      setPromoSavedMsg("Promotional banners updated on Home Page!");
      setTimeout(() => setPromoSavedMsg(""), 3000);
    } catch {
      setPromoSavedMsg("Saved locally!");
    } finally {
      setIsSavingPromos(false);
    }
  };

  const handleSaveFlashHeadingSettings = async () => {
    setIsSavingHeading(true);
    setHeadingSavedMsg("");
    try {
      const saved = await updateSiteSettingsServerFn({
        data: {
          flashSaleHeading: flashHeadingInput,
          flashSaleSubheading: flashSubheadingInput,
        },
      });
      setFlashHeadingInput(saved.flashSaleHeading);
      setFlashSubheadingInput(saved.flashSaleSubheading);
      setHeadingSavedMsg("Saved to Home Page!");
      setTimeout(() => setHeadingSavedMsg(""), 2500);
    } catch {
      setHeadingSavedMsg("Saved locally!");
    } finally {
      setIsSavingHeading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    try {
      const guardRaw = localStorage.getItem(AUTH_GUARD_KEY);
      if (guardRaw) {
        const parsed = JSON.parse(guardRaw);
        if (parsed?.lockedUntil && now < Number(parsed.lockedUntil)) {
          setLockedUntilMs(Number(parsed.lockedUntil));
          setLockNowTick(now);
          setLoginError("Too many failed attempts. Please wait 24 hours before logging in again.");
          return;
        }
        if (parsed?.lockedUntil && now >= Number(parsed.lockedUntil)) {
          localStorage.removeItem(AUTH_GUARD_KEY);
          setLockedUntilMs(null);
        }
      }
    } catch {}

    const normalizedEmail = authEmail.trim().toLowerCase();
    if (normalizedEmail !== ADMIN_AUTH_EMAIL || authPassword !== ADMIN_AUTH_PASS) {
      recordFailedAuthAttempt();
      return;
    }

    setIsLoggingIn(true);
    setLoginError("");

    try {
      const res: any = await loginAdminServerFn({
        data: { email: normalizedEmail, password: authPassword }
      });

      if (res.success && res.token) {
        try { localStorage.removeItem(AUTH_GUARD_KEY); } catch {}
        setLockedUntilMs(null);
        localStorage.setItem("luxora_admin_token", res.token);
        setIsAuthenticated(true);
        fetchAllData();
      } else if (res.locked || res.status === 429) {
        recordFailedAuthAttempt(res.lockedUntil || now + AUTH_LOCKOUT_MS);
      } else {
        recordFailedAuthAttempt();
      }
    } catch (err: any) {
      setLoginError(err?.message || "Unable to login. Please verify backend API connection.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("luxora_admin_token");
    setIsAuthenticated(false);
  };

  // ==========================================
  // CARS API & HANDLERS
  // ==========================================

  const fetchCars = async () => {
    setIsLoadingCars(true);
    try {
      const list = await getCarsServerFn({ data: { forceRefresh: true, slim: false } });
      if (list && list.length > 0) {
        const sorted = sortCarsByOrder(list);
        setCars(sorted);
      }
    } catch {
      // Keep existing MongoDB list on transient fetch error
    } finally {
      setIsLoadingCars(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onCarsUpdated((updatedList) => {
      if (!updatedList || updatedList.length === 0) return;
      const imgMap = new Map(updatedList.map((u) => [u.id.toLowerCase(), u.images]));
      setCars((prev) =>
        prev.map((c) => {
          const imgs = imgMap.get(c.id.toLowerCase());
          if (imgs && imgs.length > 0 && imgs.length > (c.images?.length || 0)) {
            return { ...c, images: imgs };
          }
          return c;
        })
      );
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const handleOpenAddCarModal = () => {
    const defaultBrand = brands.length > 0 ? brands[0].name : "Porsche";
    const defaultCategory = categories.length > 0 ? categories[0].name : "Rent Supercars";
    setCarFormData({
      ...emptyCarFormState,
      brand: defaultBrand,
      category: defaultCategory,
      categories: [defaultCategory],
      customSpecs: DEFAULT_CAR_SPEC_ROWS.map((s) => ({ ...s }))
    });
    setIsLoadingEditImages(false);
    setIsEditingCar(false);
    setIsCarModalOpen(true);
    setCarSaveMessage(null);
  };

  const handleOpenEditCarModal = (car: CarDocument) => {
    let groups: { heading: string; points: string[]; newPointInput?: string }[] = [];
    if (car.featureGroups && car.featureGroups.length > 0) {
      groups = car.featureGroups.map((g) => ({
        heading: g.heading,
        points: [...g.points],
        newPointInput: ""
      }));
    } else if (car.features && car.features.length > 0) {
      const tech = car.features.filter((f) => /apple|android|display|screen|sound|audio|navigation|bluetooth|wireless|touch|cockpit/i.test(f));
      const perf = car.features.filter((f) => /engine|turbo|exhaust|brake|aero|suspension|drive|carbon|speed|gear|v8|v10|v12|pdk|hp|torque/i.test(f));
      const comfort = car.features.filter((f) => !tech.includes(f) && !perf.includes(f));

      if (tech.length > 0) groups.push({ heading: "Technology", points: tech, newPointInput: "" });
      if (comfort.length > 0) groups.push({ heading: "Comfort", points: comfort, newPointInput: "" });
      if (perf.length > 0) groups.push({ heading: "Performance", points: perf, newPointInput: "" });
      if (groups.length === 0) {
        groups = [{ heading: "Technology", points: [...car.features], newPointInput: "" }];
      }
    } else {
      groups = [];
    }

    let initialCustomSpecs: { label: string; value: string }[] = [];
    if (car.customSpecs && car.customSpecs.length > 0) {
      initialCustomSpecs = car.customSpecs.map((cs) => ({ ...cs }));
    } else if (car.specs) {
      const map: Record<string, string> = {
        engine: "Engine",
        power: "Power / HP",
        accel: "0-100 km/h",
        speed: "Top Speed",
        gear: "Gearbox",
        weight: "Weight"
      };
      Object.entries(car.specs).forEach(([k, v]) => {
        if (v && typeof v === "string" && v.trim().length > 0) {
          initialCustomSpecs.push({ label: map[k] || k, value: v });
        }
      });
    }
    if (initialCustomSpecs.length === 0 && car.customSpecs === undefined) {
      initialCustomSpecs = DEFAULT_CAR_SPEC_ROWS.map((s) => ({ ...s }));
    }

    const existingEndsAt = car.flashSale?.endsAt ? String(car.flashSale.endsAt) : "";
    const remSec = existingEndsAt ? getFlashRemainingSeconds(existingEndsAt) : null;
    const computedHours = remSec !== null && remSec > 0 ? Math.max(1, Math.ceil(remSec / 3600)) : 24;

    const initialCategories = Array.from(
      new Set([
        ...(Array.isArray(car.categories) ? car.categories : []),
        ...(car.category ? car.category.split(",").map((s) => s.trim()) : [])
      ].filter(Boolean))
    );

    setCarFormData({
      id: car.id,
      name: car.name,
      brand: car.brand,
      category: initialCategories[0] || car.category || "Rent Supercars",
      categories: initialCategories.length > 0 ? initialCategories : [car.category || "Rent Supercars"],
      location: "Al Barsha",
      dailyRate: Number(car.dailyRate) > 0 ? car.dailyRate : "",
      originalDailyRate: Number(car.originalDailyRate) > 0 ? Number(car.originalDailyRate) : "",
      weeklyRate: Number(car.weeklyRate) > 0 ? car.weeklyRate : "",
      originalWeeklyRate: Number(car.originalWeeklyRate) > 0 ? Number(car.originalWeeklyRate) : "",
      monthlyRate: Number(car.monthlyRate) > 0 ? car.monthlyRate : "",
      originalMonthlyRate: Number(car.originalMonthlyRate) > 0 ? Number(car.originalMonthlyRate) : "",
      images: [...car.images],
      newImageUrl: "",
      description: car.description,
      specs: { ...car.specs },
      customSpecs: initialCustomSpecs,
      features: [...(car.features || [])],
      newFeatureInput: "",
      featureGroups: groups,
      flashSale: {
        active: Boolean(car.flashSale?.active),
        discountPercent: Number(car.flashSale?.discountPercent) || 25,
        dealPrice: Number(car.flashSale?.dealPrice) || Math.round(car.dailyRate * 0.75),
        badgeText: car.flashSale?.badgeText || "FLASH SALE",
        durationHours: computedHours,
        endsAt: existingEndsAt
      },
      featuredOnHome: car.featuredOnHome !== false,
      order: typeof car.order === "number" && car.order > 0 && car.order < 9999 ? String(car.order) : ""
    });
    setNewHeadingInput("");
    setIsEditingCar(true);
    setIsCarModalOpen(true);
    setCarSaveMessage(null);

    // Always hydrate full gallery images from single-car endpoint before allowing update
    setIsLoadingEditImages(true);
    getCarByIdServerFn({ data: { id: car.id, forceRefresh: true } })
      .then((fullCar) => {
        if (fullCar && Array.isArray(fullCar.images) && fullCar.images.length > 0) {
          setCarFormData((prev) => {
            if (prev.id !== car.id) return prev;
            const extraAdded = prev.images.slice(car.images.length);
            const merged = [...fullCar.images, ...extraAdded.filter((img) => !fullCar.images.includes(img))];
            return { ...prev, images: merged };
          });
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingEditImages(false));
  };

  const handleAddCustomSpec = (label = "", value = "") => {
    setCarFormData((prev) => ({
      ...prev,
      customSpecs: [...prev.customSpecs, { label, value }]
    }));
  };

  const handleUpdateCustomSpec = (index: number, field: "label" | "value", value: string) => {
    setCarFormData((prev) => {
      const copy = [...prev.customSpecs];
      copy[index] = { ...copy[index], [field]: value };
      return { ...prev, customSpecs: copy };
    });
  };

  const handleRemoveCustomSpec = (index: number) => {
    setCarFormData((prev) => ({
      ...prev,
      customSpecs: prev.customSpecs.filter((_, i) => i !== index)
    }));
  };

  const handleAddFeatureGroup = (heading = "New Feature Category") => {
    setCarFormData((prev) => ({
      ...prev,
      featureGroups: [...prev.featureGroups, { heading, points: [], newPointInput: "" }]
    }));
  };

  const handleRemoveFeatureGroup = (groupIndex: number) => {
    setCarFormData((prev) => ({
      ...prev,
      featureGroups: prev.featureGroups.filter((_, idx) => idx !== groupIndex)
    }));
  };

  const handleUpdateGroupHeading = (groupIndex: number, heading: string) => {
    setCarFormData((prev) => {
      const copy = [...prev.featureGroups];
      copy[groupIndex] = { ...copy[groupIndex], heading };
      return { ...prev, featureGroups: copy };
    });
  };

  const handleUpdateGroupInput = (groupIndex: number, text: string) => {
    setCarFormData((prev) => {
      const copy = [...prev.featureGroups];
      copy[groupIndex] = { ...copy[groupIndex], newPointInput: text };
      return { ...prev, featureGroups: copy };
    });
  };

  const parseBulkFeaturePoints = (rawText: string): string[] => {
    if (!rawText || !rawText.trim()) return [];
    const lines = rawText.split(/\r?\n/);
    const result: string[] = [];

    for (const rawLine of lines) {
      const segments = /[•|;✓✔➜]/.test(rawLine)
        ? rawLine.split(/[•|;✓✔➜]+/)
        : [rawLine];

      for (const seg of segments) {
        const cleaned = seg
          .trim()
          .replace(/^(?:[-*•●◦▪▫▸►➤➜✓✔☑☐]+|\d+[.)\]])\s*/, "")
          .trim();
        if (cleaned) {
          result.push(cleaned);
        }
      }
    }

    const seen = new Set<string>();
    return result.filter((item) => {
      const key = item.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const handleSplitGroupInputByComma = (groupIndex: number) => {
    setCarFormData((prev) => {
      const copy = [...prev.featureGroups];
      const target = copy[groupIndex];
      const current = target.newPointInput || "";
      if (!current.includes(",")) return prev;
      const converted = current
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .join("\n");
      copy[groupIndex] = { ...target, newPointInput: converted };
      return { ...prev, featureGroups: copy };
    });
  };

  const handleAddPointToGroup = (groupIndex: number) => {
    setCarFormData((prev) => {
      const copy = [...prev.featureGroups];
      const target = copy[groupIndex];
      const parsedPoints = parseBulkFeaturePoints(target.newPointInput || "");
      if (parsedPoints.length === 0) return prev;

      const existingKeys = new Set(target.points.map((p) => p.toLowerCase()));
      const newUniquePoints = parsedPoints.filter((p) => !existingKeys.has(p.toLowerCase()));

      copy[groupIndex] = {
        ...target,
        points: [...target.points, ...newUniquePoints],
        newPointInput: ""
      };
      return { ...prev, featureGroups: copy };
    });
  };

  const handleRemovePointFromGroup = (groupIndex: number, pointIndex: number) => {
    setCarFormData((prev) => {
      const copy = [...prev.featureGroups];
      const target = copy[groupIndex];
      copy[groupIndex] = {
        ...target,
        points: target.points.filter((_, idx) => idx !== pointIndex)
      };
      return { ...prev, featureGroups: copy };
    });
  };

  const handleAddCarImage = () => {
    if (carFormData.newImageUrl.trim()) {
      setCarFormData((prev) => ({
        ...prev,
        images: [...prev.images, prev.newImageUrl.trim()],
        newImageUrl: ""
      }));
    }
  };

  const handleCarDeviceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    e.target.value = "";

    // Preserve exact original file quality & resolution while preserving selection order
    const processedImages = await Promise.all(fileList.map((file) => readFileAsOriginalDataUrl(file)));

    const validImages = processedImages.filter((src): src is string => Boolean(src));
    if (validImages.length > 0) {
      setCarFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...validImages]
      }));
    }
  };

  const handleMoveCarImage = (index: number, direction: -1 | 1) => {
    setCarFormData((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.images.length) return prev;
      const copy = [...prev.images];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return { ...prev, images: copy };
    });
  };

  const handleSetFirstCarImage = (index: number) => {
    if (index <= 0) return;
    setCarFormData((prev) => {
      const copy = [...prev.images];
      const [selected] = copy.splice(index, 1);
      return { ...prev, images: [selected, ...copy] };
    });
  };

  const handleRemoveCarImage = (index: number) => {
    setCarFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSaveCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingCar(true);
    setCarSaveMessage(null);

    const cleanedGroups = carFormData.featureGroups
      .filter((g) => g.heading.trim().length > 0 && g.points.length > 0)
      .map((g) => ({ heading: g.heading.trim(), points: g.points }));
    const allPoints = cleanedGroups.flatMap((g) => g.points);

    const parsedOrder = Number(carFormData.order);
    const normalizedOrder = Number.isFinite(parsedOrder) && parsedOrder > 0 ? Math.floor(parsedOrder) : 9999;

    const resolvedDurationHours = Math.max(1, Number(carFormData.flashSale.durationHours) || 24);
    const computedEndsAt = carFormData.flashSale.active
      ? (carFormData.flashSale.endsAt && Number.isFinite(new Date(carFormData.flashSale.endsAt).getTime())
          ? new Date(carFormData.flashSale.endsAt).toISOString()
          : new Date(Date.now() + resolvedDurationHours * 3600_000).toISOString())
      : undefined;

    const selectedCategories =
      carFormData.categories && carFormData.categories.length > 0
        ? Array.from(new Set(carFormData.categories.map((c) => c.trim()).filter(Boolean)))
        : [carFormData.category || categoryNames[0] || "Rent Supercars"];

    const payload = {
      name: carFormData.name,
      brand: carFormData.brand,
      category: selectedCategories[0],
      categories: selectedCategories,
      location: "Al Barsha",
      dailyRate: Number(carFormData.dailyRate) || 0,
      originalDailyRate: Number(carFormData.originalDailyRate) > 0 ? Number(carFormData.originalDailyRate) : 0,
      weeklyRate: Number(carFormData.weeklyRate) || (Number(carFormData.dailyRate) || 0) * 6,
      originalWeeklyRate: Number(carFormData.originalWeeklyRate) > 0 ? Number(carFormData.originalWeeklyRate) : 0,
      monthlyRate: Number(carFormData.monthlyRate) || (Number(carFormData.dailyRate) || 0) * 22,
      originalMonthlyRate: Number(carFormData.originalMonthlyRate) > 0 ? Number(carFormData.originalMonthlyRate) : 0,
      images: carFormData.images.length > 0 ? carFormData.images : ["/supercars.webp"],
      description: carFormData.description,
      specs: carFormData.specs,
      customSpecs: carFormData.customSpecs,
      features: allPoints,
      featureGroups: cleanedGroups,
      flashSale: {
        active: Boolean(carFormData.flashSale.active),
        discountPercent: Number(carFormData.flashSale.discountPercent) || 0,
        dealPrice: Number(carFormData.flashSale.dealPrice) || Number(carFormData.dailyRate),
        badgeText: carFormData.flashSale.badgeText || "SPECIAL OFFER",
        ...(computedEndsAt ? { endsAt: computedEndsAt } : {})
      },
      featuredOnHome: Boolean(carFormData.featuredOnHome),
      order: normalizedOrder
    };

    try {
      if (isEditingCar && carFormData.id) {
        const updated = await updateCarServerFn({
          data: { id: carFormData.id, updates: payload }
        });
        if (updated) {
          setCars((prev) => {
            const next = sortCarsByOrder(prev.map((c) => (c.id === updated.id ? updated : c)));
            try { localStorage.setItem("luxora_fleet_cars", JSON.stringify(next)); } catch {}
            return next;
          });
          setCarSaveMessage({ type: "success", text: "Vehicle updated successfully!" });
        }
      } else {
        const created = await createCarServerFn({ data: payload });
        if (created) {
          setCars((prev) => {
            const next = sortCarsByOrder([created, ...prev]);
            try { localStorage.setItem("luxora_fleet_cars", JSON.stringify(next)); } catch {}
            return next;
          });
          setCarSaveMessage({ type: "success", text: "New vehicle created and live on fleet!" });
        }
      }
      if (carFormData.flashSale.active) {
        await updateSiteSettingsServerFn({
          data: {
            flashSaleHeading: flashHeadingInput,
            flashSaleSubheading: flashSubheadingInput,
          },
        }).catch(() => {});
      }
      setTimeout(() => {
        setIsCarModalOpen(false);
        setCarSaveMessage(null);
      }, 900);
    } catch (err: any) {
      setCarSaveMessage({ type: "error", text: `Failed to save: ${err?.message || "Server error"}` });
    } finally {
      setIsSavingCar(false);
    }
  };

  const handleDeleteCar = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove ${name} from the fleet?`)) return;
    try {
      await deleteCarServerFn({ data: { id } });
      setCars((prev) => {
        const next = prev.filter((c) => c.id !== id);
        try { localStorage.setItem("luxora_fleet_cars", JSON.stringify(next)); } catch {}
        return next;
      });
    } catch (err: any) {
      alert(`Failed to delete car: ${err?.message || "Please login again"}`);
    }
  };

  const handleUpdateCarOrder = async (car: CarDocument, rawValue: string) => {
    const trimmed = rawValue.trim();
    const parsed = Number(trimmed);
    const nextOrder = trimmed !== "" && Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 9999;

    const currentNormalized =
      typeof car.order === "number" && car.order > 0 && car.order < 9999 ? car.order : 9999;
    if (nextOrder === currentNormalized) {
      setOrderDrafts((prev) => {
        const copy = { ...prev };
        delete copy[car.id];
        return copy;
      });
      return;
    }

    setSavingOrderId(car.id);
    try {
      const updated = await updateCarServerFn({
        data: { id: car.id, updates: { order: nextOrder } }
      });
      setCars((prev) => {
        const next = sortCarsByOrder(
          prev.map((c) => (c.id === car.id ? { ...c, ...(updated || {}), order: nextOrder } : c))
        );
        try { localStorage.setItem("luxora_fleet_cars", JSON.stringify(next)); } catch {}
        return next;
      });
      setOrderDrafts((prev) => {
        const copy = { ...prev };
        delete copy[car.id];
        return copy;
      });
    } catch (err: any) {
      alert(`Failed to update display order: ${err?.message || "Please login again"}`);
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleToggleFeaturedHome = async (car: CarDocument) => {
    const newStatus = !(car.featuredOnHome !== false);
    try {
      await toggleFeaturedHomeServerFn({
        data: { id: car.id, featuredOnHome: newStatus }
      });
      setCars((prev) => {
        const next = prev.map((c) => (c.id === car.id ? { ...c, featuredOnHome: newStatus } : c));
        try { localStorage.setItem("luxora_fleet_cars", JSON.stringify(next)); } catch {}
        return next;
      });
    } catch (err: any) {
      alert(`Failed to update featured status: ${err?.message || "Please login again"}`);
    }
  };

  const handleToggleFlashSale = async (car: CarDocument) => {
    const isCurrentlyActive = isFlashDealActiveNow(car.flashSale);
    if (!isCurrentlyActive) {
      // Open Quick Flash Deal Modal so admin can pick deal duration in hours
      const defaultDisc = car.flashSale?.discountPercent || 25;
      const defaultDeal = Math.round(car.dailyRate * (1 - defaultDisc / 100));
      const remSec = car.flashSale?.endsAt ? getFlashRemainingSeconds(car.flashSale.endsAt) : null;
      setFlashModalCar(car);
      setFlashModalDiscount(defaultDisc);
      setFlashModalDealPrice(defaultDeal);
      setFlashModalBadge(car.flashSale?.badgeText || `${defaultDisc}% FLASH SALE`);
      setFlashModalHours(remSec && remSec > 0 ? Math.max(1, Math.ceil(remSec / 3600)) : 24);
      return;
    }

    const discount = car.flashSale?.discountPercent || 25;
    try {
      await toggleFlashSaleServerFn({
        data: {
          id: car.id,
          active: false,
          discountPercent: discount,
          dealPrice: car.dailyRate,
          badgeText: ""
        }
      });
      setCars((prev) => {
        const next = prev.map((c) =>
          c.id === car.id
            ? {
                ...c,
                flashSale: {
                  ...c.flashSale,
                  active: false,
                  discountPercent: discount,
                  dealPrice: car.dailyRate,
                  badgeText: ""
                }
              }
            : c
        );
        try { localStorage.setItem("luxora_fleet_cars", JSON.stringify(next)); } catch {}
        return next;
      });
    } catch (err: any) {
      alert(`Failed to toggle flash sale: ${err?.message || "Please login again"}`);
    }
  };

  const handleConfirmFlashModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flashModalCar) return;
    setIsSavingFlashModal(true);
    const hours = Math.max(1, Number(flashModalHours) || 24);
    const endsAtIso = new Date(Date.now() + hours * 3600_000).toISOString();
    const discount = Number(flashModalDiscount) || 25;
    const dealPrice = Number(flashModalDealPrice) || Math.round(flashModalCar.dailyRate * (1 - discount / 100));
    const badgeText = flashModalBadge.trim() || `${discount}% FLASH SALE`;

    try {
      await toggleFlashSaleServerFn({
        data: {
          id: flashModalCar.id,
          active: true,
          discountPercent: discount,
          dealPrice,
          badgeText,
          endsAt: endsAtIso
        }
      });
      setCars((prev) => {
        const next = prev.map((c) =>
          c.id === flashModalCar.id
            ? {
                ...c,
                flashSale: {
                  active: true,
                  discountPercent: discount,
                  dealPrice,
                  badgeText,
                  endsAt: endsAtIso
                }
              }
            : c
        );
        try { localStorage.setItem("luxora_fleet_cars", JSON.stringify(next)); } catch {}
        return next;
      });
      await updateSiteSettingsServerFn({
        data: {
          flashSaleHeading: flashHeadingInput,
          flashSaleSubheading: flashSubheadingInput,
        },
      }).catch(() => {});
      setFlashModalCar(null);
    } catch (err: any) {
      alert(`Failed to activate flash deal: ${err?.message || "Please login again"}`);
    } finally {
      setIsSavingFlashModal(false);
    }
  };

  // ==========================================
  // CATEGORIES API & HANDLERS
  // ==========================================

  const fetchCategories = async () => {
    setIsLoadingCategories(true);
    try {
      const list = await getCategoriesServerFn({ data: { forceRefresh: true } });
      if (list && list.length > 0) {
        setCategories(list);
        try { localStorage.setItem("luxora_admin_categories", JSON.stringify(list)); } catch {}
      }
    } catch {
      // Keep existing MongoDB categories on transient fetch error
    } finally {
      setIsLoadingCategories(false);
    }
  };

  const handleOpenAddCategoryModal = () => {
    setCategoryFormData(emptyCategoryFormState);
    setCategoryCarSearch("");
    setIsEditingCategory(false);
    setIsCategoryModalOpen(true);
    setCategorySaveMessage(null);
  };

  const handleOpenEditCategoryModal = (cat: CategoryDocument) => {
    const matchedIds = cars
      .filter((c) => carMatchesCategory(c, cat.slug, cat.name, cat.slug))
      .map((c) => c.id);
    setCategoryFormData({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      image: cat.image || "",
      topCtaImage: cat.topCtaImage || "",
      carsCount: String(matchedIds.length),
      featuredOnHome: cat.featuredOnHome !== false,
      selectedCarIds: matchedIds
    });
    setCategoryCarSearch("");
    setIsEditingCategory(true);
    setIsCategoryModalOpen(true);
    setCategorySaveMessage(null);
  };

  const handleCategoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const rawData = await readFileAsOriginalDataUrl(file);
    if (rawData) {
      setCategoryFormData((prev) => ({ ...prev, image: rawData }));
    }
  };

  const handleCategoryTopCtaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const rawData = await readFileAsOriginalDataUrl(file);
    if (rawData) {
      setCategoryFormData((prev) => ({ ...prev, topCtaImage: rawData }));
    }
  };

  const handleToggleCarForCategory = (carId: string) => {
    setCategoryFormData((prev) => {
      const exists = prev.selectedCarIds.includes(carId);
      const nextIds = exists
        ? prev.selectedCarIds.filter((id) => id !== carId)
        : [...prev.selectedCarIds, carId];
      return {
        ...prev,
        selectedCarIds: nextIds,
        carsCount: String(nextIds.length),
      };
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingCategory(true);
    setCategorySaveMessage(null);

    const catName = categoryFormData.name.trim();
    const slug =
      categoryFormData.slug.trim() ||
      catName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

    const categoryCarImage =
      categoryFormData.image.trim() ||
      "/supercars.webp";

    const categoryTopCtaBanner =
      categoryFormData.topCtaImage.trim() ||
      categoryCarImage ||
      "/supercars.webp";

    const payload = {
      name: catName,
      slug,
      image: categoryCarImage,
      topCtaImage: categoryTopCtaBanner,
      carsCount: String(categoryFormData.selectedCarIds.length),
      featuredOnHome: categoryFormData.featuredOnHome,
      selectedCarIds: categoryFormData.selectedCarIds
    };

    try {
      if (isEditingCategory && categoryFormData.id) {
        const updated = await updateCategoryServerFn({
          data: { id: categoryFormData.id, updates: payload }
        });
        if (updated) {
          setCategories((prev) => {
            const next = prev.map((c) => (c.id === updated.id || c.slug === updated.slug ? updated : c));
            try { localStorage.setItem("luxora_admin_categories", JSON.stringify(next)); } catch {}
            return next;
          });
          setCategorySaveMessage({ type: "success", text: `Category updated with ${categoryFormData.selectedCarIds.length} cars!` });
        }
      } else {
        const created = await createCategoryServerFn({ data: payload });
        if (created) {
          setCategories((prev) => {
            const next = [...prev, created];
            try { localStorage.setItem("luxora_admin_categories", JSON.stringify(next)); } catch {}
            return next;
          });
          setCategorySaveMessage({ type: "success", text: `New category created with ${categoryFormData.selectedCarIds.length} cars!` });
        }
      }

      // Sync cars state immediately so counts & badges update right away
      const selectedSet = new Set(categoryFormData.selectedCarIds.map((id) => id.toLowerCase()));
      setCars((prevCars) => {
        const nextCars = prevCars.map((car) => {
          const currentCats = getCarCategories(car);
          const filteredOut = currentCats.filter(
            (label) => !carMatchesCategory({ category: label, categories: [label] }, slug, catName, slug)
          );
          const shouldInclude = selectedSet.has(car.id.toLowerCase());
          const nextCats = shouldInclude ? [...filteredOut, catName] : filteredOut;
          return {
            ...car,
            category: nextCats[0] || "",
            categories: nextCats,
          };
        });
        try { localStorage.setItem("luxora_fleet_cars", JSON.stringify(nextCars)); } catch {}
        return nextCars;
      });
      fetchCars();
      fetchCategories();

      setTimeout(() => {
        setIsCategoryModalOpen(false);
        setCategorySaveMessage(null);
      }, 900);
    } catch (err: any) {
      setCategorySaveMessage({ type: "error", text: `Failed to save: ${err?.message || "Server error"}` });
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"?`)) return;
    try {
      await deleteCategoryServerFn({ data: { id } });
      setCategories((prev) => {
        const next = prev.filter((c) => c.id !== id && c.slug !== id);
        try { localStorage.setItem("luxora_admin_categories", JSON.stringify(next)); } catch {}
        return next;
      });
    } catch (err: any) {
      alert(`Failed to delete category: ${err?.message || "Please login again"}`);
    }
  };

  // ==========================================
  // BRANDS API & HANDLERS
  // ==========================================

  const fetchBrands = async () => {
    setIsLoadingBrands(true);
    try {
      const list = await getBrandsServerFn({ data: { forceRefresh: true } });
      if (list && list.length > 0) {
        setBrands(list);
        try { localStorage.setItem("luxora_admin_brands", JSON.stringify(list)); } catch {}
      }
    } catch {
      // Keep existing MongoDB brands on transient fetch error
    } finally {
      setIsLoadingBrands(false);
    }
  };

  const handleOpenAddBrandModal = () => {
    setBrandFormData(emptyBrandFormState);
    setIsEditingBrand(false);
    setIsBrandModalOpen(true);
    setBrandSaveMessage(null);
  };

  const handleOpenEditBrandModal = (brand: BrandDocument) => {
    setBrandFormData({
      id: brand.id,
      name: brand.name,
      slug: brand.slug,
      image: brand.image || brand.logo || "",
      carsCount: brand.carsCount !== undefined && brand.carsCount !== "" ? String(brand.carsCount) : String(getCarsCountForBrand(brand.name, brand.slug))
    });
    setIsEditingBrand(true);
    setIsBrandModalOpen(true);
    setBrandSaveMessage(null);
  };

  const handleBrandDeviceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const rawData = await readFileAsOriginalDataUrl(file);
    if (rawData) {
      setBrandFormData((prev) => ({ ...prev, image: rawData }));
    }
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBrand(true);
    setBrandSaveMessage(null);

    const slug =
      brandFormData.slug.trim() ||
      brandFormData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

    const brandLogo = brandFormData.image.trim() || "/supercars.webp";

    const payload = {
      name: brandFormData.name.trim(),
      slug: slug,
      image: brandLogo,
      logo: brandLogo,
      carsCount: brandFormData.carsCount.trim()
    };

    try {
      if (isEditingBrand && brandFormData.id) {
        const updated = await updateBrandServerFn({
          data: { id: brandFormData.id, updates: payload }
        });
        if (updated) {
          setBrands((prev) => {
            const next = prev.map((b) => (b.id === updated.id || b.slug === updated.slug ? updated : b));
            try { localStorage.setItem("luxora_admin_brands", JSON.stringify(next)); } catch {}
            return next;
          });
          setBrandSaveMessage({ type: "success", text: "Brand updated successfully!" });
        }
      } else {
        const created = await createBrandServerFn({ data: payload });
        if (created) {
          setBrands((prev) => {
            const next = [...prev, created];
            try { localStorage.setItem("luxora_admin_brands", JSON.stringify(next)); } catch {}
            return next;
          });
          setBrandSaveMessage({ type: "success", text: "New brand created and ready for cars!" });
        }
      }
      setTimeout(() => {
        setIsBrandModalOpen(false);
        setBrandSaveMessage(null);
      }, 900);
    } catch (err: any) {
      setBrandSaveMessage({ type: "error", text: `Failed to save: ${err?.message || "Server error"}` });
    } finally {
      setIsSavingBrand(false);
    }
  };

  const handleDeleteBrand = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete brand "${name}"?`)) return;
    try {
      await deleteBrandServerFn({ data: { id } });
      setBrands((prev) => {
        const next = prev.filter((b) => b.id !== id && b.slug !== id);
        try { localStorage.setItem("luxora_admin_brands", JSON.stringify(next)); } catch {}
        return next;
      });
    } catch (err: any) {
      alert(`Failed to delete brand: ${err?.message || "Please login again"}`);
    }
  };

  // Filter cars (always sorted number-wise by display order)
  const filteredCars = sortCarsByOrder(
    cars.filter((c) => {
      const matchesBrand = filterBrand === "ALL" || c.brand.toLowerCase() === filterBrand.toLowerCase();
      const carCats = Array.from(
        new Set([
          ...(Array.isArray(c.categories) ? c.categories : []),
          ...(c.category ? c.category.split(",").map((s) => s.trim()) : [])
        ].map((s) => s.toLowerCase()).filter(Boolean))
      );
      const matchesCategory = filterCategory === "ALL" || carCats.includes(filterCategory.toLowerCase());
      const matchesHome = !filterHomeOnly || c.featuredOnHome !== false;
      const matchesFlash = !filterFlashOnly || c.flashSale?.active;
      const matchesSearch =
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.location.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesBrand && matchesCategory && matchesHome && matchesFlash && matchesSearch;
    })
  );

  const totalVehicles = cars.length;
  const activeFlashSales = cars.filter((c) => c.flashSale?.active).length;
  const homeFeaturedCount = cars.filter((c) => c.featuredOnHome !== false).length;
  const avgDailyRate = Math.round(
    cars.reduce((sum, c) => sum + (c.dailyRate || 0), 0) / (cars.length || 1)
  );

  // Dynamic available categories and brands for Car form & filters
  const categoryNames = Array.from(new Set(categories.map((c) => c.name).filter(Boolean)));
  const brandNames = Array.from(new Set(brands.map((b) => b.name).filter(Boolean)));

  // Count cars per category & brand (counts multi-category cars across every matching category)
  const getCarsCountForCategory = (catName: string, catSlug: string) => {
    const slug = (catSlug || catName || "").toLowerCase().trim();
    const isFlashCat = slug.includes("flash") || catName.toLowerCase().includes("flash");
    return cars.filter((c) => {
      if (isFlashCat && isFlashDealActiveNow(c.flashSale)) {
        return true;
      }
      return carMatchesCategory(c, slug, catName, slug);
    }).length;
  };

  const getCarsCountForBrand = (brandName: string, brandSlug: string) => {
    const slug = categoryNameToSlug(brandSlug || brandName || "");
    return cars.filter((c) => carMatchesBrand(c, slug, brandName)).length;
  };

  // If not logged in, show Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans">
        {/* Back to website button */}
        <div className="w-full max-w-md mb-4 sm:mb-0 sm:absolute sm:top-6 sm:left-6 sm:w-auto z-20">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-neutral-400 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors py-2 px-4 rounded-none bg-neutral-900 border border-neutral-800 hover:border-[#FFE600]"
          >
            <ArrowLeft className="w-4 h-4 text-[#FFE600]" />
            Back to Showroom
          </Link>
        </div>

        {/* Admin Login Card */}
        <div className="w-full max-w-md bg-[#12141c] border border-neutral-800 rounded-none p-5 sm:p-8 shadow-2xl relative z-10">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-none bg-[#FFE600] text-black mb-3 shadow-lg font-black text-xl sm:text-2xl font-poster">
              L
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white uppercase font-poster tracking-wide">
              Luxora Fleet Admin
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              Authorized Personnel Portal &bull; Fleet &amp; Content Control
            </p>
          </div>

          {isAuthLocked && lockedUntilMs && (
            <div className="mb-4 p-3.5 rounded-none bg-rose-950/80 border border-rose-700 text-rose-200 text-xs text-center space-y-1">
              <div className="font-black uppercase tracking-wider text-rose-300">
                Account Locked for 24 Hours
              </div>
              <p className="text-[11px]">
                3 incorrect login attempts detected. Try again in{" "}
                <span className="font-mono font-black text-[#FFE600]">
                  {formatLockoutRemaining(lockedUntilMs)}
                </span>
              </p>
            </div>
          )}

          {loginError && !isAuthLocked && (
            <div className="mb-4 p-3 rounded-none bg-rose-950/60 border border-rose-800 text-rose-300 text-xs text-center font-bold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
                Admin Email Address
              </label>
              <input
                type="email"
                required
                disabled={isAuthLocked || isLoggingIn}
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full px-4 py-2.5 rounded-none bg-neutral-900 border border-neutral-800 text-white text-sm focus:outline-none focus:border-[#FFE600] transition-all placeholder:text-neutral-600 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
                Admin Password
              </label>
              <input
                type="password"
                required
                disabled={isAuthLocked || isLoggingIn}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-2.5 rounded-none bg-neutral-900 border border-neutral-800 text-white text-sm focus:outline-none focus:border-[#FFE600] transition-all placeholder:text-neutral-600 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoggingIn || isAuthLocked}
              className="w-full py-3 bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black uppercase tracking-wider text-xs rounded-none transition-all shadow-md mt-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAuthLocked
                ? "Login Locked (24h)"
                : isLoggingIn
                ? "Authenticating..."
                : "Sign In to Admin Panel"}
            </Button>
          </form>

          <div className="mt-6 text-center text-[11px] text-neutral-500 font-medium">
            Luxora Drive &bull; Protected Admin Access
          </div>
        </div>
      </div>
    );
  }

  // Logged-in Admin Dashboard View
  return (
    <div className="min-h-screen bg-[#07080b] text-neutral-200 flex flex-col font-sans selection:bg-[#FFE600] selection:text-black">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0d0e15]/95 border-b border-neutral-800 backdrop-blur-md px-3 sm:px-8 lg:px-12 py-3 shadow-md">
        <div className="w-full flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            {/* Logo & Status */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-none bg-[#FFE600] text-black flex items-center justify-center font-black text-base sm:text-lg shadow-sm font-poster shrink-0">
                L
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-black tracking-tight text-white font-poster uppercase truncate">
                    Luxora Fleet Control
                  </h1>
                  <span className="px-1.5 py-0.5 rounded-none text-[9px] font-black bg-[#FFE600]/20 text-[#FFE600] border border-[#FFE600]/40 uppercase tracking-widest shrink-0">
                    Live
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                    <Database className="w-3 h-3 text-emerald-400" /> Online
                  </span>
                  <span>&bull;</span>
                  <span className="text-neutral-500 truncate">Super Admin Mode</span>
                </div>
              </div>
            </div>

            {/* Compact mobile Storefront + Logout */}
            <div className="flex items-center gap-1.5 lg:hidden shrink-0">
              <Link
                to="/"
                target="_blank"
                className="flex items-center gap-1 px-2.5 py-2 text-xs font-bold text-neutral-300 hover:text-white bg-[#141622] hover:bg-neutral-800 border border-neutral-800 rounded-none"
                title="Storefront"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 text-neutral-400 hover:text-rose-400 rounded-none bg-[#141622] hover:bg-neutral-800 border border-neutral-800 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Segmented Navigation Tabs (Mobile-Friendly Horizontal Scroll) */}
          <div className="flex items-center bg-[#141622] p-1 border border-neutral-800 rounded-none w-full lg:w-auto overflow-x-auto">
            <button
              onClick={() => setActiveTab("cars")}
              className={`flex-1 lg:flex-initial px-3 sm:px-4 py-2 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "cars"
                  ? "bg-[#FFE600] text-black shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Car className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Vehicles ({cars.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("categories")}
              className={`flex-1 lg:flex-initial px-3 sm:px-4 py-2 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "categories"
                  ? "bg-[#FFE600] text-black shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Categories ({categories.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("brands")}
              className={`flex-1 lg:flex-initial px-3 sm:px-4 py-2 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "brands"
                  ? "bg-[#FFE600] text-black shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Brands ({brands.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("promotions")}
              className={`flex-1 lg:flex-initial px-3 sm:px-4 py-2 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "promotions"
                  ? "bg-[#FFE600] text-black shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Promotions (2)</span>
            </button>

            <button
              onClick={() => setActiveTab("lease-to-own")}
              className={`flex-1 lg:flex-initial px-3 sm:px-4 py-2 font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "lease-to-own"
                  ? "bg-[#FFE600] text-black shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Key className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Lease to Own ({cars.filter((c) => Boolean(c.leaseToOwn?.active)).length})</span>
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5 w-full lg:w-auto justify-stretch lg:justify-end">
            {activeTab === "cars" && (
              <Button
                onClick={handleOpenAddCarModal}
                className="w-full lg:w-auto bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black text-xs uppercase tracking-wider px-4 py-2 rounded-none flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Add Vehicle
              </Button>
            )}

            {activeTab === "categories" && (
              <Button
                onClick={handleOpenAddCategoryModal}
                className="w-full lg:w-auto bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black text-xs uppercase tracking-wider px-4 py-2 rounded-none flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Add Category
              </Button>
            )}

            {activeTab === "brands" && (
              <Button
                onClick={handleOpenAddBrandModal}
                className="w-full lg:w-auto bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black text-xs uppercase tracking-wider px-4 py-2 rounded-none flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Add Brand
              </Button>
            )}

            <Link
              to="/"
              target="_blank"
              className="hidden lg:flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-neutral-300 hover:text-white bg-[#141622] hover:bg-neutral-800 border border-neutral-800 rounded-none transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>

            <button
              onClick={handleLogout}
              title="Sign Out"
              className="hidden lg:block p-2 text-neutral-400 hover:text-rose-400 rounded-none bg-[#141622] hover:bg-neutral-800 border border-neutral-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6 space-y-6">
        {/* ========================================================= */}
        {/* TAB 1: VEHICLES MANAGEMENT                                */}
        {/* ========================================================= */}
        {activeTab === "cars" && (
          <div className="space-y-6">
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-[#12141e] border border-neutral-800 p-4 rounded-none">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Total Fleet</span>
                <div className="text-2xl font-black text-white font-poster">{totalVehicles}</div>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3 h-3" /> Ready for rent
                </span>
              </div>

              <div className="bg-[#12141e] border border-neutral-800 p-4 rounded-none">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Active Flash Deals</span>
                <div className="text-2xl font-black text-[#FFE600] font-poster">{activeFlashSales}</div>
                <span className="text-[10px] text-neutral-400 font-semibold mt-1 block">Live discount promos</span>
              </div>

              <div className="bg-[#12141e] border border-neutral-800 p-4 rounded-none">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Home Showcase</span>
                <div className="text-2xl font-black text-white font-poster">{homeFeaturedCount}</div>
                <span className="text-[10px] text-neutral-400 font-semibold mt-1 block">Visible on home page</span>
              </div>

              <div className="bg-[#12141e] border border-neutral-800 p-4 rounded-none">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Avg Daily Price</span>
                <div className="text-2xl font-black text-white font-poster">AED {avgDailyRate}</div>
                <span className="text-[10px] text-neutral-400 font-semibold mt-1 block">Across all categories</span>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-[#12141e] border border-neutral-800 p-4 rounded-none flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search vehicles by name, brand, or location..."
                  className="w-full pl-9 pr-4 py-2 rounded-none bg-neutral-900 border border-neutral-800 text-white text-xs placeholder:text-neutral-500 focus:outline-none focus:border-[#FFE600]"
                />
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                {/* Brand Filter */}
                <select
                  value={filterBrand}
                  onChange={(e) => setFilterBrand(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 rounded-none bg-neutral-900 border border-neutral-800 text-white text-xs font-semibold focus:outline-none focus:border-[#FFE600]"
                >
                  <option value="ALL">All Brands ({brands.length})</option>
                  {brandNames.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>

                {/* Category Filter */}
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 rounded-none bg-neutral-900 border border-neutral-800 text-white text-xs font-semibold focus:outline-none focus:border-[#FFE600]"
                >
                  <option value="ALL">All Categories ({categories.length})</option>
                  {categoryNames.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                {/* Flash Deals Filter Toggle */}
                <button
                  type="button"
                  onClick={() => setFilterFlashOnly(!filterFlashOnly)}
                  className={`w-full sm:w-auto px-3 py-2 rounded-none text-[11px] sm:text-xs font-bold uppercase transition-colors cursor-pointer border ${
                    filterFlashOnly
                      ? "bg-[#FFE600] text-black border-[#FFE600]"
                      : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white"
                  }`}
                >
                  ⚡ Flash Only
                </button>

                {/* Home Showcase Filter Toggle */}
                <button
                  type="button"
                  onClick={() => setFilterHomeOnly(!filterHomeOnly)}
                  className={`w-full sm:w-auto px-3 py-2 rounded-none text-[11px] sm:text-xs font-bold uppercase transition-colors cursor-pointer border ${
                    filterHomeOnly
                      ? "bg-[#FFE600] text-black border-[#FFE600]"
                      : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white"
                  }`}
                >
                  👁️ Home Only
                </button>
              </div>
            </div>

            {/* Home Flash Deals Section Heading Editor */}
            <div className="bg-[#12141e] border border-neutral-800 p-3.5 sm:p-4 rounded-none flex flex-col lg:flex-row lg:items-end gap-3 justify-between">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#FFE600] mb-1">
                    Home Flash Deals Main Heading
                  </label>
                  <input
                    type="text"
                    value={flashHeadingInput}
                    onChange={(e) => setFlashHeadingInput(e.target.value)}
                    placeholder="e.g. SUPERCAR FLASH SALE"
                    className="w-full px-3 py-2 rounded-none bg-neutral-900 border border-neutral-800 text-white text-xs font-bold focus:outline-none focus:border-[#FFE600]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                    Home Flash Deals Subheading
                  </label>
                  <input
                    type="text"
                    value={flashSubheadingInput}
                    onChange={(e) => setFlashSubheadingInput(e.target.value)}
                    placeholder="e.g. LIMITED TIME SUPERCAR SPECIALS • UP TO 56% OFF"
                    className="w-full px-3 py-2 rounded-none bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {headingSavedMsg && (
                  <span className="text-[11px] font-bold text-emerald-400">{headingSavedMsg}</span>
                )}
                <button
                  type="button"
                  disabled={isSavingHeading}
                  onClick={handleSaveFlashHeadingSettings}
                  className="px-4 py-2 bg-[#FFE600] hover:bg-yellow-300 text-black font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
                >
                  {isSavingHeading ? "Saving..." : "Save Heading"}
                </button>
              </div>
            </div>

            {/* Vehicles Responsive View (Mobile Cards + Desktop Table) */}
            <div className="bg-[#12141e] border border-neutral-800 rounded-none overflow-hidden">
              {/* Mobile Cards View (< md) */}
              <div className="md:hidden divide-y divide-neutral-800/80">
                {filteredCars.length === 0 ? (
                  <div className="px-4 py-10 text-center text-neutral-500">
                    <Car className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="font-bold uppercase text-xs">No vehicles match current search or filters</p>
                  </div>
                ) : (
                  filteredCars.map((car) => {
                    const isFlash = isFlashDealActiveNow(car.flashSale);
                    const remSec = car.flashSale?.endsAt ? getFlashRemainingSeconds(car.flashSale.endsAt) : null;
                    const remHours = remSec !== null ? Math.ceil(remSec / 3600) : null;
                    const isExpiredFlag = Boolean(car.flashSale?.active) && !isFlash;
                    const isFeatured = car.featuredOnHome !== false;
                    const currentOrderStr =
                      typeof car.order === "number" && car.order > 0 && car.order < 9999
                        ? String(car.order)
                        : "";
                    const draftVal = orderDrafts[car.id] ?? currentOrderStr;
                    const hasDraftChange =
                      orderDrafts[car.id] !== undefined && orderDrafts[car.id] !== currentOrderStr;

                    return (
                      <div key={car.id} className="p-3.5 space-y-3 text-xs">
                        <div className="flex items-start gap-3">
                          <div className="w-20 h-14 bg-black border border-neutral-800 overflow-hidden shrink-0">
                            <img
                              src={car.images?.[0] || "/supercars.webp"}
                              alt={car.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to="/cars/$carId"
                                params={{ carId: car.id }}
                                target="_blank"
                                className="font-bold text-white hover:text-[#FFE600] text-sm leading-snug line-clamp-2"
                              >
                                {car.name}
                              </Link>
                              <div className="font-poster font-black text-xs text-[#FFE600] shrink-0">
                                AED {car.dailyRate.toLocaleString()}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-neutral-900 text-white border border-neutral-800 uppercase">
                                {car.brand}
                              </span>
                              <span className="text-[10px] text-neutral-400 truncate">
                                {car.category}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-800/70">
                          {/* Order # */}
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-neutral-500 font-bold uppercase">#</span>
                            <input
                              type="number"
                              min={1}
                              value={draftVal}
                              onChange={(e) =>
                                setOrderDrafts((prev) => ({ ...prev, [car.id]: e.target.value }))
                              }
                              onBlur={() => {
                                if (hasDraftChange) handleUpdateCarOrder(car, draftVal);
                              }}
                              placeholder="Auto"
                              className="w-12 px-1 py-1 bg-neutral-900 border border-neutral-800 text-center text-xs font-black text-[#FFE600]"
                            />
                            {hasDraftChange && (
                              <button
                                type="button"
                                disabled={savingOrderId === car.id}
                                onClick={() => handleUpdateCarOrder(car, draftVal)}
                                className="p-1 bg-[#FFE600] text-black font-black"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          {/* Toggles + Actions */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleFeaturedHome(car)}
                              className={`px-2 py-1 text-[10px] font-bold uppercase border cursor-pointer ${
                                isFeatured
                                  ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                                  : "bg-neutral-900 text-neutral-500 border-neutral-800"
                              }`}
                            >
                              {isFeatured ? "Home On" : "Hidden"}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleFlashSale(car)}
                              className={`px-2 py-1 text-[10px] font-black uppercase border flex items-center gap-1 cursor-pointer ${
                                isFlash
                                  ? "bg-[#FFE600] text-black border-[#FFE600]"
                                  : "bg-neutral-900 text-neutral-500 border-neutral-800"
                              }`}
                            >
                              <Zap className={`w-3 h-3 ${isFlash ? "fill-black" : ""}`} />
                              <span>{isFlash && remHours !== null ? `${remHours}h` : isExpiredFlag ? "Exp" : "Flash"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenEditCarModal(car)}
                              className="p-1.5 text-neutral-300 bg-neutral-900 border border-neutral-800 cursor-pointer"
                              title="Edit Vehicle"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCar(car.id, car.name)}
                              className="p-1.5 text-rose-400 bg-neutral-900 border border-neutral-800 cursor-pointer"
                              title="Delete Vehicle"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs text-neutral-300">
                  <thead className="bg-[#0b0c12] text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                    <tr>
                      <th className="px-4 py-3.5 text-center w-24">Order #</th>
                      <th className="px-4 py-3.5">Vehicle</th>
                      <th className="px-4 py-3.5">Brand & Category</th>
                      <th className="px-4 py-3.5">Pricing (AED)</th>
                      <th className="px-4 py-3.5 text-center">Product Cards</th>
                      <th className="px-4 py-3.5 text-center">Flash Deal</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/80">
                    {filteredCars.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-neutral-500">
                          <Car className="w-8 h-8 mx-auto mb-2 opacity-30" />
                          <p className="font-bold uppercase text-xs">No vehicles match current search or filters</p>
                        </td>
                      </tr>
                    ) : (
                      filteredCars.map((car) => {
                        const isFlash = isFlashDealActiveNow(car.flashSale);
                        const remSec = car.flashSale?.endsAt ? getFlashRemainingSeconds(car.flashSale.endsAt) : null;
                        const remHours = remSec !== null ? Math.ceil(remSec / 3600) : null;
                        const isExpiredFlag = Boolean(car.flashSale?.active) && !isFlash;
                        const isFeatured = car.featuredOnHome !== false;
                        const currentOrderStr =
                          typeof car.order === "number" && car.order > 0 && car.order < 9999
                            ? String(car.order)
                            : "";
                        const draftVal = orderDrafts[car.id] ?? currentOrderStr;
                        const hasDraftChange =
                          orderDrafts[car.id] !== undefined && orderDrafts[car.id] !== currentOrderStr;

                        return (
                          <tr key={car.id} className="hover:bg-neutral-900/50 transition-colors">
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <input
                                  type="number"
                                  min={1}
                                  value={draftVal}
                                  onChange={(e) =>
                                    setOrderDrafts((prev) => ({ ...prev, [car.id]: e.target.value }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      handleUpdateCarOrder(car, draftVal);
                                    }
                                  }}
                                  onBlur={() => {
                                    if (hasDraftChange) {
                                      handleUpdateCarOrder(car, draftVal);
                                    }
                                  }}
                                  placeholder="Auto"
                                  title="Set number position (1 = first, 2 = second...)"
                                  className="w-14 px-1.5 py-1 bg-neutral-900 border border-neutral-800 text-center text-xs font-black text-[#FFE600] focus:border-[#FFE600] focus:outline-none placeholder:text-neutral-600 placeholder:font-normal"
                                />
                                {hasDraftChange && (
                                  <button
                                    type="button"
                                    disabled={savingOrderId === car.id}
                                    onClick={() => handleUpdateCarOrder(car, draftVal)}
                                    title="Save position number"
                                    className="p-1 bg-[#FFE600] hover:bg-yellow-300 text-black font-black cursor-pointer"
                                  >
                                    <Check className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-11 bg-neutral-900 border border-neutral-800 overflow-hidden shrink-0 relative">
                                  <img
                                    src={car.images?.[0] || "/supercars.webp"}
                                    alt={car.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div>
                                  <Link
                                    to="/cars/$carId"
                                    params={{ carId: car.id }}
                                    target="_blank"
                                    className="font-bold text-white hover:text-[#FFE600] transition-colors flex items-center gap-1.5"
                                  >
                                    <span>{car.name}</span>
                                    <ExternalLink className="w-3 h-3 text-neutral-500" />
                                  </Link>
                                  <span className="text-[10px] text-neutral-500 block">{car.location || "Dubai"}</span>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <span className="px-2 py-0.5 rounded-none text-[10px] font-bold bg-neutral-900 text-white border border-neutral-800 uppercase mr-1.5">
                                {car.brand}
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {Array.from(
                                  new Set([
                                    ...(Array.isArray(car.categories) ? car.categories : []),
                                    ...(car.category ? car.category.split(",").map((s) => s.trim()) : [])
                                  ].filter(Boolean))
                                ).map((catName) => (
                                  <span
                                    key={catName}
                                    className="px-1.5 py-0.5 text-[10px] text-neutral-300 bg-neutral-900/90 border border-neutral-800 font-medium"
                                  >
                                    {catName}
                                  </span>
                                ))}
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <div className="font-poster font-black text-sm text-[#FFE600]">
                                AED {car.dailyRate.toLocaleString()} <span className="text-[10px] text-neutral-500 font-sans font-normal">/day</span>
                              </div>
                              {car.originalDailyRate && car.originalDailyRate > car.dailyRate && (
                                <div className="text-[10px] text-neutral-500 line-through">
                                  AED {car.originalDailyRate.toLocaleString()}
                                </div>
                              )}
                            </td>

                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleFeaturedHome(car)}
                                className={`px-2.5 py-1 text-[10px] font-bold uppercase transition-colors cursor-pointer border ${
                                  isFeatured
                                    ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                                    : "bg-neutral-900 text-neutral-500 border-neutral-800"
                                }`}
                              >
                                {isFeatured ? "Visible on Home" : "Hidden"}
                              </button>
                            </td>

                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleFlashSale(car)}
                                className={`px-2.5 py-1 text-[10px] font-black uppercase transition-colors cursor-pointer border flex items-center justify-center gap-1 mx-auto ${
                                  isFlash
                                    ? "bg-[#FFE600] text-black border-[#FFE600]"
                                    : "bg-neutral-900 text-neutral-500 border-neutral-800 hover:text-white"
                                }`}
                              >
                                <Zap className={`w-3 h-3 ${isFlash ? "fill-black" : ""}`} />
                                {isFlash ? "Flash Active" : isExpiredFlag ? "Expired (Off)" : "Off"}
                              </button>
                              {isFlash && remHours !== null && (
                                <span className="text-[10px] font-bold text-[#FFE600] block mt-1">
                                  {remHours}h left
                                </span>
                              )}
                            </td>

                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditCarModal(car)}
                                  className="p-1.5 text-neutral-400 hover:text-white rounded-none bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 transition-colors cursor-pointer"
                                  title="Edit Vehicle"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCar(car.id, car.name)}
                                  className="p-1.5 text-neutral-400 hover:text-rose-400 rounded-none bg-neutral-900 hover:bg-rose-950/60 border border-neutral-800 hover:border-rose-800 transition-colors cursor-pointer"
                                  title="Delete Vehicle"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: CATEGORIES MANAGEMENT                              */}
        {/* ========================================================= */}
        {activeTab === "categories" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#12141e] border border-neutral-800 p-4">
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-wider font-poster flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#FFE600]" /> Manage Fleet Categories ({categories.length})
                </h2>
                
                <p className="text-xs text-neutral-400 mt-0.5">
                  Create categories with custom car images to show on the homepage, and assign cars to them.
                </p>
              </div>
              <Button
                onClick={handleOpenAddCategoryModal}
                className="bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black text-xs uppercase px-4 py-2 rounded-none flex items-center gap-1.5 shadow-sm cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Add New Category
              </Button>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.map((cat) => {
                const count = getCarsCountForCategory(cat.name, cat.slug);

                return (
                  <div
                    key={cat.id || cat.slug}
                    className="bg-[#12141e] border border-neutral-800 p-4 rounded-none flex flex-col justify-between hover:border-neutral-700 transition-all group relative overflow-hidden"
                  >
                    {/* Yellow decorative accent */}
                    <div className="absolute top-2 right-2 w-12 h-6 bg-[#FFE600]/20 -skew-x-12 pointer-events-none" />

                    <div>
                      {/* Category Image (Clickable to open category page) */}
                      <a
                        href={`/categories/${cat.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="block cursor-pointer"
                        title="Click to view live Category page"
                      >
                        <div className="w-full h-28 bg-[#0b0c12] border border-neutral-800/80 mb-3 flex items-center justify-center p-2 overflow-hidden relative group-hover:border-[#FFE600]/50 transition-colors">
                          <img
                            src={cat.image || "/supercars.webp"}
                            alt={cat.name}
                            className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105 duration-300"
                          />
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-black/80 text-[9px] font-bold text-neutral-400 uppercase">
                            Homepage Image
                          </span>
                        </div>
                      </a>

                      {/* Title & Slug (Clickable to open category page) */}
                      <a
                        href={`/categories/${cat.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="block group-hover:text-[#FFE600] transition-colors cursor-pointer"
                      >
                        <h3 className="font-black text-white uppercase text-sm tracking-wide group-hover:text-[#FFE600] flex items-center gap-1.5">
                          <span>{cat.name}</span>
                          <ExternalLink className="w-3 h-3 text-[#FFE600] opacity-0 group-hover:opacity-100 transition-opacity" />
                        </h3>
                      </a>
                      <a
                        href={`/categories/${cat.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-[#FFE600] hover:underline flex items-center gap-1 mt-0.5 font-mono cursor-pointer"
                      >
                        <span>/categories/{cat.slug}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>

                      {/* Description */}
                      <p className="text-xs text-neutral-400 mt-2 line-clamp-2">
                        {cat.description || cat.headline || "Exclusive luxury vehicle rental category in Dubai."}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-800 flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-neutral-900 border border-neutral-800 text-xs font-bold text-white uppercase">
                        {count} Cars
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditCategoryModal(cat)}
                          className="p-1.5 text-neutral-400 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 transition-colors cursor-pointer"
                          title="Edit Category"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="p-1.5 text-neutral-400 hover:text-rose-400 bg-neutral-900 hover:bg-rose-950/60 border border-neutral-800 hover:border-rose-800 transition-colors cursor-pointer"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: BRANDS MANAGEMENT                                  */}
        {/* ========================================================= */}
        {activeTab === "brands" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#12141e] border border-neutral-800 p-4">
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-wider font-poster flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#FFE600]" /> Manage Fleet Brands ({brands.length})
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Create luxury brands with custom imagery, and assign cars to them.
                </p>
              </div>
              <Button
                onClick={handleOpenAddBrandModal}
                className="bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black text-xs uppercase px-4 py-2 rounded-none flex items-center gap-1.5 shadow-sm cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Add New Brand
              </Button>
            </div>

            {/* Brands Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {brands.map((brand) => {
                const count = getCarsCountForBrand(brand.name, brand.slug);

                return (
                  <div
                    key={brand.id || brand.slug}
                    className="bg-[#12141e] border border-neutral-800 p-4 rounded-none flex flex-col justify-between hover:border-neutral-700 transition-all group relative overflow-hidden"
                  >
                    <div>
                      {/* Brand Hero Image */}
                      <div className="w-full h-24 bg-[#0b0c12] border border-neutral-800/80 mb-3 overflow-hidden relative">
                        <img
                          src={brand.image || brand.logo || "/supercars.webp"}
                          alt={brand.name}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                        />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/80 text-[9px] font-bold text-white uppercase">
                          {brand.country || "Dubai, UAE"}
                        </span>
                      </div>

                      {/* Brand Name with Clean Logo on Left & Slug */}
                      <div className="flex items-center gap-2 mb-1">
                        {brand.logo || brand.image ? (
                          <img
                            src={brand.logo || brand.image}
                            alt={brand.name}
                            className="w-5 h-5 object-contain shrink-0"
                          />
                        ) : (
                          <span className="w-5 text-center text-[10px] font-black text-[#FFE600] shrink-0">
                            {brand.name[0]}
                          </span>
                        )}
                        <h3 className="font-black text-white uppercase text-sm tracking-wide group-hover:text-[#FFE600] transition-colors truncate">
                          {brand.name}
                        </h3>
                      </div>
                      <Link
                        to="/brands/$brandSlug"
                        params={{ brandSlug: brand.slug }}
                        target="_blank"
                        className="text-[11px] text-[#FFE600] hover:underline flex items-center gap-1 mt-0.5 font-mono"
                      >
                        <span>/brands/{brand.slug}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Link>

                      <p className="text-xs text-neutral-400 mt-2 line-clamp-2">
                        {brand.headline || `Official Dubai ${brand.name} fleet and hire.`}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-800 flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-neutral-900 border border-neutral-800 text-xs font-bold text-white uppercase">
                        {count} {count === 1 ? "Car" : "Cars"}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditBrandModal(brand)}
                          className="p-1.5 text-neutral-400 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 transition-colors cursor-pointer"
                          title="Edit Brand"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBrand(brand.id, brand.name)}
                          className="p-1.5 text-neutral-400 hover:text-rose-400 bg-neutral-900 hover:bg-rose-950/60 border border-neutral-800 hover:border-rose-800 transition-colors cursor-pointer"
                          title="Delete Brand"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: PROMOTIONAL BANNERS MANAGER (2 Home Cards)         */}
        {/* ========================================================= */}
        {activeTab === "promotions" && (
          <div className="space-y-6">
            <div className="bg-[#12141e] border border-neutral-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-black uppercase text-white tracking-tight flex items-center gap-2">
                  <Flame className="w-5 h-5 text-[#FFE600]" /> Home Promotional Offers (2 Cards)
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Edit the image, heading, and subheading of both promotional banners on the Home Page. Website logo stays fixed automatically.
                </p>
              </div>
              <div className="flex items-center gap-3">
                {promoSavedMsg && (
                  <span className="text-xs font-bold text-emerald-400">{promoSavedMsg}</span>
                )}
                <Button
                  type="button"
                  disabled={isSavingPromos}
                  onClick={handleSavePromoBanners}
                  className="bg-[#FFE600] hover:bg-yellow-300 text-black font-black text-xs uppercase tracking-wider px-5 py-2 rounded-none cursor-pointer"
                >
                  {isSavingPromos ? "Saving..." : "Save Promotions"}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Banner 1 Editor (Red Card) */}
              <div className="bg-[#12141e] border border-neutral-800 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-red-400">
                    Promotional Card 1 (Red Edition)
                  </span>
                  {promoBanner1.image && (
                    <button
                      type="button"
                      onClick={() => setPromoBanner1((prev) => ({ ...prev, image: "" }))}
                      className="text-[10px] font-bold uppercase text-neutral-400 hover:text-white border border-neutral-700 px-2 py-0.5 cursor-pointer"
                    >
                      Reset Default Image
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-300 mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={promoBanner1.heading}
                    onChange={(e) => setPromoBanner1({ ...promoBanner1, heading: e.target.value })}
                    placeholder="NEED A CAR ??"
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs font-bold focus:outline-none focus:border-[#FFE600]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-300 mb-1">
                    Subheading
                  </label>
                  <textarea
                    rows={2}
                    value={promoBanner1.subheading}
                    onChange={(e) => setPromoBanner1({ ...promoBanner1, subheading: e.target.value })}
                    placeholder="Instant 24/7 delivery • 0% security deposit options • Comprehensive VIP insurance."
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-300 mb-1">
                    Click Action — Open Category
                  </label>
                  <select
                    value={promoBanner1.categorySlug || ""}
                    onChange={(e) => setPromoBanner1({ ...promoBanner1, categorySlug: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                  >
                    <option value="">Default (Open Booking Form)</option>
                    <option value="flash-deals">Flash Deals (/flash-deals)</option>
                    {categories.map((cat) => (
                      <option key={cat.id || cat.slug} value={cat.slug}>
                        {cat.name} (/categories/{cat.slug})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-300">
                    Car Image
                  </label>
                  <div className="h-32 bg-[#0b0c12] border border-neutral-800 flex items-center justify-center p-2">
                    {promoBanner1.image ? (
                      <img
                        src={promoBanner1.image}
                        alt="Promo Banner 1 Preview"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-neutral-500">Using default website image (upload or paste URL to replace)</span>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <label className="flex items-center justify-center gap-2 px-3 py-2 bg-[#FFE600] text-black font-bold text-xs uppercase cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" /> Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePromoImageUpload("promoBanner1", e)}
                      />
                    </label>
                    <input
                      type="url"
                      value={promoBanner1.image}
                      onChange={(e) => setPromoBanner1({ ...promoBanner1, image: e.target.value })}
                      placeholder="Or paste image URL..."
                      className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                    />
                  </div>
                </div>
              </div>

              {/* Banner 2 Editor (Orange Card) */}
              <div className="bg-[#12141e] border border-neutral-800 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
                  <span className="text-xs font-black uppercase tracking-wider text-orange-400">
                    Promotional Card 2 (Orange Edition)
                  </span>
                  {promoBanner2.image && (
                    <button
                      type="button"
                      onClick={() => setPromoBanner2((prev) => ({ ...prev, image: "" }))}
                      className="text-[10px] font-bold uppercase text-neutral-400 hover:text-white border border-neutral-700 px-2 py-0.5 cursor-pointer"
                    >
                      Reset Default Image
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-300 mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={promoBanner2.heading}
                    onChange={(e) => setPromoBanner2({ ...promoBanner2, heading: e.target.value })}
                    placeholder="WEEKEND ESCAPE ??"
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs font-bold focus:outline-none focus:border-[#FFE600]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-300 mb-1">
                    Subheading
                  </label>
                  <textarea
                    rows={2}
                    value={promoBanner2.subheading}
                    onChange={(e) => setPromoBanner2({ ...promoBanner2, subheading: e.target.value })}
                    placeholder="Rent 4 days and get 1 day completely free • Free hotel / private villa handover."
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-300 mb-1">
                    Click Action — Open Category
                  </label>
                  <select
                    value={promoBanner2.categorySlug || ""}
                    onChange={(e) => setPromoBanner2({ ...promoBanner2, categorySlug: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                  >
                    <option value="">Default (Open Booking Form)</option>
                    <option value="flash-deals">Flash Deals (/flash-deals)</option>
                    {categories.map((cat) => (
                      <option key={cat.id || cat.slug} value={cat.slug}>
                        {cat.name} (/categories/{cat.slug})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-300">
                    Car Image
                  </label>
                  <div className="h-32 bg-[#0b0c12] border border-neutral-800 flex items-center justify-center p-2">
                    {promoBanner2.image ? (
                      <img
                        src={promoBanner2.image}
                        alt="Promo Banner 2 Preview"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-neutral-500">Using default website image (upload or paste URL to replace)</span>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <label className="flex items-center justify-center gap-2 px-3 py-2 bg-[#FFE600] text-black font-bold text-xs uppercase cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" /> Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePromoImageUpload("promoBanner2", e)}
                      />
                    </label>
                    <input
                      type="url"
                      value={promoBanner2.image}
                      onChange={(e) => setPromoBanner2({ ...promoBanner2, image: e.target.value })}
                      placeholder="Or paste image URL..."
                      className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: LEASE TO OWN MANAGER (Independent from Normal Cars) */}
        {/* ========================================================= */}
        {activeTab === "lease-to-own" && (
          <div className="space-y-6">
            <div className="bg-[#12141e] border border-neutral-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-black uppercase text-white tracking-tight flex items-center gap-2">
                  <Key className="w-5 h-5 text-[#FFE600]" /> Lease to Own Vehicles &amp; Pricing
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Select which cars appear in the separate Lease to Own page and set their dedicated Monthly, Yearly,
                  Down Payment, Duration, and Total Ownership prices. Normal rental rates stay completely unchanged.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={leaseSearchQuery}
                    onChange={(e) => setLeaseSearchQuery(e.target.value)}
                    placeholder="Search cars..."
                    className="w-full pl-8 pr-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setLeaseShowSelectedOnly((prev) => !prev)}
                  className={`px-3 py-2 text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer whitespace-nowrap ${
                    leaseShowSelectedOnly
                      ? "bg-[#FFE600] text-black border-[#FFE600]"
                      : "bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-600"
                  }`}
                >
                  Selected Only ({cars.filter((c) => Boolean(c.leaseToOwn?.active)).length})
                </button>
              </div>
            </div>

            {leaseError && (
              <div className="p-3 bg-rose-950/50 border border-rose-700 text-rose-200 text-xs">
                {leaseError}
              </div>
            )}

            <div className="space-y-4">
              {cars
                .filter((car) => {
                  const matchesQ =
                    !leaseSearchQuery.trim() ||
                    car.name.toLowerCase().includes(leaseSearchQuery.trim().toLowerCase()) ||
                    (car.brand || "").toLowerCase().includes(leaseSearchQuery.trim().toLowerCase());
                  const matchesSel = !leaseShowSelectedOnly || Boolean(getLeaseDraft(car).active);
                  return matchesQ && matchesSel;
                })
                .map((car) => {
                  const draft = getLeaseDraft(car);
                  const isSavingThis = savingLeaseId === car.id;
                  const isSavedThis = savedLeaseId === car.id;

                  return (
                    <div
                      key={car.id}
                      className={`bg-[#12141e] border p-4 sm:p-5 space-y-4 transition-colors ${
                        draft.active ? "border-[#FFE600]/70" : "border-neutral-800"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-16 h-11 bg-black border border-neutral-800 shrink-0 flex items-center justify-center overflow-hidden">
                            <img
                              src={car.images?.[0] || "/supercars.webp"}
                              alt={car.name}
                              className="w-full h-full object-contain"
                              loading="lazy"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-bold text-white truncate">{car.name}</h3>
                              {draft.active && (
                                <span className="px-2 py-0.5 bg-[#FFE600]/15 border border-[#FFE600]/60 text-[#FFE600] text-[10px] font-bold uppercase">
                                  Active in Lease to Own
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-neutral-400">
                              Normal Rental: AED {Number(car.dailyRate || 0).toLocaleString()}/day • AED{" "}
                              {Number(car.monthlyRate || 0).toLocaleString()}/month
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-200 select-none">
                            <input
                              type="checkbox"
                              checked={draft.active}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                updateLeaseDraft(car, { active: checked });
                              }}
                              className="w-4 h-4 accent-[#FFE600] cursor-pointer"
                            />
                            <span>Enable Lease to Own</span>
                          </label>

                          <Button
                            type="button"
                            disabled={isSavingThis}
                            onClick={() => handleSaveLeaseOffer(car)}
                            className="bg-[#FFE600] hover:bg-yellow-300 text-black font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-none cursor-pointer"
                          >
                            {isSavingThis ? "Saving..." : isSavedThis ? "Saved!" : "Save Offer"}
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                            Monthly Price (AED)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={draft.monthlyPrice}
                            onChange={(e) => updateLeaseDraft(car, { monthlyPrice: e.target.value })}
                            placeholder="e.g. 6500"
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                            Yearly Price (AED)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={draft.yearlyPrice}
                            onChange={(e) => updateLeaseDraft(car, { yearlyPrice: e.target.value })}
                            placeholder="e.g. 72000"
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                            Down Payment (AED)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={draft.downPayment}
                            onChange={(e) => updateLeaseDraft(car, { downPayment: e.target.value })}
                            placeholder="e.g. 25000"
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                            Duration (Months)
                          </label>
                          <input
                            type="number"
                            min={2}
                            value={draft.durationMonths}
                            onChange={(e) => updateLeaseDraft(car, { durationMonths: e.target.value })}
                            placeholder="24"
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                            Total Own Price (AED)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={draft.totalOwnPrice}
                            onChange={(e) => updateLeaseDraft(car, { totalOwnPrice: e.target.value })}
                            placeholder="Auto or custom total"
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white text-xs focus:outline-none focus:border-[#FFE600]"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL 1: ADD / EDIT VEHICLE MODAL                         */}
      {/* ========================================================= */}
      {isCarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
          <div className="bg-[#12141e] border border-neutral-800 rounded-none w-full max-w-5xl xl:max-w-6xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-white">
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-[#0b0c12]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-none bg-[#FFE600] text-black flex items-center justify-center font-bold">
                  <Car className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white uppercase font-poster text-sm">
                    {isEditingCar ? `Edit Vehicle: ${carFormData.name}` : "Add New Vehicle to Fleet"}
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Set pricing, choose brand and category, Freedom specifications, and features
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCarModalOpen(false)}
                className="text-neutral-400 hover:text-white p-1 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveCar} className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {carSaveMessage && (
                <div
                  className={`p-3 border text-xs font-bold ${
                    carSaveMessage.type === "success"
                      ? "bg-emerald-950/80 border-emerald-800 text-emerald-300"
                      : "bg-rose-950/80 border-rose-800 text-rose-300"
                  }`}
                >
                  {carSaveMessage.text}
                </div>
              )}

              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="text-white uppercase font-bold tracking-wider text-[11px] flex items-center gap-1.5 border-b border-neutral-800 pb-1.5">
                  <Info className="w-3.5 h-3.5 text-[#FFE600]" /> 1. Vehicle Details & Showcase
                </h4>

                {/* Product Card Visibility + Number-Wise Position Control */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-neutral-900 border border-neutral-800 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-white text-xs flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-[#FFE600]" /> Show on Home Product Cards
                      </span>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        Turn ON to display this car in Home page product cards (&quot;OUR BEST RENTED&quot;)
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={carFormData.featuredOnHome}
                        onChange={(e) => setCarFormData({ ...carFormData, featuredOnHome: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-neutral-800 peer-focus:outline-none rounded-none peer peer-checked:after:translate-x-full peer-checked:after:border-black after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:h-5 after:w-5 after:transition-all peer-checked:bg-[#FFE600]"></div>
                    </label>
                  </div>

                  <div className="p-3 bg-neutral-900 border border-neutral-800 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-white text-xs flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-[#FFE600]" /> Product Card Number / Order
                      </span>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        Set sequence number (1 = First, 2 = Second...). Leave blank for auto order.
                      </p>
                    </div>
                    <input
                      type="number"
                      min={1}
                      value={carFormData.order}
                      onChange={(e) => setCarFormData({ ...carFormData, order: e.target.value })}
                      placeholder="e.g. 1"
                      className="w-24 px-3 py-2 bg-neutral-950 border border-neutral-800 text-center text-sm font-black text-[#FFE600] focus:outline-none focus:border-[#FFE600] placeholder:text-neutral-600 placeholder:font-normal shrink-0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Car Name / Model</label>
                    <input
                      type="text"
                      required
                      value={carFormData.name}
                      onChange={(e) => setCarFormData({ ...carFormData, name: e.target.value })}
                      placeholder="e.g. Porsche 911 GT3 RS"
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                    />
                  </div>

                  {/* Dynamic Brand Dropdown */}
                  <div>
                    <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Brand (From Brands)</label>
                    <select
                      value={carFormData.brand}
                      onChange={(e) => setCarFormData({ ...carFormData, brand: e.target.value })}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                    >
                      {brandNames.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

                  {/* Dynamic Multi-Select Categories Checkboxes */}
                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="block text-neutral-300 mb-1.5 font-bold uppercase text-[11px]">
                      Categories (Select 1 or more — car shows in all selected categories)
                    </label>
                    <div className="flex flex-wrap gap-1.5 p-2.5 bg-neutral-900 border border-neutral-800 max-h-36 overflow-y-auto">
                      {categoryNames.map((c) => {
                        const selectedList =
                          carFormData.categories && carFormData.categories.length > 0
                            ? carFormData.categories
                            : carFormData.category
                            ? [carFormData.category]
                            : [];
                        const isChecked = selectedList.some(
                          (item) => item.toLowerCase() === c.toLowerCase()
                        );
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              let nextList: string[];
                              if (isChecked) {
                                // Keep at least 1 category selected
                                if (selectedList.length <= 1) return;
                                nextList = selectedList.filter(
                                  (item) => item.toLowerCase() !== c.toLowerCase()
                                );
                              } else {
                                nextList = [...selectedList, c];
                              }
                              setCarFormData({
                                ...carFormData,
                                categories: nextList,
                                category: nextList[0] || c
                              });
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                              isChecked
                                ? "bg-[#FFE600] text-black border-[#FFE600]"
                                : "bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-600"
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            <span>{c}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Location</label>
                    <select
                      value={carFormData.location}
                      onChange={(e) => setCarFormData({ ...carFormData, location: e.target.value })}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                    >
                      {LOCATION_OPTIONS.map((loc) => (
                        <option key={loc} value={loc}>{loc}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Description</label>
                  <textarea
                    rows={2}
                    value={carFormData.description}
                    onChange={(e) => setCarFormData({ ...carFormData, description: e.target.value })}
                    placeholder="Enter vehicle characteristics, twin-turbo specifications, and luxury amenities..."
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                  />
                </div>
              </div>

              {/* Pricing (AED) */}
              <div className="space-y-4">
                <h4 className="text-white uppercase font-bold tracking-wider text-[11px] flex items-center gap-1.5 border-b border-neutral-800 pb-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-[#FFE600]" /> 2. Rental Pricing (AED)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Daily Pair */}
                  <div>
                    <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Daily Price (AED)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      placeholder="Enter daily price"
                      value={carFormData.dailyRate}
                      onChange={(e) => setCarFormData({ ...carFormData, dailyRate: parsePriceInput(e.target.value) })}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFE600]"
                    />
                  </div>

                  <div>
                    {(() => {
                      const dRate = Number(carFormData.dailyRate) || 0;
                      const origDaily = Number(carFormData.originalDailyRate) || 0;
                      return (
                        <>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-neutral-300 font-bold uppercase text-[11px]">Original Daily Price (AED)</label>
                            {origDaily > dRate && dRate > 0 && (
                              <span className="text-[10px] font-black text-[#FFE600]">
                                SAVE {Math.round(((origDaily - dRate) / origDaily) * 100)}%
                              </span>
                            )}
                          </div>
                          <input
                            type="number"
                            min={0}
                            placeholder="Optional strikethrough price"
                            value={carFormData.originalDailyRate}
                            onChange={(e) =>
                              setCarFormData({
                                ...carFormData,
                                originalDailyRate: parsePriceInput(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFE600]"
                          />
                        </>
                      );
                    })()}
                  </div>

                  {/* Weekly Pair */}
                  <div>
                    <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Weekly Price (AED)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Enter weekly price"
                      value={carFormData.weeklyRate}
                      onChange={(e) => setCarFormData({ ...carFormData, weeklyRate: parsePriceInput(e.target.value) })}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFE600]"
                    />
                  </div>

                  <div>
                    {(() => {
                      const dRate = Number(carFormData.dailyRate) || 0;
                      const wRate = Number(carFormData.weeklyRate) || 0;
                      const origWeekly = Number(carFormData.originalWeeklyRate) || 0;
                      const weeklyCalc = computeWeeklyDiscount(dRate, wRate, origWeekly);
                      const isCustom = origWeekly > wRate && wRate > 0;
                      return (
                        <>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-neutral-300 font-bold uppercase text-[11px]">
                              Original Weekly Price (AED)
                            </label>
                            {weeklyCalc.discountPercent > 0 && (
                              <span className="text-[10px] font-black text-[#FFE600]">
                                {isCustom ? "CUSTOM" : "AUTO"}: SAVE {weeklyCalc.discountPercent}%
                              </span>
                            )}
                          </div>
                          <input
                            type="number"
                            min={0}
                            placeholder={
                              dRate > 0
                                ? `Auto: ${Math.round(dRate * 7)} (7x Daily)`
                                : "Optional strikethrough price"
                            }
                            value={carFormData.originalWeeklyRate}
                            onChange={(e) =>
                              setCarFormData({
                                ...carFormData,
                                originalWeeklyRate: parsePriceInput(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFE600]"
                          />
                        </>
                      );
                    })()}
                  </div>

                  {/* Monthly Pair */}
                  <div>
                    <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Monthly Price (AED)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="Enter monthly price"
                      value={carFormData.monthlyRate}
                      onChange={(e) => setCarFormData({ ...carFormData, monthlyRate: parsePriceInput(e.target.value) })}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFE600]"
                    />
                  </div>

                  <div>
                    {(() => {
                      const dRate = Number(carFormData.dailyRate) || 0;
                      const mRate = Number(carFormData.monthlyRate) || 0;
                      const origMonthly = Number(carFormData.originalMonthlyRate) || 0;
                      const monthlyCalc = computeMonthlyDiscount(dRate, mRate, origMonthly);
                      const isCustom = origMonthly > mRate && mRate > 0;
                      return (
                        <>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-neutral-300 font-bold uppercase text-[11px]">
                              Original Monthly Price (AED)
                            </label>
                            {monthlyCalc.discountPercent > 0 && (
                              <span className="text-[10px] font-black text-[#FFE600]">
                                {isCustom ? "CUSTOM" : "AUTO"}: SAVE {monthlyCalc.discountPercent}%
                              </span>
                            )}
                          </div>
                          <input
                            type="number"
                            min={0}
                            placeholder={
                              dRate > 0
                                ? `Auto: ${Math.round(dRate * 30)} (30x Daily)`
                                : "Optional strikethrough price"
                            }
                            value={carFormData.originalMonthlyRate}
                            onChange={(e) =>
                              setCarFormData({
                                ...carFormData,
                                originalMonthlyRate: parsePriceInput(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#FFE600]"
                          />
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Flash Deal Toggle */}
              <div className="p-4 bg-neutral-900 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white uppercase font-black text-xs flex items-center gap-1.5">
                      <Zap className="w-4 h-4 fill-[#FFE600] text-[#FFE600]" /> 3. Flash Sale Promotion
                    </h4>
                    <span className="text-[10px] text-neutral-400">
                      Card will be highlighted with red badge and flash sweep on storefront
                    </span>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer bg-neutral-800 hover:bg-neutral-700 text-white px-3 py-1.5 border border-neutral-700">
                    <input
                      type="checkbox"
                      checked={carFormData.flashSale.active}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const hrs = Math.max(1, Number(carFormData.flashSale.durationHours) || 24);
                        setCarFormData({
                          ...carFormData,
                          flashSale: {
                            ...carFormData.flashSale,
                            active: checked,
                            durationHours: hrs,
                            endsAt: checked
                              ? carFormData.flashSale.endsAt || new Date(Date.now() + hrs * 3600_000).toISOString()
                              : ""
                          }
                        });
                      }}
                      className="w-4 h-4 rounded text-black focus:ring-0"
                    />
                    <span className="font-bold text-xs uppercase">
                      {carFormData.flashSale.active ? "Flash Active" : "Enable Flash"}
                    </span>
                  </label>
                </div>

                {carFormData.flashSale.active && (
                  <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-neutral-300 mb-1 font-bold uppercase text-[10px]">Discount (%)</label>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        placeholder="e.g. 20"
                        value={carFormData.flashSale.discountPercent}
                        onChange={(e) => {
                          if (e.target.value === "") {
                            setCarFormData({
                              ...carFormData,
                              flashSale: { ...carFormData.flashSale, discountPercent: "", dealPrice: "" }
                            });
                            return;
                          }
                          const pct = Math.max(0, Number(e.target.value));
                          const baseDaily = Number(carFormData.dailyRate) || 0;
                          const deal = baseDaily > 0 ? Math.round(baseDaily * (1 - pct / 100)) : "";
                          setCarFormData({
                            ...carFormData,
                            flashSale: {
                              ...carFormData.flashSale,
                              discountPercent: pct,
                              dealPrice: deal,
                              badgeText: `${pct}% FLASH SALE`
                            }
                          });
                        }}
                        className="w-full px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white placeholder:text-neutral-600"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-300 mb-1 font-bold uppercase text-[10px]">Deal Price (AED)</label>
                      <input
                        type="number"
                        min={0}
                        placeholder="Optional deal price"
                        value={carFormData.flashSale.dealPrice}
                        onChange={(e) =>
                          setCarFormData({
                            ...carFormData,
                            flashSale: { ...carFormData.flashSale, dealPrice: parsePriceInput(e.target.value) }
                          })
                        }
                        className="w-full px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white placeholder:text-neutral-600"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-300 mb-1 font-bold uppercase text-[10px]">Badge Text</label>
                      <input
                        type="text"
                        value={carFormData.flashSale.badgeText}
                        onChange={(e) =>
                          setCarFormData({
                            ...carFormData,
                            flashSale: { ...carFormData.flashSale, badgeText: e.target.value }
                          })
                        }
                        className="w-full px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white"
                      />
                    </div>
                  </div>

                  {/* Flash Deal Timing in Hours + Auto-Close */}
                  <div className="p-3 bg-neutral-950 border border-neutral-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-neutral-200 font-bold uppercase text-[10px] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#FFE600]" />
                        Deal Timing / Duration (Hours — Auto-closes when time ends)
                      </label>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[6, 12, 24, 48, 72].map((hr) => (
                          <button
                            key={hr}
                            type="button"
                            onClick={() =>
                              setCarFormData({
                                ...carFormData,
                                flashSale: {
                                  ...carFormData.flashSale,
                                  durationHours: hr,
                                  endsAt: new Date(Date.now() + hr * 3600_000).toISOString()
                                }
                              })
                            }
                            className={`px-2 py-0.5 text-[10px] font-black uppercase border cursor-pointer ${
                              carFormData.flashSale.durationHours === hr
                                ? "bg-[#FFE600] text-black border-[#FFE600]"
                                : "bg-neutral-900 text-neutral-300 border-neutral-700 hover:text-white"
                            }`}
                          >
                            {hr}h
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-neutral-400 mb-1 text-[10px] font-bold uppercase">
                          Duration (Hours)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={720}
                          value={carFormData.flashSale.durationHours || 24}
                          onChange={(e) => {
                            const hrs = Math.max(1, Number(e.target.value) || 1);
                            setCarFormData({
                              ...carFormData,
                              flashSale: {
                                ...carFormData.flashSale,
                                durationHours: hrs,
                                endsAt: new Date(Date.now() + hrs * 3600_000).toISOString()
                              }
                            });
                          }}
                          className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 text-white text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-neutral-400 mb-1 text-[10px] font-bold uppercase">
                          Exact End Date &amp; Time
                        </label>
                        <input
                          type="datetime-local"
                          value={
                            carFormData.flashSale.endsAt && Number.isFinite(new Date(carFormData.flashSale.endsAt).getTime())
                              ? new Date(new Date(carFormData.flashSale.endsAt).getTime() - new Date().getTimezoneOffset() * 60000)
                                  .toISOString()
                                  .slice(0, 16)
                              : ""
                          }
                          onChange={(e) => {
                            if (!e.target.value) return;
                            const dt = new Date(e.target.value);
                            if (Number.isFinite(dt.getTime())) {
                              const hrs = Math.max(1, Math.ceil((dt.getTime() - Date.now()) / 3600_000));
                              setCarFormData({
                                ...carFormData,
                                flashSale: {
                                  ...carFormData.flashSale,
                                  durationHours: hrs,
                                  endsAt: dt.toISOString()
                                }
                              });
                            }
                          }}
                          className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 text-white text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Custom Home Flash Deals Section Heading */}
                  <div className="p-3 bg-neutral-950 border border-neutral-800 space-y-2">
                    <label className="block text-[#FFE600] font-bold uppercase text-[10px]">
                      Home Page Flash Deals Section Heading (Shown Above Flash Cards)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={flashHeadingInput}
                        onChange={(e) => setFlashHeadingInput(e.target.value)}
                        placeholder="Heading (e.g. SUPERCAR FLASH SALE)"
                        className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 text-white text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={flashSubheadingInput}
                        onChange={(e) => setFlashSubheadingInput(e.target.value)}
                        placeholder="Subheading (e.g. LIMITED TIME SPECIALS)"
                        className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 text-white text-xs"
                      />
                    </div>
                  </div>
                  </div>
                )}
              </div>

              {/* Vehicle Specifications (Permanent 6 Defaults + Freedom Custom Specs) */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-2">
                  <div>
                    <h4 className="text-white uppercase font-bold tracking-wider text-[11px] flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5 text-[#FFE600]" /> 4. Vehicle Specifications
                    </h4>
                    <p className="text-[10px] text-neutral-400 mt-0.5">
                      Make, Car Type, Door, Passengers, Gear &amp; Luggages are pre-loaded — fill values, delete any you don&apos;t need, or add more.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCarFormData((prev) => ({
                          ...prev,
                          customSpecs: DEFAULT_CAR_SPEC_ROWS.map((s) => ({ ...s }))
                        }))
                      }
                      className="px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 font-bold text-[10px] uppercase cursor-pointer"
                    >
                      Reset Default 6
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddCustomSpec("", "")}
                      className="px-2.5 py-1 bg-[#FFE600] text-black font-bold text-[10px] uppercase cursor-pointer hover:bg-yellow-300"
                    >
                      + Add Specification
                    </button>
                  </div>
                </div>

                {/* Freedom Specifications List */}
                {carFormData.customSpecs && carFormData.customSpecs.length > 0 ? (
                  <div className="space-y-2 bg-neutral-900 p-3 border border-neutral-800">
                    {carFormData.customSpecs.map((spec, sIdx) => {
                      const lowerLabel = (spec.label || "").toLowerCase();
                      const valuePlaceholder = lowerLabel.includes("make")
                        ? "e.g. Porsche, Ferrari, Lamborghini"
                        : lowerLabel.includes("type")
                        ? "e.g. Supercar, Luxury SUV, Convertible"
                        : lowerLabel.includes("door")
                        ? "e.g. 2 Doors, 4 Doors"
                        : lowerLabel.includes("passenger")
                        ? "e.g. 2, 4, 5"
                        : lowerLabel.includes("gear")
                        ? "e.g. Automatic, 7-Speed PDK"
                        : lowerLabel.includes("luggage")
                        ? "e.g. 2 Bags, 4 Suitcases"
                        : "Spec Value (e.g. 4.0L Twin-Turbo V8, 710 HP)";

                      return (
                        <div key={sIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={spec.label}
                            onChange={(e) => handleUpdateCustomSpec(sIdx, "label", e.target.value)}
                            placeholder="Spec Name (e.g. Make, Car Type, Door)"
                            className="w-1/3 px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs font-semibold focus:border-[#FFE600] focus:outline-none"
                          />
                          <input
                            type="text"
                            value={spec.value}
                            onChange={(e) => handleUpdateCustomSpec(sIdx, "value", e.target.value)}
                            placeholder={valuePlaceholder}
                            className="flex-1 px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-[#FFE600] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomSpec(sIdx)}
                            className="text-neutral-500 hover:text-rose-400 p-1.5 transition-colors cursor-pointer"
                            title="Remove Spec"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-4 text-center border border-dashed border-neutral-800 bg-neutral-950/40 text-neutral-500 text-xs">
                    No specifications added. Click &quot;Reset Default 6&quot; or &quot;+ Add Specification&quot; to add.
                  </div>
                )}
              </div>

              {/* Product Images */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-1.5 gap-1">
                  <h4 className="text-white uppercase font-bold tracking-wider text-[11px] flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#FFE600]" /> 5. Images & Gallery
                  </h4>
                  <span className="text-[10px] text-neutral-400">
                    1st image (#1 COVER) displays first on Product Cards &amp; Details Gallery
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex items-center justify-center gap-2 px-3 py-2 bg-[#FFE600] text-black font-bold text-xs uppercase cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload Image
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleCarDeviceUpload} />
                  </label>

                  <div className="flex-1 flex gap-2">
                    <input
                      type="url"
                      value={carFormData.newImageUrl}
                      onChange={(e) => setCarFormData({ ...carFormData, newImageUrl: e.target.value })}
                      placeholder="Or enter image URL (https://...)"
                      className="flex-1 px-3 py-1.5 bg-neutral-900 border border-neutral-800 text-white text-xs"
                    />
                    <Button type="button" onClick={handleAddCarImage} variant="outline" className="border-neutral-700 text-white text-xs">
                      + Add URL
                    </Button>
                  </div>
                </div>

                {/* Thumbnails with Order # Badge & Reorder Controls */}
                {isLoadingEditImages && (
                  <div className="px-3 py-2 bg-neutral-900 border border-[#FFE600]/40 text-[#FFE600] text-[11px] font-bold flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading all saved gallery images...</span>
                  </div>
                )}
                {carFormData.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5 pt-1">
                    {carFormData.images.map((img, idx) => (
                      <div
                        key={idx}
                        className={`relative aspect-video bg-neutral-900 border group overflow-hidden ${
                          idx === 0 ? "border-2 border-[#FFE600]" : "border-neutral-800"
                        }`}
                      >
                        <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />

                        {/* Position Badge (#1 COVER for product card) */}
                        <span
                          className={`absolute top-1 left-1 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                            idx === 0 ? "bg-[#FFE600] text-black" : "bg-black/80 text-white border border-neutral-700"
                          }`}
                        >
                          {idx === 0 ? "#1 COVER" : `#${idx + 1}`}
                        </span>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveCarImage(idx)}
                          title="Remove Image"
                          className="absolute top-1 right-1 p-1 bg-black/80 hover:bg-rose-900 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>

                        {/* Bottom Reorder Controls */}
                        <div className="absolute bottom-1 inset-x-1 flex items-center justify-between gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="flex items-center gap-1">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleMoveCarImage(idx, -1)}
                                title="Move Left"
                                className="px-1.5 py-0.5 bg-black/85 hover:bg-neutral-800 text-white text-[10px] font-bold border border-neutral-700 cursor-pointer"
                              >
                                &larr;
                              </button>
                            )}
                            {idx < carFormData.images.length - 1 && (
                              <button
                                type="button"
                                onClick={() => handleMoveCarImage(idx, 1)}
                                title="Move Right"
                                className="px-1.5 py-0.5 bg-black/85 hover:bg-neutral-800 text-white text-[10px] font-bold border border-neutral-700 cursor-pointer"
                              >
                                &rarr;
                              </button>
                            )}
                          </div>
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => handleSetFirstCarImage(idx)}
                              title="Make #1 Cover / Card Image"
                              className="px-1.5 py-0.5 bg-[#FFE600] hover:bg-yellow-300 text-black text-[9px] font-black uppercase cursor-pointer"
                            >
                              Set #1
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Categorized Features */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <div>
                    <h4 className="text-white uppercase font-bold tracking-wider text-[11px] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#FFE600]" /> 6. Categorized Features
                    </h4>
                    <p className="text-[10px] text-neutral-400 mt-0.5">
                      Create category headings (e.g. Technology, Comfort, Safety) and type or paste bulk features under each — auto-detects items and adds them on Enter.
                    </p>
                  </div>
                </div>

                {/* Add Heading Row: Input to write heading + presets */}
                <div className="bg-neutral-900/80 border border-neutral-800 p-3 space-y-2.5">
                  <span className="text-[10px] uppercase font-bold text-neutral-300 block">
                    Write / Add New Feature Category Heading:
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newHeadingInput}
                      onChange={(e) => setNewHeadingInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (newHeadingInput.trim()) {
                            handleAddFeatureGroup(newHeadingInput.trim());
                            setNewHeadingInput("");
                          }
                        }
                      }}
                      placeholder="Type Category Heading Name (e.g. Technology, Comfort, Safety, Performance)..."
                      className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs font-bold focus:border-[#FFE600] focus:outline-none"
                    />
                    <Button
                      type="button"
                      onClick={() => {
                        if (newHeadingInput.trim()) {
                          handleAddFeatureGroup(newHeadingInput.trim());
                          setNewHeadingInput("");
                        }
                      }}
                      className="bg-[#FFE600] hover:bg-yellow-300 text-black font-bold text-xs uppercase px-4 rounded-none cursor-pointer"
                    >
                      + Add Heading
                    </Button>
                  </div>
                </div>

                {/* Feature Groups List */}
                <div className="space-y-4">
                  {carFormData.featureGroups.map((group, gIdx) => {
                    const rawInput = group.newPointInput || "";
                    const detectedPoints = parseBulkFeaturePoints(rawInput);
                    const lineCount = rawInput ? rawInput.split(/\r?\n/).length : 1;

                    return (
                      <div key={gIdx} className="bg-neutral-900 border border-neutral-800 p-4 space-y-3">
                        {/* Heading Row */}
                        <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
                          <span className="text-xs text-[#FFE600] font-bold">Category:</span>
                          <input
                            type="text"
                            value={group.heading}
                            onChange={(e) => handleUpdateGroupHeading(gIdx, e.target.value)}
                            placeholder="Category Heading Name"
                            className="flex-1 px-2.5 py-1 bg-neutral-950 border border-neutral-800 text-white text-xs font-black focus:border-[#FFE600] focus:outline-none"
                          />
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-neutral-950 border border-neutral-800 text-neutral-400 shrink-0">
                            {group.points.length} {group.points.length === 1 ? "feature" : "features"}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFeatureGroup(gIdx)}
                            className="text-neutral-500 hover:text-rose-400 p-1 transition-colors cursor-pointer"
                            title="Remove this entire category"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Display existing points with yellow arrow */}
                        {group.points.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {group.points.map((pt, pIdx) => (
                              <span
                                key={pIdx}
                                className="px-2.5 py-1 bg-neutral-950 border border-neutral-800 text-neutral-200 text-xs flex items-center gap-1.5"
                              >
                                <span className="text-[#FFE600] font-black text-xs">➜</span>
                                <span>{pt}</span>
                                <button
                                  type="button"
                                  onClick={() => handleRemovePointFromGroup(gIdx, pIdx)}
                                  className="text-neutral-400 hover:text-rose-400 font-bold ml-1.5 cursor-pointer"
                                >
                                  &times;
                                </button>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-neutral-500 italic">No bullet points added under this heading yet.</p>
                        )}

                        {/* Smart Single / Bulk Paste Point Input */}
                        <div className="space-y-2 pt-1">
                          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-start">
                            <textarea
                              rows={Math.min(Math.max(lineCount, 2), 6)}
                              value={rawInput}
                              onChange={(e) => handleUpdateGroupInput(gIdx, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  handleAddPointToGroup(gIdx);
                                }
                              }}
                              placeholder={`Type a single feature OR paste bulk features under "${group.heading}" (one per line, bullets • - *, or numbered), then press Enter...`}
                              className="flex-1 px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs focus:border-[#FFE600] focus:outline-none resize-y leading-relaxed"
                            />
                            <Button
                              type="button"
                              onClick={() => handleAddPointToGroup(gIdx)}
                              variant="outline"
                              className="border-neutral-700 hover:bg-neutral-800 text-white text-xs px-3 py-2 rounded-none cursor-pointer shrink-0 h-auto"
                            >
                              {detectedPoints.length > 1 ? `+ Add ${detectedPoints.length} Features` : "+ Add Point"}
                            </Button>
                          </div>

                          {/* Live Auto-Detection Bar */}
                          {rawInput.trim().length > 0 && (
                            <div className="bg-neutral-950/90 border border-neutral-800 px-3 py-2 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-[#FFE600] flex items-center gap-1.5">
                                  <span>
                                    ✓ {detectedPoints.length} {detectedPoints.length === 1 ? "feature" : "features"} detected
                                  </span>
                                  <span className="text-neutral-400 font-normal">
                                    — Press <kbd className="px-1 py-0.5 bg-neutral-900 border border-neutral-700 text-neutral-200 text-[10px]">Enter</kbd> to add
                                  </span>
                                </span>

                                {detectedPoints.length === 1 && rawInput.includes(",") && (
                                  <button
                                    type="button"
                                    onClick={() => handleSplitGroupInputByComma(gIdx)}
                                    className="text-[10px] font-bold uppercase px-2 py-0.5 bg-neutral-900 border border-[#FFE600]/50 text-[#FFE600] hover:bg-[#FFE600] hover:text-black transition-colors cursor-pointer"
                                  >
                                    Split by comma (,)
                                  </button>
                                )}
                              </div>

                              {detectedPoints.length > 1 && (
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                  {detectedPoints.slice(0, 12).map((dp, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-0.5 bg-neutral-900 border border-dashed border-neutral-700 text-neutral-300 text-[10px] flex items-center gap-1"
                                    >
                                      <span className="text-[#FFE600]">➜</span>
                                      <span>{dp}</span>
                                    </span>
                                  ))}
                                  {detectedPoints.length > 12 && (
                                    <span className="px-2 py-0.5 text-neutral-400 text-[10px] font-bold">
                                      +{detectedPoints.length - 12} more
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCarModalOpen(false)}
                  className="border-neutral-800 text-neutral-300 hover:text-white rounded-none"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSavingCar || isLoadingEditImages}
                  className="bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black uppercase text-xs px-6 rounded-none cursor-pointer disabled:opacity-50"
                >
                  {isLoadingEditImages
                    ? "Loading Images..."
                    : isSavingCar
                    ? "Saving Vehicle..."
                    : isEditingCar
                    ? "Update Vehicle"
                    : "Create Vehicle"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: ADD / EDIT CATEGORY MODAL                        */}
      {/* Simplified: Category Name, Top CTA Image, Cars Count       */}
      {/* ========================================================= */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
          <div className="bg-[#12141e] border border-neutral-800 rounded-none w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-white">
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-[#0b0c12]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-none bg-[#FFE600] text-black flex items-center justify-center font-bold">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white uppercase font-poster text-sm">
                    {isEditingCategory ? `Edit Category: ${categoryFormData.name}` : "Create New Category"}
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Set category name, top CTA section image banner & number of cars
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-neutral-400 hover:text-white p-1 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              {categorySaveMessage && (
                <div
                  className={`p-3 border text-xs font-bold ${
                    categorySaveMessage.type === "success"
                      ? "bg-emerald-950/80 border-emerald-800 text-emerald-300"
                      : "bg-rose-950/80 border-rose-800 text-rose-300"
                  }`}
                >
                  {categorySaveMessage.text}
                </div>
              )}

              {/* 1. Category Name */}
              <div>
                <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Category Name</label>
                <input
                  type="text"
                  required
                  value={categoryFormData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
                    setCategoryFormData({
                      ...categoryFormData,
                      name,
                      slug: isEditingCategory ? categoryFormData.slug : slug
                    });
                  }}
                  placeholder="e.g. Rent Supercars"
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                />
              </div>

              {/* 2. Category Car Image (Homepage Par Dikhane Ke Liye) */}
              <div className="p-4 bg-neutral-900 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-white font-bold uppercase text-xs flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-[#FFE600]" /> 2. Category Car Image (Home Page &amp; Cards)
                  </label>
                  <span className="text-[10px] text-neutral-400">
                    Transparent / Cutout car shown on Homepage Categories grid
                  </span>
                </div>

                {/* Preview Box */}
                <div className="w-full h-28 bg-[#0b0c12] border border-neutral-800 flex items-center justify-center relative overflow-hidden p-2">
                  {categoryFormData.image ? (
                    <img
                      src={categoryFormData.image}
                      alt="Category Car Preview"
                      className="h-full w-auto max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-neutral-500 text-xs">No category image uploaded yet</span>
                  )}
                </div>

                {/* Upload or URL */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex items-center justify-center gap-2 px-3 py-2 bg-[#FFE600] text-black font-bold text-xs uppercase cursor-pointer shrink-0 hover:bg-yellow-300">
                    <Upload className="w-3.5 h-3.5" /> Upload Car Image
                    <input type="file" accept="image/*" className="hidden" onChange={handleCategoryImageUpload} />
                  </label>
                  <input
                    type="url"
                    value={categoryFormData.image}
                    onChange={(e) =>
                      setCategoryFormData({
                        ...categoryFormData,
                        image: e.target.value
                      })
                    }
                    placeholder="Or paste car image URL (https://...)"
                    className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs"
                  />
                </div>
              </div>

              {/* 3. Top CTA Section Banner Image (Category Page Open Karne Par Top Banner) */}
              <div className="p-4 bg-neutral-900 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-white font-bold uppercase text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#FFE600]" /> 3. Top CTA Section Image (Category Page Top Banner)
                  </label>
                  <span className="text-[10px] text-neutral-400">
                    Full-width image banner shown when this category is opened
                  </span>
                </div>

                {/* Banner Preview Box */}
                <div className="w-full h-36 bg-[#0b0c12] border border-neutral-800 flex items-center justify-center relative overflow-hidden">
                  {categoryFormData.topCtaImage ? (
                    <img
                      src={categoryFormData.topCtaImage}
                      alt="Category Top CTA Banner Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-neutral-500 text-xs">No top CTA banner image uploaded yet</span>
                  )}
                </div>

                {/* Upload or URL */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex items-center justify-center gap-2 px-3 py-2 bg-[#FFE600] text-black font-bold text-xs uppercase cursor-pointer shrink-0 hover:bg-yellow-300">
                    <Upload className="w-3.5 h-3.5" /> Upload Top CTA Banner
                    <input type="file" accept="image/*" className="hidden" onChange={handleCategoryTopCtaUpload} />
                  </label>
                  <input
                    type="url"
                    value={categoryFormData.topCtaImage}
                    onChange={(e) =>
                      setCategoryFormData({
                        ...categoryFormData,
                        topCtaImage: e.target.value
                      })
                    }
                    placeholder="Or paste Top CTA banner image URL (https://...)"
                    className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs"
                  />
                </div>
              </div>

              {/* 4. Select Cars in This Category */}
              <div className="p-4 bg-neutral-900 border border-neutral-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-white font-bold uppercase text-xs flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5 text-[#FFE600]" /> 4. Select Cars for this Category
                    </label>
                    <span className="text-[10px] text-neutral-400">
                      Tick vehicles to automatically include them in this category (live count updates automatically)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-[#FFE600]/15 border border-[#FFE600]/50 text-[#FFE600] text-[10px] font-black uppercase">
                      {categoryFormData.selectedCarIds.length} Selected
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const allIds = cars.map((c) => c.id);
                        setCategoryFormData((prev) => ({
                          ...prev,
                          selectedCarIds: allIds,
                          carsCount: String(allIds.length),
                        }));
                      }}
                      className="px-2 py-0.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-[10px] font-bold uppercase border border-neutral-700 cursor-pointer"
                    >
                      Select All
                    </button>
                    {categoryFormData.selectedCarIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setCategoryFormData((prev) => ({
                            ...prev,
                            selectedCarIds: [],
                            carsCount: "0",
                          }))
                        }
                        className="px-2 py-0.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] font-bold uppercase border border-neutral-700 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={categoryCarSearch}
                    onChange={(e) => setCategoryCarSearch(e.target.value)}
                    placeholder="Search cars by name or brand..."
                    className="w-full pl-8 pr-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs placeholder:text-neutral-600 focus:outline-none focus:border-[#FFE600]"
                  />
                </div>

                <div className="max-h-56 overflow-y-auto divide-y divide-neutral-800/80 border border-neutral-800 bg-[#0b0c12]">
                  {(() => {
                    const q = categoryCarSearch.trim().toLowerCase();
                    const visibleCars = q
                      ? cars.filter(
                          (c) =>
                            c.name.toLowerCase().includes(q) ||
                            (c.brand || "").toLowerCase().includes(q)
                        )
                      : cars;
                    if (visibleCars.length === 0) {
                      return (
                        <div className="p-4 text-center text-neutral-500 text-xs">
                          No matching vehicles found in fleet.
                        </div>
                      );
                    }
                    return visibleCars.map((car) => {
                      const isChecked = categoryFormData.selectedCarIds.includes(car.id);
                      const thumb = Array.isArray(car.images) && car.images[0] ? car.images[0] : "";
                      return (
                        <label
                          key={car.id}
                          className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors ${
                            isChecked ? "bg-[#FFE600]/10" : "hover:bg-neutral-900/70"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleCarForCategory(car.id)}
                            className="w-4 h-4 accent-[#FFE600] shrink-0 cursor-pointer"
                          />
                          <div className="w-12 h-8 bg-black border border-neutral-800 flex items-center justify-center shrink-0 overflow-hidden p-0.5">
                            {thumb ? (
                              <img src={thumb} alt={car.name} className="w-full h-full object-contain" />
                            ) : (
                              <Car className="w-4 h-4 text-neutral-600" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-white truncate">{car.name}</div>
                            <div className="text-[10px] text-neutral-400 truncate">
                              {car.brand} • AED {car.dailyRate?.toLocaleString()}/day
                            </div>
                          </div>
                        </label>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="border-neutral-800 text-neutral-300 hover:text-white rounded-none"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSavingCategory}
                  className="bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black uppercase text-xs px-6 rounded-none cursor-pointer"
                >
                  {isSavingCategory ? "Saving..." : isEditingCategory ? "Update Category" : "Create Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: ADD / EDIT BRAND MODAL                           */}
      {/* Simplified: Brand Name, Brand Logo, Cars Count            */}
      {/* ========================================================= */}
      {isBrandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto font-sans">
          <div className="bg-[#12141e] border border-neutral-800 rounded-none w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-white">
            <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-[#0b0c12]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-none bg-[#FFE600] text-black flex items-center justify-center font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white uppercase font-poster text-sm">
                    {isEditingBrand ? `Edit Brand: ${brandFormData.name}` : "Create New Luxury Brand"}
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Set brand name, brand logo/image & number of cars in this brand
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBrandModalOpen(false)}
                className="text-neutral-400 hover:text-white p-1 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveBrand} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              {brandSaveMessage && (
                <div
                  className={`p-3 border text-xs font-bold ${
                    brandSaveMessage.type === "success"
                      ? "bg-emerald-950/80 border-emerald-800 text-emerald-300"
                      : "bg-rose-950/80 border-rose-800 text-rose-300"
                  }`}
                >
                  {brandSaveMessage.text}
                </div>
              )}

              {/* 1. Brand Name */}
              <div>
                <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">Brand Name</label>
                <input
                  type="text"
                  required
                  value={brandFormData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
                    setBrandFormData({
                      ...brandFormData,
                      name,
                      slug: isEditingBrand ? brandFormData.slug : slug
                    });
                  }}
                  placeholder="e.g. Bugatti"
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                />
              </div>

              {/* 2. Brand Logo / Image */}
              <div className="p-4 bg-neutral-900 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-white font-bold uppercase text-xs">
                    Brand Logo / Image
                  </label>
                  <span className="text-[10px] text-neutral-400">
                    Logo or showcase image for brand showroom
                  </span>
                </div>

                <div className="w-full h-32 bg-[#0b0c12] border border-neutral-800 flex items-center justify-center overflow-hidden">
                  {brandFormData.image ? (
                    <img
                      src={brandFormData.image}
                      alt="Brand Logo Preview"
                      className="max-h-full max-w-full object-contain p-2"
                    />
                  ) : (
                    <span className="text-neutral-500 text-xs">No brand logo uploaded yet</span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex items-center justify-center gap-2 px-3 py-2 bg-[#FFE600] text-black font-bold text-xs uppercase cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload Logo
                    <input type="file" accept="image/*" className="hidden" onChange={handleBrandDeviceUpload} />
                  </label>
                  <input
                    type="url"
                    value={brandFormData.image}
                    onChange={(e) => setBrandFormData({ ...brandFormData, image: e.target.value })}
                    placeholder="Or paste brand logo/image URL..."
                    className="flex-1 px-3 py-1.5 bg-neutral-950 border border-neutral-800 text-white text-xs"
                  />
                </div>
              </div>

              {/* 3. Number of Cars in this Brand */}
              <div>
                <label className="block text-neutral-300 mb-1 font-bold uppercase text-[11px]">
                  How Many Cars in this Brand
                </label>
                <input
                  type="text"
                  value={brandFormData.carsCount}
                  onChange={(e) => setBrandFormData({ ...brandFormData, carsCount: e.target.value })}
                  placeholder="e.g. 28 or 28 Cars"
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-[#FFE600]"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsBrandModalOpen(false)}
                  className="border-neutral-800 text-neutral-300 hover:text-white rounded-none"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSavingBrand}
                  className="bg-[#FFE600] hover:bg-[#ffe81a] text-black font-black uppercase text-xs px-6 rounded-none cursor-pointer"
                >
                  {isSavingBrand ? "Saving..." : isEditingBrand ? "Update Brand" : "Create Brand"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Flash Deal Timing Modal */}
      {flashModalCar && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0f1118] border border-neutral-800 shadow-2xl rounded-none p-6 text-white space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-[#FFE600]">
                  <Zap className="w-4 h-4 fill-[#FFE600]" /> Activate Flash Deal
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">{flashModalCar.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setFlashModalCar(null)}
                className="text-neutral-400 hover:text-white text-xs font-bold uppercase px-2 py-1 border border-neutral-800 cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleConfirmFlashModal} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1.5">
                  Deal Duration (Hours — Auto-closes after time ends)
                </label>
                <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                  {[6, 12, 24, 48, 72].map((hr) => (
                    <button
                      key={hr}
                      type="button"
                      onClick={() => setFlashModalHours(hr)}
                      className={`px-2.5 py-1 text-[11px] font-black uppercase border cursor-pointer ${
                        flashModalHours === hr
                          ? "bg-[#FFE600] text-black border-[#FFE600]"
                          : "bg-neutral-900 text-neutral-300 border-neutral-800 hover:text-white"
                      }`}
                    >
                      {hr} Hours
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={1}
                  max={720}
                  required
                  value={flashModalHours}
                  onChange={(e) => setFlashModalHours(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Discount (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={flashModalDiscount}
                    onChange={(e) => {
                      if (e.target.value === "") {
                        setFlashModalDiscount("");
                        setFlashModalDealPrice("");
                        return;
                      }
                      const pct = Math.max(0, Number(e.target.value));
                      setFlashModalDiscount(pct);
                      setFlashModalDealPrice(Math.round(flashModalCar.dailyRate * (1 - pct / 100)));
                      setFlashModalBadge(`${pct}% FLASH SALE`);
                    }}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Deal Price (AED)</label>
                  <input
                    type="number"
                    min={0}
                    value={flashModalDealPrice}
                    onChange={(e) => setFlashModalDealPrice(parsePriceInput(e.target.value))}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-bold uppercase text-[10px] mb-1">Badge Text</label>
                <input
                  type="text"
                  value={flashModalBadge}
                  onChange={(e) => setFlashModalBadge(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 text-white"
                />
              </div>

              <div className="p-3 bg-neutral-950 border border-neutral-800 space-y-2">
                <label className="block text-[#FFE600] font-bold uppercase text-[10px]">
                  Home Page Flash Deals Heading
                </label>
                <input
                  type="text"
                  value={flashHeadingInput}
                  onChange={(e) => setFlashHeadingInput(e.target.value)}
                  placeholder="e.g. SUPERCAR FLASH SALE"
                  className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 text-white text-xs font-bold"
                />
                <input
                  type="text"
                  value={flashSubheadingInput}
                  onChange={(e) => setFlashSubheadingInput(e.target.value)}
                  placeholder="Subheading (optional)"
                  className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 text-white text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setFlashModalCar(null)}
                  className="px-4 py-2 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white font-bold uppercase text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingFlashModal}
                  className="px-5 py-2 bg-[#FFE600] hover:bg-yellow-300 text-black font-black uppercase text-xs cursor-pointer"
                >
                  {isSavingFlashModal ? "Saving..." : `Start ${flashModalHours}h Flash Deal`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardPage;
