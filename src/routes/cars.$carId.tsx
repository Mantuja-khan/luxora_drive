import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import {
  ChristmasCardImageOverlay,
  ChristmasTitleBadge,
  ChristmasCardBottomDecor,
} from "@/components/ChristmasCardDecorations";
import { CarEnquiryModal, type EnquiryCarSummary } from "@/components/layout/CarEnquiryModal";
import {
  CURRENCIES,
  type CurrencyCode,
  type CurrencyConfig,
  useSyncedCurrency,
  computeWeeklyDiscount,
  computeMonthlyDiscount,
} from "@/lib/price-filter";
import { isFlashDealActiveNow, getFlashRemainingSeconds, formatFlashHoursTimer } from "@/lib/flash-sale";
import { createFileRoute, Link, useParams, useNavigate } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  Phone,
  MessageCircle,
  Shield,
  Zap,
  Gauge,
  Calendar,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Share2,
  Heart,
  CheckCircle2,
  Award,
  Clock,
  Play,
  Users,
  Briefcase,
  Car,
  Settings2,
  RotateCcw,
  Truck,
  Lock,
  X,
  DoorClosed,
  Check,
  Menu,
  ShieldCheck,
  CalendarCheck,
  Wallet,
  Info,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { getCarById, getRelatedCars, getCarCategories, carMatchesCategory, categoryNameToSlug, type ProductCar, getCarFeatureGroups, docToProductCar } from "@/data/cars";
import { getCarsServerFn, getCarByIdServerFn, getCachedCarsSync, hasFullCarByIdSync, hasFullCarsInMemorySync } from "@/lib/cars-api";
import { useDragSlider } from "@/lib/drag-slider";
import { buildCarDetailsWhatsAppUrl } from "@/lib/whatsapp";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";
import herovideo from "@/assets/herovideo.mp4";

export const Route = createFileRoute("/cars/$carId")({
  head: ({ params }) => {
    const car = getCarById(params.carId);
    const title = car ? `${car.name} Rental Dubai | Luxora Drive` : "Luxury Car Rental Dubai | Luxora Drive";
    return {
      meta: [
        { title },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content: car
            ? `Rent the ${car.name} in Dubai. Best daily and monthly rates with instant delivery and zero hassle.`
            : "Luxora Drive Luxury Rental",
        },
      ],
    };
  },
  component: CarDetailPage,
});

const currencies: CurrencyConfig[] = CURRENCIES;
const categoryDropdownCol1 = [
  "Rent Supercars",
  "Rent Luxury",
  "Rent SUV",
  "Rent 7 Seater",
  "Weekly Car Rental",
  "Long Term Car Rental",
  "Airport Car Rental",
  "Rent Electric",
  "Rent Convertible",
  "Wedding Car Rental",
  "Lease To Own",
];

const categoryDropdownCol2 = [
  "Rent Monthly",
  "Rent Sports",
  "Rent Modified",
  "Rent Economy Car",
  "Daily Car Rental",
  "Rent Muscle Car",
  "Business Car Rental",
  "Luxury Van Rental",
  "Car With Driver",
  "Patrol Experts",
];

const allCarBrands = [
  { id: "nissan", name: "NISSAN", count: "54 CARS" },
  { id: "mercedes", name: "MERCEDES", count: "60 CARS" },
  { id: "lamborghini", name: "LAMBORGHINI", count: "28 CARS" },
  { id: "porsche", name: "PORSCHE", count: "7 CARS" },
  { id: "rolls-royce", name: "ROLLS ROYCE", count: "15 CARS" },
  { id: "ferrari", name: "FERRARI", count: "8 CARS" },
  { id: "mclaren", name: "MCLAREN", count: "3 CARS" },
  { id: "bmw", name: "BMW", count: "25 CARS" },
  { id: "audi", name: "AUDI", count: "23 CARS" },
  { id: "range-rover", name: "RANGE ROVER", count: "34 CARS" },
  { id: "bentley", name: "BENTLEY", count: "8 CARS" },
  { id: "cadillac", name: "CADILLAC", count: "3 CARS" },
  { id: "chevrolet", name: "CHEVROLET", count: "30 CARS" },
  { id: "ford", name: "FORD", count: "22 CARS" },
  { id: "dodge", name: "DODGE", count: "17 CARS" },
  { id: "corvette", name: "CORVETTE", count: "5 CARS" },
];

const dubaiLocations = [
  { id: "al-barsha", name: "Al Barsha", subtitle: "Hub near Mall of the Emirates" },
];

function CarDetailPage() {
  const params = useParams({ from: "/cars/$carId" });
  const navigate = useNavigate();
  const carId = params.carId;
  const { getDragProps: getHeroDragProps, getImageStyle: getHeroImageStyle, consumeSuppressedClick: consumeHeroSuppressedClick } = useDragSlider(25);
  const { getDragProps: getLightboxDragProps, getImageStyle: getLightboxImageStyle } = useDragSlider(25);
  const { getDragProps: getRelDragProps, getImageStyle: getRelImageStyle, consumeSuppressedClick: consumeRelSuppressedClick } = useDragSlider(25);

  // Retrieve car by ID (instant 0ms from full in-memory cache; shows skeleton while fetching full details/images)
  const initialCar = useMemo(() => (hasFullCarByIdSync(carId) ? getCarById(carId) : undefined), [carId]);
  const [car, setCar] = useState<ProductCar | undefined>(initialCar);
  const [isSearchingServer, setIsSearchingServer] = useState(!hasFullCarByIdSync(carId));
  const [allFleetCars, setAllFleetCars] = useState<ProductCar[]>(() => {
    const cached = hasFullCarsInMemorySync() ? getCachedCarsSync() : null;
    return cached && cached.length > 0 ? cached.map(docToProductCar) : [];
  });

  useEffect(() => {
    let isMounted = true;
    const hasFull = hasFullCarByIdSync(carId);
    const local = hasFull ? getCarById(carId) : undefined;
    if (local) {
      setCar(local);
      setIsSearchingServer(false);
    } else {
      setCar(undefined);
      setIsSearchingServer(true);
    }

    // Immediate related cars pool from full cache if available
    if (hasFullCarsInMemorySync()) {
      const cachedList = getCachedCarsSync();
      if (cachedList && cachedList.length > 0) {
        setAllFleetCars(cachedList.map(docToProductCar));
      }
    }

    let fullCarLoaded = false;

    // Fast single-car fetch first (downloads ALL gallery images for this 1 car)
    getCarByIdServerFn({ data: { id: carId, forceRefresh: !hasFull } })
      .then((singleDoc) => {
        if (!isMounted) return;
        if (singleDoc) {
          fullCarLoaded = true;
          setCar(docToProductCar(singleDoc));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsSearchingServer(false);
      });

    // Hydrate/sync fast fleet list in background for related cars matching
    getCarsServerFn({ data: { slim: true } })
      .then((serverCars) => {
        if (!isMounted || !serverCars || serverCars.length === 0) return;
        if (!fullCarLoaded) {
          const found = serverCars.find(
            (c) => c.id === carId || c.id?.toLowerCase() === carId?.toLowerCase()
          );
          if (found) {
            setCar((prev) =>
              prev && prev.images && prev.images.length > (found.images?.length || 0)
                ? prev
                : docToProductCar(found)
            );
          }
        }

        setAllFleetCars((prev) => {
          const prevMap = new Map(prev.map((p) => [p.id.toLowerCase(), p]));
          return serverCars.map((sc) => {
            const existing = sc.id ? prevMap.get(sc.id.toLowerCase()) : undefined;
            const converted = docToProductCar(sc);
            if (existing && existing.images.length > converted.images.length) {
              return { ...converted, images: existing.images };
            }
            return converted;
          });
        });
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [carId]);

  // Show ONLY cars sharing at least one selected category with the currently open vehicle
  const relatedCars = useMemo(() => {
    if (!car) return [];
    const currentCats = getCarCategories(car);
    if (currentCats.length === 0) return [];
    const currentIdLower = (car.id || carId || "").toLowerCase();

    return allFleetCars
      .filter((other) => {
        const oId = (other.id || "").toLowerCase();
        if (oId === currentIdLower) return false;
        return currentCats.some((cat) => carMatchesCategory(other, categoryNameToSlug(cat), cat));
      })
      .slice(0, 3);
  }, [car, carId, allFleetCars]);

  // Real-time 1s clock for Flash Deal countdown & auto-expiry
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Flash Deal Status: ONLY active if marked active AND not expired (`endsAt`)
  const isFlash = useMemo(() => {
    if (!car) return false;
    return isFlashDealActiveNow(
      car.flashSale ?? { active: Boolean((car as any).isFlashSale) },
      nowTick
    );
  }, [car, nowTick]);

  const mainFlashRemSec = useMemo(
    () => (isFlash ? getFlashRemainingSeconds(car?.flashSale?.endsAt, nowTick) : null),
    [isFlash, car?.flashSale?.endsAt, nowTick]
  );

  const flashTagText = useMemo(() => {
    if (!car) return "FLASH DEAL";
    return (
      car.flashSale?.badgeText ||
      (car as any).flashSaleBadge ||
      (car.flashSale?.discountPercent ? `SAVE ${car.flashSale.discountPercent}% FLASH DEAL` : "FLASH DEAL SPECIAL")
    );
  }, [car]);

  // Grouped Features with Category Headings and Points
  const featureGroups = useMemo(() => {
    if (!car) return [];
    return getCarFeatureGroups(car);
  }, [car]);

  // Vehicle Specifications (from Admin customSpecs, falling back to structured Make/Type/Door/Passengers/Gear/Luggages)
  const displaySpecs = useMemo(() => {
    if (!car) return [];
    const custom = Array.isArray(car.customSpecs)
      ? car.customSpecs.filter((s) => s?.label?.trim() && s?.value?.trim())
      : [];
    if (custom.length > 0) {
      return custom;
    }
    const baseSpecs = [
      { label: "Make", value: car.brand || "" },
      {
        label: "Car Type",
        value:
          car.category?.replace(/^Rent\s+/i, "") ||
          car.practicalSpecs?.carType ||
          "",
      },
      {
        label: "Door",
        value: `${car.practicalSpecs?.doors || 2} Doors`,
      },
      {
        label: "Passengers",
        value: `${car.practicalSpecs?.passengers || 2}`,
      },
      {
        label: "Gear",
        value: car.specs?.gear || car.practicalSpecs?.gear || "Auto",
      },
      {
        label: "Luggages",
        value: `${car.practicalSpecs?.luggages || 2}`,
      },
    ];
    if (car.specs?.engine) baseSpecs.push({ label: "Engine", value: car.specs.engine });
    if (car.specs?.power) baseSpecs.push({ label: "Power", value: car.specs.power });
    if (car.specs?.speed) baseSpecs.push({ label: "Top Speed", value: car.specs.speed });
    if (car.specs?.accel) baseSpecs.push({ label: "0-100 km/h", value: car.specs.accel });
    return baseSpecs.filter((s) => s.value.trim().length > 0);
  }, [car]);

  const renderSpecIcon = (label: string) => {
    const key = label.toLowerCase();
    if (key.includes("make") || key.includes("brand")) {
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-11 sm:h-11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 29h14.5c2 0 4-.8 5.2-2.2l1.8-2.1a1.6 1.6 0 0 0-2.4-2.1l-2.6 2.2H17a1.5 1.5 0 0 1 0-3h4.5a1.5 1.5 0 0 0 0-3h-8.2c-1.8 0-3.4.9-4.3 2.4L6.5 25.5" fill="#FFE600" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.5 17.5h15l1.5 4h-18l1.5-4Z" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M16 14h9l2 3.5h-13L16 14Z" fill="#FFE600" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="15.5" cy="21.5" r="2" fill="#FFE600" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="26.5" cy="21.5" r="2" fill="#FFE600" stroke="#ffffff" strokeWidth="1.4" />
          <circle cx="10.5" cy="11.5" r="2.2" fill="none" stroke="#ffffff" strokeWidth="1.4" />
          <path d="M10.5 13.7v4.3M10.5 16.5h2" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    }
    if (key.includes("type") || key.includes("body")) {
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-11 sm:h-11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M9.5 19.5 13 13.5h14l3.5 6" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="7" y="19" width="26" height="8.5" rx="2.5" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.6" />
          <path d="M7.5 27.5v2.5a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-2.5M27.5 27.5v2.5a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-2.5" stroke="#ffffff" strokeWidth="1.6" />
          <path d="M9.5 22.5h4.5v2H9.5zM26 22.5h4.5v2H26z" fill="#FFE600" stroke="#ffffff" strokeWidth="1.1" />
          <path d="M16 24.5h8" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    }
    if (key.includes("door")) {
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-11 sm:h-11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M11 20.5 20.5 11H30v17.5a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2v-8Z" fill="#FFE600" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M13 19.5 21 12.5h7v7H13Z" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M23.5 22.5h3" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="8.5" y="18" width="3.5" height="2.5" rx="0.8" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.4" />
        </svg>
      );
    }
    if (key.includes("passenger") || key.includes("seat")) {
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-11 sm:h-11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M15.5 11.5h9l-1-3h-7l-1 3Z" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="20" cy="14.5" r="3.2" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M11.5 29c0-4.2 3.8-7.5 8.5-7.5s8.5 3.3 8.5 7.5" fill="#FFE600" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="20" cy="27.5" r="4.5" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M16 27.5h8M20 27.5v4" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="14.5" cy="26.5" r="1.8" fill="#FFE600" stroke="#ffffff" strokeWidth="1.2" />
          <circle cx="25.5" cy="26.5" r="1.8" fill="#FFE600" stroke="#ffffff" strokeWidth="1.2" />
        </svg>
      );
    }
    if (key.includes("gear") || key.includes("trans")) {
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-11 sm:h-11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="9" y="14" width="22" height="17" rx="3" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.6" />
          <path d="M14.5 18.5v8M20 18.5v8M25.5 18.5v8M14.5 22.5h11" stroke="#FFE600" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M20 14v8.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="20" cy="11" r="3" fill="#FFE600" stroke="#ffffff" strokeWidth="1.5" />
        </svg>
      );
    }
    if (key.includes("luggage") || key.includes("bag") || key.includes("boot") || key.includes("trunk")) {
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-11 sm:h-11" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 13v-2.5a1.5 1.5 0 0 1 1.5-1.5h5a1.5 1.5 0 0 1 1.5 1.5V13" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="9" y="13" width="22" height="16" rx="2.5" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.6" />
          <path d="M15 13v16M25 13v16" stroke="#ffffff" strokeWidth="1.3" />
          <path d="M18.5 18.5 23 23l-3 3-4.5-4.5 3-3Z" fill="#FFE600" stroke="#ffffff" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="12.5" cy="30.5" r="1.2" fill="#ffffff" />
          <circle cx="27.5" cy="30.5" r="1.2" fill="#ffffff" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 40 40" className="w-9 h-9 sm:w-11 sm:h-11" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="21" r="10.5" fill="#0a0c14" stroke="#ffffff" strokeWidth="1.6" />
        <path d="M13 25a8.5 8.5 0 1 1 14 0" stroke="#FFE600" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M20 21l4.5-4.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="20" cy="21" r="2" fill="#FFE600" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    );
  };

  // Gallery state
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Fullscreen Popup Lightbox Modal + Zoom/Pan state
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const [lightboxPan, setLightboxPan] = useState({ x: 0, y: 0 });
  const [isLightboxGestureActive, setIsLightboxGestureActive] = useState(false);
  const lightboxContainerRef = useRef<HTMLDivElement | null>(null);
  const lightboxPanRef = useRef<{
    mode: "mouse" | "touch";
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const lightboxPinchRef = useRef<{
    startDist: number;
    startZoom: number;
  } | null>(null);
  const lightboxLastTapRef = useRef<number>(0);

  // Video Modal
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  // Navigation Dropdown states (Exact same as home page)
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency();
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isLocationsDropdownOpen, setIsLocationsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Selected Rental Duration Plan: 'daily' | 'weekly' | 'monthly'
  const [selectedPlan, setSelectedPlan] = useState<"daily" | "weekly" | "monthly">("daily");

  // Booking Modal State (shared across main Inquire Now & Related Cars)
  const [enquiryCar, setEnquiryCar] = useState<EnquiryCarSummary | null>(null);

  // Related cards multi-image slider index map (same as home page product cards)
  const [relatedCardImageIndices, setRelatedCardImageIndices] = useState<Record<string, number>>({});

  // Scroll to top on car change & update document title
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setActiveImageIndex(0);
      setSelectedPlan("daily");
      if (car?.name) {
        document.title = `${car.name} Rental Dubai | Luxora Drive`;
      }
    }
  }, [carId, car?.name]);

  // Currency Formatter
  const currentCurrencyConfig = useMemo(
    () => currencies.find((c) => c.code === selectedCurrency) ?? currencies[0]!,
    [selectedCurrency]
  );

  const formatCurrency = useCallback(
    (amountInAed: number): string => {
      const converted = Math.round(amountInAed * currentCurrencyConfig.rate);
      if (selectedCurrency === "AED") {
        return `AED ${amountInAed.toLocaleString()}`;
      }
      return `${currentCurrencyConfig.symbol}${converted.toLocaleString()}`;
    },
    [currentCurrencyConfig, selectedCurrency]
  );

  const clampLightboxPan = useCallback((x: number, y: number, zoom: number) => {
    if (zoom <= 1) return { x: 0, y: 0 };
    const rect = lightboxContainerRef.current?.getBoundingClientRect();
    const cw = rect?.width || (typeof window !== "undefined" ? window.innerWidth : 400);
    const ch = rect?.height || (typeof window !== "undefined" ? window.innerHeight : 400);
    const maxX = Math.max(40, Math.round((cw * (zoom - 1)) / 2 + 24));
    const maxY = Math.max(40, Math.round((ch * (zoom - 1)) / 2 + 24));
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const applyLightboxZoom = useCallback(
    (nextZoom: number) => {
      const clampedZoom = Math.min(3.5, Math.max(1, Math.round(nextZoom * 100) / 100));
      setLightboxZoom(clampedZoom);
      if (clampedZoom <= 1) {
        setLightboxPan({ x: 0, y: 0 });
      } else {
        setLightboxPan((prev) => clampLightboxPan(prev.x, prev.y, clampedZoom));
      }
    },
    [clampLightboxPan]
  );

  // Reset Lightbox zoom/pan whenever active photo changes or modal opens/closes
  useEffect(() => {
    setLightboxZoom(1);
    setLightboxPan({ x: 0, y: 0 });
    lightboxPanRef.current = null;
    lightboxPinchRef.current = null;
    setIsLightboxGestureActive(false);
  }, [lightboxIndex, isLightboxOpen]);

  // Global mouse move/up for panning while zoomed in
  useEffect(() => {
    if (!isLightboxOpen || typeof window === "undefined") return;
    const handleWinMove = (e: MouseEvent) => {
      const panSession = lightboxPanRef.current;
      if (!panSession || panSession.mode !== "mouse") return;
      const dx = e.clientX - panSession.startX;
      const dy = e.clientY - panSession.startY;
      setLightboxPan(clampLightboxPan(panSession.originX + dx, panSession.originY + dy, lightboxZoom));
    };
    const handleWinUp = () => {
      if (lightboxPanRef.current?.mode === "mouse") {
        lightboxPanRef.current = null;
        setIsLightboxGestureActive(false);
      }
    };
    window.addEventListener("mousemove", handleWinMove);
    window.addEventListener("mouseup", handleWinUp);
    window.addEventListener("blur", handleWinUp);
    return () => {
      window.removeEventListener("mousemove", handleWinMove);
      window.removeEventListener("mouseup", handleWinUp);
      window.removeEventListener("blur", handleWinUp);
    };
  }, [isLightboxOpen, lightboxZoom, clampLightboxPan]);

  // Lightbox keyboard navigation & background scroll lock
  useEffect(() => {
    if (!isLightboxOpen) return;
    const prevOverflow = typeof document !== "undefined" ? document.body.style.overflow : "";
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) => (prev > 0 ? prev - 1 : (car?.images.length || 1) - 1));
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev < (car?.images.length || 1) - 1 ? prev + 1 : 0));
      } else if (e.key === "+" || e.key === "=") {
        applyLightboxZoom(lightboxZoom + 0.5);
      } else if (e.key === "-") {
        applyLightboxZoom(lightboxZoom - 0.5);
      } else if (e.key === "0") {
        applyLightboxZoom(1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = prevOverflow;
      }
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen, car?.images.length, lightboxZoom, applyLightboxZoom]);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      if (navigator.share) {
        navigator.share({
          title: car?.name || "Luxora Drive Exotic Car Rental Dubai",
          url: window.location.href,
        }).catch(() => {});
      } else {
        navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    }
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setIsLightboxOpen(true);
  };

  if (isSearchingServer || !car) {
    if (isSearchingServer) {
      return (
        <div className="min-h-screen bg-[#07080b] text-white font-sans flex flex-col">
          <SiteNavbar />

          <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6 sm:py-8 space-y-10 sm:space-y-12">
            {/* Breadcrumb Skeleton */}
            <div className="flex items-center gap-2">
              <div className="h-3 w-12 bg-neutral-800 animate-pulse" />
              <div className="h-3 w-3 bg-neutral-800/60" />
              <div className="h-3 w-24 bg-neutral-800 animate-pulse" />
              <div className="h-3 w-3 bg-neutral-800/60" />
              <div className="h-3 w-36 bg-neutral-700 animate-pulse" />
            </div>

            {/* Product Details Main 12-Col Grid Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-10 items-start">
              {/* Left Column: Main Image + 5 Thumbnails */}
              <div className="lg:col-span-7 xl:col-span-7 space-y-3">
                <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[480px] min-h-[260px] sm:min-h-[340px] bg-[#0c0e17] border border-neutral-800 animate-pulse">
                  <div className="absolute bottom-3 right-3 h-6 w-14 bg-neutral-800" />
                </div>

                <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div
                      key={`detail-thumb-skeleton-${idx}`}
                      className="aspect-video bg-[#10121a] border border-neutral-800 animate-pulse"
                    />
                  ))}
                </div>
              </div>

              {/* Right Column: Title, 3 Pricing Rows, 3 Action Buttons & Description */}
              <div className="lg:col-span-5 xl:col-span-5 space-y-4">
                <div className="space-y-2">
                  <div className="h-3 w-28 bg-neutral-800 animate-pulse" />
                  <div className="h-8 sm:h-10 w-4/5 bg-neutral-700/80 animate-pulse" />
                </div>

                {/* 3-Row Pricing Skeleton */}
                <div className="bg-[#12141f] border border-neutral-800 p-2.5 sm:p-4 space-y-2">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div
                      key={`price-row-skeleton-${idx}`}
                      className="p-2.5 sm:p-3 bg-[#0f1118] border border-neutral-800 flex items-center justify-between"
                    >
                      <div className="h-5 w-20 bg-neutral-800 animate-pulse" />
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-28 bg-neutral-700/80 animate-pulse" />
                        <div className="h-4 w-16 bg-neutral-800 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 Action Buttons Skeleton */}
                <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                  <div className="h-10 bg-[#1E7E34]/30 border border-[#1E7E34]/40 animate-pulse" />
                  <div className="h-10 bg-[#B30006]/30 border border-[#B30006]/40 animate-pulse" />
                  <div className="h-10 bg-[#FFE600]/20 border border-[#FFE600]/30 animate-pulse" />
                </div>

                {/* Description Box Skeleton */}
                <div className="relative p-4 bg-[#0f1118] border border-neutral-800 space-y-2.5">
                  <div className="h-3.5 w-full bg-neutral-800 animate-pulse" />
                  <div className="h-3.5 w-11/12 bg-neutral-800 animate-pulse" />
                  <div className="h-3.5 w-4/5 bg-neutral-800 animate-pulse" />
                  <div className="h-3.5 w-2/3 bg-neutral-800 animate-pulse" />
                  <div className="absolute right-2.5 top-3.5 bottom-3.5 w-1 bg-[#FFE600]/40" />
                </div>
              </div>
            </div>

            {/* Features Section Skeleton */}
            <section className="bg-[#0a0c14] border border-neutral-800 p-6 sm:p-10 lg:p-12 space-y-8">
              <div>
                <div className="h-4 w-24 bg-neutral-800 animate-pulse" />
                <div className="w-10 h-1 bg-[#FFE600]/50 mt-2" />
              </div>
              <div className="space-y-4">
                <div className="h-7 w-44 bg-neutral-800 animate-pulse" />
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-8">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={`feat-skeleton-${idx}`}
                      className="h-4 w-48 bg-neutral-800/80 animate-pulse"
                    />
                  ))}
                </div>
              </div>
            </section>
          </main>

          <SiteFooter />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-[#07080b] text-white flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl font-black mb-3 text-white uppercase font-poster">Vehicle Not Found</h1>
        <p className="text-neutral-400 mb-6 max-w-md text-sm">
          The luxury vehicle you are looking for is currently reserved or unavailable in our Dubai fleet.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#FFE600] text-black font-extrabold px-6 py-3 rounded-none hover:bg-yellow-400 transition-colors shadow-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Fleet Showcase</span>
        </Link>
      </div>
    );
  }

  // Ensure car has valid images array
  const carImages = car.images && car.images.length > 0 ? car.images : [luxoraLogoWhite];

  // 6 distinct gallery slots (matching user reference)
  const galleryItems = [
    carImages[0] || luxoraLogoWhite,
    carImages[1] || carImages[0] || luxoraLogoWhite,
    carImages[2] || carImages[1] || carImages[0] || luxoraLogoWhite,
    carImages[3] || carImages[0] || luxoraLogoWhite,
    carImages[4] || carImages[1] || carImages[0] || luxoraLogoWhite,
    carImages[5] || carImages[2] || carImages[0] || luxoraLogoWhite,
  ];

  // Savings calculations: Daily rate multiplied by 7 (Weekly) and 30 (Monthly) vs configured rates
  const dailySavePct =
    car.originalDailyRate > car.dailyRate
      ? Math.round(((car.originalDailyRate - car.dailyRate) / car.originalDailyRate) * 100)
      : isFlash && car.flashSale?.discountPercent
      ? car.flashSale.discountPercent
      : 0;

  const weeklyComputed = computeWeeklyDiscount(car.dailyRate, car.weeklyRate, car.originalWeeklyRate);
  const weeklyOriginal = weeklyComputed.baseTotal;
  const weeklySavePct = weeklyComputed.discountPercent;

  const monthlyComputed = computeMonthlyDiscount(car.dailyRate, car.monthlyRate, car.originalMonthlyRate);
  const monthlyOriginal = monthlyComputed.baseTotal;
  const monthlySavePct = monthlyComputed.discountPercent;

  const currentRate =
    selectedPlan === "daily"
      ? car.dailyRate
      : selectedPlan === "weekly"
      ? Math.round(car.weeklyRate / 7)
      : Math.round(car.monthlyRate / 30);

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : carImages.length - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev < carImages.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased">
      
      <SiteNavbar selectedCurrency={selectedCurrency} onCurrencyChange={(c) => setSelectedCurrency(c)} />

      {/* =========================================================================
          PRODUCT DETAILS CONTENT: PURE BLACK THEME & ZERO BORDER CURVE (ROUNDED-NONE)
          ========================================================================= */}
      <main className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14 py-3 sm:py-4 space-y-4">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-neutral-400 flex-wrap">
          <Link to="/" className="hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
          <Link to="/" className="hover:text-white transition-colors">
            Dubai Fleet
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
          <Link
            to="/brands/$brandSlug"
            params={{ brandSlug: (car.brand || "").toLowerCase().replace(/[^a-z0-9]+/g, "-") }}
            className="hover:text-[#FFE600] transition-colors"
          >
            {car.brand}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
          <span className="text-[#FFE600] font-medium truncate max-w-[240px] sm:max-w-none">
            {car.name}
          </span>
        </nav>

        {/* -----------------------------------------------------------------------
            TOP SECTION: 2 COLUMNS (NO BORDER CURVE - PURE BLACK THEME)
            ----------------------------------------------------------------------- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          
          {/* =====================================================================
              LEFT COLUMN: MAIN CAR VIEWPORT (WITH YELLOW ARROWS) + THUMBNAILS NICHE
              ===================================================================== */}
          <div className="lg:col-span-7 xl:col-span-7 space-y-3">
            
            {/* Main Image Showcase Card: Full-cover image with floating overlay icons directly on the image */}
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[480px] min-h-[260px] sm:min-h-[340px] bg-black border border-neutral-800 rounded-none overflow-hidden group select-none shadow-2xl">
              
              {/* Flash Deal Ribbon Badge floating over Main Image */}
              {isFlash && (
                <div className="absolute top-3 left-3 z-30 bg-[#22396F]/90 backdrop-blur-md text-white font-semibold text-[10px] sm:text-[11px] tracking-widest uppercase px-3 py-1 flex items-center gap-2 shadow-xl border border-[#395bb0] rounded-none">
                  <Zap className="w-3.5 h-3.5 fill-[#FFE600] text-[#FFE600] animate-bounce shrink-0" />
                  <span>{flashTagText}</span>
                  {mainFlashRemSec !== null && (
                    <span className="font-mono text-[10px] bg-black/50 px-1.5 py-0.5 text-[#FFE600] border border-white/20">
                      {formatFlashHoursTimer(mainFlashRemSec)}
                    </span>
                  )}
                </div>
              )}
              
              {/* Previous Photo Button (Clean Yellow Chevron Arrow `<` - no border/bg) */}
              <button
                type="button"
                onClick={handlePrevImage}
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-transparent border-none rounded-none flex items-center justify-center text-[#FFE600] hover:text-amber-300 hover:scale-110 active:scale-95 transition-all z-30 cursor-pointer drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                aria-label="Previous view"
              >
                <ChevronLeft className="w-8 h-8 stroke-[3]" />
              </button>

              {/* Next Photo Button (Clean Yellow Chevron Arrow `>` - no border/bg) */}
              <button
                type="button"
                onClick={handleNextImage}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-transparent border-none rounded-none flex items-center justify-center text-[#FFE600] hover:text-amber-300 hover:scale-110 active:scale-95 transition-all z-30 cursor-pointer drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
                aria-label="Next view"
              >
                <ChevronRight className="w-8 h-8 stroke-[3]" />
              </button>

              {/* Main Displayed Car Image (Drag/Swipe to slide or Click to open lightbox) */}
              <div
                {...getHeroDragProps(
                  `hero-${car.id}`,
                  carImages.length,
                  handlePrevImage,
                  handleNextImage
                )}
                className="w-full h-full flex items-center justify-center relative cursor-grab active:cursor-grabbing overflow-hidden p-0 select-none touch-pan-y"
                onClick={() => {
                  if (consumeHeroSuppressedClick()) return;
                  openLightbox(activeImageIndex);
                }}
                title="Drag to slide photos or click to enlarge"
              >
                <img
                  src={carImages[activeImageIndex] || carImages[0]}
                  alt={`${car.name} view ${activeImageIndex + 1}`}
                  draggable={false}
                  style={getHeroImageStyle(`hero-${car.id}`)}
                  className="w-full h-full object-contain object-center select-none pointer-events-none"
                />
              </div>

              {/* Image Counter Badge & View All Button directly on top of image */}
              <button
                type="button"
                onClick={() => openLightbox(activeImageIndex)}
                className="absolute bottom-3 left-3 z-30 text-[10px] font-semibold uppercase tracking-wider bg-black/80 hover:bg-[#FFE600] text-white hover:text-black border border-white/20 hover:border-[#FFE600] px-2.5 py-1 rounded-none backdrop-blur-md shadow-md transition-colors cursor-pointer"
                title="View All Photos in Popup Lightbox"
              >
                VIEW ALL ({carImages.length})
              </button>

              <div className="absolute bottom-3 right-3 z-30 text-[10px] font-mono font-medium bg-black/80 border border-white/20 text-white px-2.5 py-1 rounded-none backdrop-blur-md shadow-md">
                {activeImageIndex + 1} / {carImages.length}
              </div>
            </div>

            {/* THUMBNAIL GALLERY STRIP (Shows ALL uploaded images in exact order, none removed) */}
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 sm:gap-2.5">
              {carImages.map((imgSrc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative aspect-video rounded-none border p-0 bg-black flex items-center justify-center cursor-pointer overflow-hidden transition-all shadow-md ${
                    activeImageIndex === idx
                      ? "border-2 border-[#FFE600] shadow-[0_0_12px_rgba(255,230,0,0.4)]"
                      : "border-neutral-800 hover:border-neutral-600 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgSrc}
                    alt={`${car.name} view ${idx + 1}`}
                    className="w-full h-full object-contain p-0.5 pointer-events-none"
                  />
                </button>
              ))}
            </div>

            {copiedLink && (
              <div className="p-2 rounded-none bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs text-center font-bold">
                Car link copied to clipboard!
              </div>
            )}
          </div>

          {/* =====================================================================
              RIGHT COLUMN: TITLE, 3-ROW TIERED RATE BOX, 3 BUTTONS & DESCRIPTION
              ===================================================================== */}
          <div className="lg:col-span-5 xl:col-span-5 space-y-4">
            
            {/* Header: Flash Deal Tag + Rent Category + Car Title */}
            <div>
              {isFlash && (
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#131b2e] border-2 border-[#22396F] text-white text-xs font-semibold uppercase tracking-wider shadow-lg shadow-[#22396F]/25 rounded-none mb-2.5">
                  <Zap className="w-4 h-4 fill-[#FFE600] text-[#FFE600] animate-bounce" />
                  <span className="text-[#FFE600] font-semibold">{flashTagText}</span>
                  <span className="text-neutral-400 font-normal">| Special Exclusive Offer</span>
                </div>
              )}
              <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 block mb-1">
                {car.category.startsWith("Rent ")
                  ? car.category
                  : `Rent ${car.practicalSpecs.passengers} Seater`}
              </span>
              <h1 className="text-2xl sm:text-3xl xl:text-4xl font-semibold text-white tracking-tight leading-tight uppercase font-poster">
                {car.name}
              </h1>
            </div>

            {/* 3-Row Tiered Pricing Box (Dark Luxury Theme + Protruding SAVE Badge Style) */}
            <div className="bg-[#12141f] border border-neutral-800 rounded-none p-3 sm:p-4 pt-5 sm:pt-5 space-y-4 shadow-xl">
              {/* Row 1: DAILY RATE */}
              <div
                onClick={() => setSelectedPlan("daily")}
                className={`relative px-3.5 sm:px-5 py-3.5 sm:py-4 rounded-none grid grid-cols-12 items-center gap-2 cursor-pointer transition-all ${
                  selectedPlan === "daily"
                    ? "bg-[#1c1f2e] border-2 border-[#FFE600] shadow-md"
                    : "bg-[#0f1118] border border-neutral-800 hover:border-neutral-700"
                }`}
              >
                {dailySavePct > 0 && (
                  <span className="absolute -top-2.5 left-3 sm:left-4 bg-black text-[#FFE600] text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-none tracking-wider uppercase border border-[#FFE600]/40 shadow-md z-10 leading-tight">
                    SAVE {dailySavePct}%
                  </span>
                )}

                <div className="col-span-4 text-xs sm:text-sm font-medium uppercase tracking-wider text-neutral-300">
                  DAILY
                </div>

                <div className="col-span-5 text-center sm:text-left whitespace-nowrap">
                  <span className="text-sm sm:text-lg font-semibold text-white">
                    {formatCurrency(car.dailyRate)}
                  </span>{" "}
                  <span className="text-[11px] sm:text-xs font-normal text-neutral-400">/ Day</span>
                </div>

                <div className="col-span-3 text-right whitespace-nowrap">
                  {car.originalDailyRate > car.dailyRate && (
                    <span className="text-xs sm:text-sm text-neutral-500 line-through">
                      {formatCurrency(car.originalDailyRate)}
                    </span>
                  )}
                </div>
              </div>

              {/* Row 2: WEEKLY RATE */}
              <div
                onClick={() => setSelectedPlan("weekly")}
                className={`relative px-3.5 sm:px-5 py-3.5 sm:py-4 rounded-none grid grid-cols-12 items-center gap-2 cursor-pointer transition-all ${
                  selectedPlan === "weekly"
                    ? "bg-[#1c1f2e] border-2 border-[#FFE600] shadow-md"
                    : "bg-[#0f1118] border border-neutral-800 hover:border-neutral-700"
                }`}
              >
                {weeklySavePct > 0 && (
                  <span className="absolute -top-2.5 left-3 sm:left-4 bg-black text-[#FFE600] text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-none tracking-wider uppercase border border-[#FFE600]/40 shadow-md z-10 leading-tight">
                    SAVE {weeklySavePct}%
                  </span>
                )}

                <div className="col-span-4 text-xs sm:text-sm font-medium uppercase tracking-wider text-neutral-300">
                  WEEKLY
                </div>

                <div className="col-span-5 text-center sm:text-left whitespace-nowrap">
                  <span className="text-sm sm:text-lg font-semibold text-white">
                    {formatCurrency(car.weeklyRate)}
                  </span>{" "}
                  <span className="text-[11px] sm:text-xs font-normal text-neutral-400">/ Weekly</span>
                </div>

                <div className="col-span-3 text-right whitespace-nowrap">
                  {weeklyOriginal > car.weeklyRate && (
                    <span className="text-xs sm:text-sm text-neutral-500 line-through">
                      {formatCurrency(weeklyOriginal)}
                    </span>
                  )}
                </div>
              </div>

              {/* Row 3: MONTHLY RATE */}
              <div
                onClick={() => setSelectedPlan("monthly")}
                className={`relative px-3.5 sm:px-5 py-3.5 sm:py-4 rounded-none grid grid-cols-12 items-center gap-2 cursor-pointer transition-all ${
                  selectedPlan === "monthly"
                    ? "bg-[#1c1f2e] border-2 border-[#FFE600] shadow-md"
                    : "bg-[#0f1118] border border-neutral-800 hover:border-neutral-700"
                }`}
              >
                {monthlySavePct > 0 && (
                  <span className="absolute -top-2.5 left-3 sm:left-4 bg-black text-[#FFE600] text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-none tracking-wider uppercase border border-[#FFE600]/40 shadow-md z-10 leading-tight">
                    SAVE {monthlySavePct}%
                  </span>
                )}

                <div className="col-span-4 text-xs sm:text-sm font-medium uppercase tracking-wider text-neutral-300">
                  MONTHLY
                </div>

                <div className="col-span-5 text-center sm:text-left whitespace-nowrap">
                  <span className="text-sm sm:text-lg font-semibold text-white">
                    {formatCurrency(car.monthlyRate)}
                  </span>{" "}
                  <span className="text-[11px] sm:text-xs font-normal text-neutral-400">/ Monthly</span>
                </div>

                <div className="col-span-3 text-right whitespace-nowrap">
                  {monthlyOriginal > car.monthlyRate && (
                    <span className="text-xs sm:text-sm text-neutral-500 line-through">
                      {formatCurrency(monthlyOriginal)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3 Horizontal Action Buttons (WhatsApp Green, Call Us Red, Inquire Now Black/Gold - Rounded None) */}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              
              {/* WhatsApp Button (Green -> White bg & Black text on hover) */}
              <a
                href={buildCarDetailsWhatsAppUrl({
                  carName: car.name,
                  category: car.category,
                  planText: `${selectedPlan.toUpperCase()} Plan: ${formatCurrency(currentRate)}/day`,
                  isFlashDeal: isFlash,
                })}
                target="_blank"
                rel="noreferrer"
                className="group bg-[#1E7E34] hover:bg-white text-white hover:text-black py-2.5 px-2 sm:px-3 rounded-none font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition-colors text-center"
              >
                <svg
                  viewBox="0 0 32 32"
                  className="w-4 h-4 fill-white group-hover:fill-black shrink-0 transition-colors"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                </svg>
                <span className="truncate">WhatsApp</span>
              </a>

              {/* Call Us Button (Red -> White bg & Black text on hover) */}
              <a
                href="tel:+919953255154"
                className="group bg-[#B30006] hover:bg-white text-white hover:text-black py-2.5 px-2 sm:px-3 rounded-none font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition-colors text-center"
              >
                <Phone className="w-4 h-4 shrink-0 group-hover:text-black transition-colors" />
                <span className="truncate">Call Us</span>
              </a>

              {/* Inquire Now Button (Black/Gold -> White bg & Black text on hover) */}
              <button
                type="button"
                onClick={() =>
                  setEnquiryCar({
                    id: car.id,
                    name: car.name,
                    images: carImages,
                    dailyRate: currentRate,
                    selectedPlanLabel: `${selectedPlan.toUpperCase()} Plan`,
                  })
                }
                className="group bg-black hover:bg-white text-white hover:text-black border border-[#FFE600]/40 hover:border-white py-2.5 px-2 sm:px-3 rounded-none font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md transition-colors text-center cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#FFE600] group-hover:text-black shrink-0 transition-colors" />
                <span className="truncate">Inquire Now</span>
              </button>
            </div>

            {/* Vehicle Description with Yellow Accent Bar on the right (Max 6 lines visible, scrollable within area) */}
            <div className="relative p-4 bg-[#0f1118] border border-neutral-800 rounded-none shadow-lg">
              <div className="max-h-[8.5rem] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-[#FFE600]/40 scrollbar-track-neutral-900">
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  {car.description}
                </p>
              </div>
              {/* Vertical Yellow Accent Bar on the right */}
              <div className="absolute right-2.5 top-3.5 bottom-3.5 w-1 bg-[#FFE600] rounded-none shadow-[0_0_8px_rgba(255,230,0,0.5)]" />
            </div>

          </div>
        </div>

        {/* =========================================================================
            COMPACT SPECIFICATIONS (LEFT) & RENTAL BENEFITS HIGHLIGHTS (RIGHT)
            ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {displaySpecs.length > 0 && (
            <section className="lg:col-span-7 bg-[#0a0c14] text-white border border-neutral-800 p-5 sm:p-6 shadow-2xl rounded-none flex flex-col justify-between space-y-5">
              <div>
                <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-white font-sans">
                  SPECIFICATIONS
                </h3>
                <div className="relative w-full h-px bg-neutral-800 mt-1.5">
                  <div className="absolute left-0 -top-0.5 w-10 h-1 bg-[#FFE600] rounded-full shadow-[0_0_8px_rgba(255,230,0,0.5)]" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 sm:gap-x-5 gap-y-4">
                {displaySpecs.map((spec, idx) => (
                  <div key={`${spec.label}-${idx}`} className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center shrink-0 [&>svg]:w-8 [&>svg]:h-8 sm:[&>svg]:w-9 sm:[&>svg]:h-9">
                      {renderSpecIcon(spec.label)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-medium text-white leading-tight truncate">
                        {spec.label}
                      </div>
                      <div className="text-[11px] sm:text-xs font-normal text-neutral-400 mt-0.5 truncate">
                        {spec.value}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Rental Benefits Panel (Shown on Right Side of Specifications) */}
          <aside
            className={`${
              displaySpecs.length > 0 ? "lg:col-span-5" : "lg:col-span-12"
            } bg-[#0a0c14] text-white border border-neutral-800 p-5 sm:p-6 shadow-2xl rounded-none flex flex-col justify-center`}
          >
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-y-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FEF9C3] text-neutral-900 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 stroke-[1.8]" />
                </span>
                <span className="text-xs sm:text-[13px] text-neutral-200 leading-tight">
                  Insurance included
                </span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FEF9C3] text-neutral-900 flex items-center justify-center shrink-0 text-[11px] font-semibold">
                  0%
                </span>
                <span
                  className="text-xs sm:text-[13px] font-medium text-white leading-tight inline-flex items-center gap-1"
                  title="Zero security deposit option available on selected vehicles subject to eligibility"
                >
                  <span>No deposit option</span>
                  <Info className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                </span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FEF9C3] text-neutral-900 flex items-center justify-center shrink-0">
                  <Car className="w-4 h-4 stroke-[1.8]" />
                </span>
                <span className="text-xs sm:text-[13px] text-neutral-200 leading-tight">
                  Own fleet
                </span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FEF9C3] text-neutral-900 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 stroke-[1.8]" />
                </span>
                <span className="text-xs sm:text-[13px] text-neutral-200 leading-tight">
                  Working 24/7
                </span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FEF9C3] text-neutral-900 flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4 stroke-[1.8]" />
                </span>
                <span className="text-xs sm:text-[13px] text-neutral-200 leading-tight">
                  Delivery &amp; pick-up
                </span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FEF9C3] text-neutral-900 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4 stroke-[1.8]" />
                </span>
                <span className="text-xs sm:text-[13px] text-neutral-200 leading-tight">
                  Late return
                </span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FEF9C3] text-neutral-900 flex items-center justify-center shrink-0">
                  <CalendarCheck className="w-4 h-4 stroke-[1.8]" />
                </span>
                <span className="text-xs sm:text-[13px] text-neutral-200 leading-tight">
                  Free cancellation
                </span>
              </div>

              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#FEF9C3] text-neutral-900 flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4 stroke-[1.8]" />
                </span>
                <span className="text-xs sm:text-[13px] text-neutral-200 leading-tight">
                  No hidden costs
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* =========================================================================
            FEATURE GROUPS SECTION (CATEGORIZED WITH HEADINGS & BULLET POINTS)
            - Pure Black Luxury Theme (#0c0e17) with sharp borders
            - Bold white 'FEATURES' header with #FFE600 yellow bar
            - Large bold white group headings ending with colon (e.g. 'Technology:', 'Comfort:', 'Safety:')
            - Reference bullet: dark square + bright yellow arrow (▪➜) as in specification design
            ========================================================================= */}
        {featureGroups && featureGroups.length > 0 && (
          <section className="bg-[#0a0c14] text-white border border-neutral-800 p-6 sm:p-10 lg:p-12 shadow-2xl rounded-none space-y-8">
            <div>
              <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-white font-sans">
                FEATURES
              </h3>
              <div className="relative w-full h-px bg-neutral-800 mt-2">
                <div className="absolute left-0 -top-0.5 w-10 h-1 bg-[#FFE600] rounded-full shadow-[0_0_8px_rgba(255,230,0,0.5)]" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 sm:gap-8 items-start">
              {featureGroups.map((group, gIdx) => {
                const headingText = group.heading.replace(/:+$/, "");
                return (
                  <div key={gIdx} className="space-y-3.5 min-w-0">
                    <h4 className="text-lg sm:text-xl font-semibold text-white tracking-tight border-b border-neutral-800/80 pb-2">
                      {headingText}:
                    </h4>
                    <ul className="space-y-2.5 pt-0.5">
                      {group.points.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-200 font-normal hover:text-white transition-colors">
                          {/* Reference bullet: dark square stem + sharp bright yellow arrowhead */}
                          <svg
                            className="w-3.5 h-3 shrink-0 select-none mt-1"
                            viewBox="0 0 16 12"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <rect x="0" y="4" width="4.5" height="4" fill="#222222" stroke="#444444" strokeWidth="0.5" />
                            <path
                              d="M4.5 1.5L14 6L4.5 10.5V1.5Z"
                              fill="#FFE600"
                              stroke="#b39d00"
                              strokeWidth="0.5"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span className="leading-snug break-words">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* =========================================================================
            BOTTOM SECTION: RELATED PRODUCTS (ONLY SAME CATEGORY AS OPEN VEHICLE)
            ========================================================================= */}
        {relatedCars.length > 0 && (
          <section className="pt-10 sm:pt-14 border-t border-neutral-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-widest text-[#FFE600]">
                EXCLUSIVE DUBAI FLEET
              </span>
              <h2 className="text-xl sm:text-2xl font-semibold text-white uppercase tracking-tight font-poster mt-0.5">
                RELATED CARS YOU MAY ALSO LIKE
              </h2>
            </div>

            <Link
              to="/"
              className="text-xs font-medium text-[#FFE600] hover:text-yellow-300 flex items-center gap-1 group transition-colors"
            >
              <span>View All Fleet Vehicles</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Related Cards Grid: EXACT SAME AS HOMEPAGE (Sharp corners, dark cards, 3 dots, call button, etc.) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {relatedCars.map((card) => {
              const isFlash = isFlashDealActiveNow(
                card.flashSale ?? { active: Boolean((card as any).isFlashSale) },
                nowTick
              );
              const relFlashRemSec = isFlash ? getFlashRemainingSeconds(card.flashSale?.endsAt, nowTick) : null;
              const cardImageIndex = relatedCardImageIndices[card.id] || 0;
              const cardImgs = card.images && card.images.length > 0 ? card.images : [luxoraLogoWhite];

              const handlePrev = (e?: React.MouseEvent) => {
                if (e) {
                  e.preventDefault();
                  e.stopPropagation();
                }
                setRelatedCardImageIndices((prev) => {
                  const cur = prev[card.id] || 0;
                  return {
                    ...prev,
                    [card.id]: cur > 0 ? cur - 1 : Math.max(0, cardImgs.length - 1),
                  };
                });
              };

              const handleNext = (e?: React.MouseEvent) => {
                if (e) {
                  e.preventDefault();
                  e.stopPropagation();
                }
                setRelatedCardImageIndices((prev) => {
                  const cur = prev[card.id] || 0;
                  return {
                    ...prev,
                    [card.id]: cur < cardImgs.length - 1 ? cur + 1 : 0,
                  };
                });
              };

              const dailyPct =
                card.originalDailyRate > card.dailyRate
                  ? `${Math.round(((card.originalDailyRate - card.dailyRate) / card.originalDailyRate) * 100)}%`
                  : "";

              const relMonthly = computeMonthlyDiscount(card.dailyRate, card.monthlyRate, card.originalMonthlyRate);
              const monthlyOriginalRate = relMonthly.baseTotal;
              const monthlyPct = relMonthly.discountPercent > 0 ? `${relMonthly.discountPercent}%` : "";

              return (
                <div
                  key={card.id}
                  onClick={() => {
                    if (consumeRelSuppressedClick()) return;
                    navigate({ to: "/cars/$carId", params: { carId: card.id } });
                  }}
                  className={`rounded-none transition-all duration-300 overflow-hidden flex flex-col justify-between group relative cursor-pointer ${
                    isFlash
                      ? "bg-gradient-to-b from-[#2a0c16] via-[#16101c] to-[#0c0d12] border-2 border-red-500/70 shadow-[0_0_30px_rgba(239,68,68,0.25)] hover:border-red-400"
                      : "bg-[#12141c] border border-neutral-800 shadow-md hover:shadow-2xl"
                  }`}
                >
                  {/* Flash Sale Top Ribbon Badge */}
                  {isFlash && (
                    <div className="absolute top-0 left-0 z-30 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white font-semibold text-[10px] tracking-widest uppercase px-3 py-1 flex items-center gap-2 shadow-md shadow-red-950/60 rounded-none">
                      <Zap className="w-3.5 h-3.5 fill-white text-white animate-bounce shrink-0" />
                      <span>{card.flashSale.badgeText || "FLASH SALE SPECIAL OFFER"}</span>
                      {relFlashRemSec !== null && (
                        <span className="font-mono text-[10px] bg-black/50 px-1.5 py-0.5 text-[#FFE600] border border-white/20">
                          {formatFlashHoursTimer(relFlashRemSec)}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Car Preview Box with multi-image slider (Full Cover Image) */}
                  <div
                    {...getRelDragProps(
                      `rel-${card.id}`,
                      cardImgs.length,
                      () => handlePrev(),
                      () => handleNext()
                    )}
                    className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-black overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y rounded-none"
                  >
                    {/* Left & Right Chevrons */}
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous view"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-medium text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                    >
                      &lt;
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next view"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-medium text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                    >
                      &gt;
                    </button>

                    {/* Brand Logo in bottom-left */}
                    <div className="absolute left-3 bottom-2.5 z-20 pointer-events-none opacity-85">
                      <div className="w-6 h-6 rounded-none border border-white/25 bg-black/50 flex items-center justify-center text-[11px] font-bold text-neutral-200">
                        {card.name.includes("Mercedes") ? "⨂" : "⚡"}
                      </div>
                    </div>

                    {/* Carousel Pagination Dots */}
                    <div className="absolute bottom-3 inset-x-0 flex justify-center items-center gap-1.5 z-20 pointer-events-none">
                      {cardImgs.map((_, dotIdx) => {
                        const isCurrent = (cardImageIndex % cardImgs.length) === dotIdx;
                        return isCurrent ? (
                          <span key={dotIdx} className="w-5 h-2 rounded-none bg-[#FFE600] shadow" />
                        ) : (
                          <span key={dotIdx} className="w-2 h-2 rounded-none bg-white/60" />
                        );
                      })}
                    </div>

                    {/* Festive Christmas Corners & Bottom Ice Overlay */}
                    <ChristmasCardImageOverlay />

                    {/* Call Now Button at top-right corner */}
                    <a
                      href="tel:+919953255154"
                      onClick={(e) => e.stopPropagation()}
                      className="group/call absolute right-3 top-3 w-8 h-8 rounded-full bg-[#B30006] hover:bg-white text-white hover:text-black flex items-center justify-center shadow-md cursor-pointer transition-all hover:scale-110 active:scale-95 z-30 animate-pulse"
                      title="Call Now"
                    >
                      <Phone className="w-4 h-4 fill-white group-hover/call:fill-black group-hover/call:text-black transition-colors" />
                    </a>

                    {/* Car Image auto-adjusted so full car shows clearly without cutting */}
                    <img
                      src={cardImgs[cardImageIndex % cardImgs.length] || cardImgs[0]}
                      alt={`${card.name} - View ${(cardImageIndex % cardImgs.length) + 1}`}
                      draggable={false}
                      style={getRelImageStyle(`rel-${card.id}`)}
                      className="absolute inset-0 w-full h-full object-contain object-center block select-none pointer-events-none z-10"
                    />
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 pb-8 sm:pb-9 space-y-3 flex-1 flex flex-col justify-between rounded-none text-white">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] text-neutral-400 font-normal block uppercase">
                          {card.category}
                        </span>
                        <h3 className="text-sm sm:text-base font-semibold text-white leading-tight mt-0.5 line-clamp-1">
                          {card.name}
                        </h3>
                      </div>
                      <ChristmasTitleBadge />
                    </div>

                    {/* Price Rows (Adjusted Font Sizes) */}
                    <div className="space-y-1 pt-0.5">
                      {/* Daily Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm sm:text-base font-semibold text-white leading-none">
                            {formatCurrency(card.dailyRate)}
                          </span>
                          <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Day</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                          <span className="text-neutral-500 line-through">
                            {formatCurrency(card.originalDailyRate)}
                          </span>
                          <span className="font-medium text-emerald-400">{dailyPct}</span>
                        </div>
                      </div>

                      {/* Monthly Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-xs sm:text-sm font-semibold text-white leading-none">
                            {formatCurrency(card.monthlyRate)}
                          </span>
                          <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Monthly</span>
                        </div>
                        {monthlyPct && (
                          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                            <span className="text-neutral-500 line-through">
                              {formatCurrency(monthlyOriginalRate)}
                            </span>
                            <span className="font-medium text-emerald-400">{monthlyPct}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Free Delivery & Insurance Included */}
                    <div className="flex items-center gap-3 text-[11px] font-normal text-neutral-300 pt-0.5">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE600] fill-[#FFE600] text-black" /> Free Delivery
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFE600] fill-[#FFE600] text-black" /> Insurance Included
                      </span>
                    </div>

                    {/* Action Buttons: Official WhatsApp & Inquire Now Popup */}
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <a
                        href={buildCarDetailsWhatsAppUrl({
                          carName: card.name,
                          category: card.category,
                          dailyRateText: formatCurrency(card.dailyRate),
                          monthlyRateText: formatCurrency(card.monthlyRate),
                          isFlashDeal: isFlash,
                        })}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="group/wa flex items-center justify-center gap-1.5 bg-[#1E7E34] hover:bg-white text-white hover:text-black py-2 px-2.5 rounded-none text-xs font-medium transition-colors cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="w-3.5 h-3.5 fill-white group-hover/wa:fill-black shrink-0 transition-colors"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                        </svg>
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEnquiryCar({
                            id: card.id,
                            name: card.name,
                            images: cardImgs,
                            dailyRate: card.dailyRate,
                            selectedPlanLabel: "DAILY Plan",
                          });
                        }}
                        className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-white text-black hover:text-black py-2 px-2.5 rounded-none text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-black" /> Inquire Now
                      </button>
                    </div>
                  </div>
                  <ChristmasCardBottomDecor />
                </div>
              );
            })}
          </div>
        </section>
        )}

      </main>

      <SiteFooter />

      {/* =========================================================================
          FULLSCREEN POPUP LIGHTBOX MODAL WITH LEFT & RIGHT NAVIGATION BUTTONS
          ========================================================================= */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-[99999] h-[100dvh] w-screen bg-black/95 backdrop-blur-xl flex flex-col justify-between p-0 sm:p-5 select-none animate-in fade-in duration-200 overflow-hidden"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Top Bar of Popup */}
          <div
            className="flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-20 px-3 pt-3 pb-2 sm:px-0 sm:pt-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-black uppercase text-white font-poster truncate">
                {car.name}
              </h3>
              <p className="text-[11px] sm:text-xs text-neutral-400 font-medium truncate">
                Photo {lightboxIndex + 1} of {carImages.length}
                {lightboxZoom > 1 ? ` • Zoom ${Math.round(lightboxZoom * 100)}% (Drag to pan)` : " • Pinch / Scroll / Double-tap to zoom"}
              </p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Zoom Out */}
              <button
                type="button"
                onClick={() => applyLightboxZoom(lightboxZoom - 0.5)}
                disabled={lightboxZoom <= 1}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-none bg-neutral-900 hover:bg-[#FFE600] disabled:opacity-40 disabled:hover:bg-neutral-900 disabled:hover:text-white text-white hover:text-black border border-neutral-700 flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed shadow-lg"
                title="Zoom Out (-)"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Zoom Level Toggle / Indicator */}
              <button
                type="button"
                onClick={() => applyLightboxZoom(lightboxZoom > 1 ? 1 : 2)}
                className={`h-9 sm:h-10 px-2.5 sm:px-3 rounded-none border text-[11px] sm:text-xs font-black tracking-wide flex items-center justify-center transition-all cursor-pointer shadow-lg ${
                  lightboxZoom > 1
                    ? "bg-[#FFE600] text-black border-[#FFE600]"
                    : "bg-neutral-900 hover:bg-neutral-800 text-white border-neutral-700"
                }`}
                title={lightboxZoom > 1 ? "Reset Zoom (0)" : "Zoom 200%"}
              >
                {Math.round(lightboxZoom * 100)}%
              </button>

              {/* Zoom In */}
              <button
                type="button"
                onClick={() => applyLightboxZoom(lightboxZoom + 0.5)}
                disabled={lightboxZoom >= 3.5}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-none bg-neutral-900 hover:bg-[#FFE600] disabled:opacity-40 disabled:hover:bg-neutral-900 disabled:hover:text-white text-white hover:text-black border border-neutral-700 flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed shadow-lg"
                title="Zoom In (+)"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Reset Zoom (visible on sm+ when zoomed) */}
              {lightboxZoom > 1 && (
                <button
                  type="button"
                  onClick={() => applyLightboxZoom(1)}
                  className="hidden sm:flex w-10 h-10 rounded-none bg-neutral-900 hover:bg-[#FFE600] text-white hover:text-black border border-neutral-700 items-center justify-center transition-all cursor-pointer shadow-lg"
                  title="Reset Zoom"
                  aria-label="Reset zoom"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-none bg-neutral-900 hover:bg-[#FFE600] text-white hover:text-black border border-neutral-700 flex items-center justify-center transition-all cursor-pointer shadow-lg"
                title="Close (Esc)"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Showcase: Full-width image on mobile + left/right overlay controls right over the image */}
          <div
            ref={lightboxContainerRef}
            className="relative flex-1 min-h-0 w-full flex items-center justify-center px-0 sm:px-14 py-0 sm:py-2 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left Button (Clean Yellow Arrow over image matching Product Details hero) */}
            {carImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) => (prev > 0 ? prev - 1 : carImages.length - 1))
                }
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-transparent border-none rounded-none flex items-center justify-center text-[#FFE600] hover:text-amber-300 hover:scale-110 active:scale-95 transition-all z-30 cursor-pointer drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-8 h-8 sm:w-9 sm:h-9 stroke-[3]" />
              </button>
            )}

            {/* Full Centered Image Stage - supports drag-to-slide at 1x, pinch/wheel/double-tap zoom, & pan when zoomed */}
            {(() => {
              const baseDragProps =
                lightboxZoom <= 1
                  ? getLightboxDragProps(
                      `lightbox-${car.id}`,
                      carImages.length,
                      () => setLightboxIndex((prev) => (prev > 0 ? prev - 1 : carImages.length - 1)),
                      () => setLightboxIndex((prev) => (prev < carImages.length - 1 ? prev + 1 : 0))
                    )
                  : null;

              const imgStyle =
                lightboxZoom > 1
                  ? {
                      transform: `translate3d(${lightboxPan.x}px, ${lightboxPan.y}px, 0) scale(${lightboxZoom})`,
                      transformOrigin: "center center",
                      transition: isLightboxGestureActive
                        ? "none"
                        : "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
                      willChange: "transform",
                    }
                  : {
                      ...getLightboxImageStyle(`lightbox-${car.id}`),
                      transformOrigin: "center center",
                    };

              return (
                <div
                  onDragStart={(e) => e.preventDefault()}
                  onWheel={(e) => {
                    e.preventDefault();
                    const step = e.deltaY < 0 ? 0.3 : -0.3;
                    applyLightboxZoom(lightboxZoom + step);
                  }}
                  onDoubleClick={() => applyLightboxZoom(lightboxZoom > 1 ? 1 : 2.2)}
                  onMouseDown={(e) => {
                    if (e.button !== 0) return;
                    if (lightboxZoom > 1) {
                      e.preventDefault();
                      setIsLightboxGestureActive(true);
                      lightboxPanRef.current = {
                        mode: "mouse",
                        startX: e.clientX,
                        startY: e.clientY,
                        originX: lightboxPan.x,
                        originY: lightboxPan.y,
                      };
                      return;
                    }
                    baseDragProps?.onMouseDown(e);
                  }}
                  onTouchStart={(e) => {
                    if (e.touches.length === 2) {
                      const t1 = e.touches[0];
                      const t2 = e.touches[1];
                      if (!t1 || !t2) return;
                      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
                      lightboxPinchRef.current = { startDist: dist, startZoom: lightboxZoom };
                      lightboxPanRef.current = null;
                      setIsLightboxGestureActive(true);
                      return;
                    }

                    if (e.touches.length === 1) {
                      const now = Date.now();
                      if (now - lightboxLastTapRef.current < 280) {
                        lightboxLastTapRef.current = 0;
                        applyLightboxZoom(lightboxZoom > 1 ? 1 : 2.2);
                        return;
                      }
                      lightboxLastTapRef.current = now;

                      if (lightboxZoom > 1) {
                        const touch = e.touches[0];
                        if (!touch) return;
                        setIsLightboxGestureActive(true);
                        lightboxPanRef.current = {
                          mode: "touch",
                          startX: touch.clientX,
                          startY: touch.clientY,
                          originX: lightboxPan.x,
                          originY: lightboxPan.y,
                        };
                        return;
                      }

                      if (!lightboxPinchRef.current) {
                        baseDragProps?.onTouchStart(e);
                      }
                    }
                  }}
                  onTouchMove={(e) => {
                    if (e.touches.length === 2 && lightboxPinchRef.current) {
                      const t1 = e.touches[0];
                      const t2 = e.touches[1];
                      if (!t1 || !t2) return;
                      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
                      if (lightboxPinchRef.current.startDist > 0) {
                        const nextZoom =
                          lightboxPinchRef.current.startZoom * (dist / lightboxPinchRef.current.startDist);
                        applyLightboxZoom(nextZoom);
                      }
                      return;
                    }

                    if (e.touches.length === 1 && lightboxPanRef.current?.mode === "touch" && lightboxZoom > 1) {
                      const touch = e.touches[0];
                      if (!touch) return;
                      const dx = touch.clientX - lightboxPanRef.current.startX;
                      const dy = touch.clientY - lightboxPanRef.current.startY;
                      setLightboxPan(
                        clampLightboxPan(
                          lightboxPanRef.current.originX + dx,
                          lightboxPanRef.current.originY + dy,
                          lightboxZoom
                        )
                      );
                    }
                  }}
                  onTouchEnd={(e) => {
                    if (e.touches.length < 2 && lightboxPinchRef.current) {
                      lightboxPinchRef.current = null;
                      setIsLightboxGestureActive(false);
                    }
                    if (e.touches.length === 0 && lightboxPanRef.current?.mode === "touch") {
                      lightboxPanRef.current = null;
                      setIsLightboxGestureActive(false);
                    }
                  }}
                  onTouchCancel={() => {
                    lightboxPinchRef.current = null;
                    lightboxPanRef.current = null;
                    setIsLightboxGestureActive(false);
                  }}
                  className="w-full h-full flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
                >
                  <img
                    src={carImages[lightboxIndex] || carImages[0]}
                    alt={`${car.name} Fullscreen View ${lightboxIndex + 1}`}
                    draggable={false}
                    style={imgStyle}
                    className="w-full h-full max-w-full max-h-full object-contain object-center drop-shadow-[0_25px_60px_rgba(0,0,0,0.95)] select-none pointer-events-none"
                  />
                </div>
              );
            })()}

            {/* Right Button (Clean Yellow Arrow over image matching Product Details hero) */}
            {carImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) => (prev < carImages.length - 1 ? prev + 1 : 0))
                }
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-transparent border-none rounded-none flex items-center justify-center text-[#FFE600] hover:text-amber-300 hover:scale-110 active:scale-95 transition-all z-30 cursor-pointer drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
                aria-label="Next photo"
              >
                <ChevronRight className="w-8 h-8 sm:w-9 sm:h-9 stroke-[3]" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnails Strip in Popup */}
          <div
            className="shrink-0 w-full flex items-center justify-start sm:justify-center gap-2 sm:gap-2.5 overflow-x-auto px-3 py-2 sm:px-0 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            {carImages.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`h-14 w-20 sm:h-16 sm:w-24 rounded-none border p-1 bg-neutral-900 flex items-center justify-center cursor-pointer transition-all shrink-0 ${
                  lightboxIndex === idx
                    ? "border-2 border-[#FFE600] scale-105 shadow-[0_0_12px_rgba(255,230,0,0.5)]"
                    : "border-neutral-800 opacity-50 hover:opacity-100"
                }`}
              >
                <img src={img} alt={`Thumb ${idx + 1}`} className="max-h-full max-w-full object-contain" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          WATCH VIDEO MODAL
          ========================================================================= */}
      {isVideoModalOpen && (
        <div
          className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsVideoModalOpen(false)}
        >
          <div
            className="bg-black border border-neutral-800 rounded-none overflow-hidden max-w-3xl w-full text-white shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3.5 bg-neutral-900 flex items-center justify-between border-b border-neutral-800">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                {car.name} — Official Video Showcase
              </span>
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                className="w-7 h-7 rounded-none bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative aspect-video w-full bg-black">
              <video
                src={herovideo}
                controls
                autoPlay
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      )}

      {/* INQUIRE NOW / BOOKING RESERVATION MODAL (Shared with Related Product Cards) */}
      <CarEnquiryModal
        car={enquiryCar}
        onClose={() => setEnquiryCar(null)}
        formatPrice={formatCurrency}
      />
    </div>
  );
}

export default CarDetailPage;
