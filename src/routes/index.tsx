import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createFileRoute, useNavigate, Link } from "@/lib/router";
import { categoryNameToSlug, allCarBrands as defaultBrands, getCarCategories, carMatchesCategory, carMatchesBrand } from "@/data/cars";
import { faqList, type FaqItem } from "@/data/faq";
export type { FaqItem };
import { getCategoriesServerFn, getCarsServerFn, getBrandsServerFn, sortCarsByOrder, getCachedCarsSync, hasFullCarsInMemorySync, onCarsUpdated, getSiteSettingsServerFn, getSavedSiteSettingsSync, sendContactInquiry, type SiteSettingsData } from "@/lib/cars-api";
import { buildWhatsAppUrl, buildCarDetailsWhatsAppUrl } from "@/lib/whatsapp";
import { isFlashDealActiveNow, getFlashRemainingSeconds, formatFlashHoursTimer } from "@/lib/flash-sale";
import {
  CURRENCIES,
  type CurrencyCode,
  type CurrencyConfig,
  useSyncedCurrency,
  usePriceFilter,
  matchesPriceFilter,
  computeMonthlyDiscount,
} from "@/lib/price-filter";
import { PriceFilterControl, ActivePriceFilterBanner } from "@/components/layout/PriceFilterControl";
import { CarEnquiryModal, type EnquiryCarSummary } from "@/components/layout/CarEnquiryModal";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { InstagramReelsSection } from "@/components/InstagramReelsSection";
import { HomeShowcaseExtraSections } from "@/components/HomeShowcaseExtraSections";
import { HomeBlogsMarqueeSection } from "@/components/HomeBlogsMarqueeSection";
import { SnowfallOverlay } from "@/components/SnowfallOverlay";
import {
  ChristmasCardImageOverlay,
  ChristmasTitleBadge,
  ChristmasCardBottomDecor,
} from "@/components/ChristmasCardDecorations";
import { useDragSlider } from "@/lib/drag-slider";
import { useNavbarScroll } from "@/lib/use-navbar-scroll";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Calendar,
  MapPin,
  CheckCircle2,
  Key,
  Phone,
  MessageCircle,
  Zap,
  Check,
  ArrowRight,
  Sparkles,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  Mail,
  ShieldCheck,
  X,
  Globe,
  Menu,
  Play,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ferarri1 from "../assets/ferarri1.webp";
import mclaren765lt from "@/assets/mclaren-765lt.png";

import porscheGt3Rs from "@/assets/porsche-gt3-rs.png";
import porscheRed from "@/assets/service_img_3.webp";
import dubaiSuv from "@/assets/dubai_custom_suv.webp";
import lamboHuracanTiffany from "@/assets/lambo-huracan-tiffany.png";
import lamboHuracanWhite from "@/assets/lambo-huracan-white.png";
import lamboEvoCoupe from "@/assets/lambo-evo-coupe.png";
import lamboHuracanSto from "@/assets/service_img_2.webp";
import mercedesG63Maybach from "@/assets/service_img_1.webp";
import servicesNewImg from "@/assets/services_new.webp";
import aboutWebImg from "@/assets/ABOUTWEB.webp";
import mapGif from "@/assets/MAP.gif";
import faqCarBg from "@/assets/faq-car-bg.webp";
import luxoraLogo from "@/assets/luxora-logo.png";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";
import loadingWebp from "@/assets/loading.webp";
import heroVideo from "@/assets/herovideo.mp4";
import heroChristmasDesktop from "@/assets/hero-christmas-desktop.webp";
import heroChristmasMobile from "@/assets/hero-christmas-mobile.webp";

// Temporarily show festive Christmas hero images (mobile + desktop) without video or hero overlay content
const USE_TEMPORARY_CHRISTMAS_HERO = true;









export interface CarItem {
  id: string;
  make: string;
  model: string;
  badge: string;
  category: string;
  tagline: string;
  description: string;
  cardShortDesc: string;
  builtFor: string;
  themeColor: string; // Accent color for the diagonal background stripe & UI
  accentRgb: string;
  image: string;
  alt: string;
  number: string;
  dailyRate: number;
  originalDailyRate: number;
  weeklyRate: number;
  securityDeposit: number;
  minAge: number;
  includedMileage: string;
  practicalSpecs: {
    make: string;
    carType: string;
    doors: number;
    passengers: number;
    gear: string;
    luggages: number;
  };
  specs: {
    engine: { label: string; value: string; subvalue: string };
    power: { label: string; value: string; subvalue: string };
    torque: { label: string; value: string; subvalue: string };
    weight: { label: string; value: string; subvalue: string };
    topSpeed: { label: string; value: string; subvalue: string };
    acceleration: { label: string; value: string; subvalue: string };
  };
}

const getCarFirstTwoWords = (make: string, model: string): string => {
  const full = `${make} ${model}`.trim();
  const words = full.split(/\s+/);
  return words.slice(0, 2).join(" ").toUpperCase();
};

const getCarTitleBreakdown = (make: string, model: string): { firstTwo: string; rest: string } => {
  const full = `${make} ${model}`.trim();
  const words = full.split(/\s+/);
  return {
    firstTwo: words.slice(0, 2).join(" "),
    rest: words.slice(2).join(" "),
  };
};

const getCarHeroBackdropName = (carId: string, make: string, model: string): string => {
  switch (carId) {
    case "lambo-huracan-tiffany":
      return "LAMBORGHINI EVO";
    case "lambo-huracan-white":
      return "LAMBORGHINI EVO";
    case "lambo-evo-coupe":
      return "LAMBORGHINI EVO";
    case "lambo-huracan-sto":
      return "LAMBORGHINI STO";
    case "mercedes-g63-maybach":
      return "MERCEDES G63";
    case "porsche-gt3-rs":
      return "PORSCHE 911";
    case "mclaren-765lt":
      return "MCLAREN 765LT";
    case "bmw-m5-cs":
      return "BMW M5";
    case "audi-rs-q8":
      return "AUDI RS Q8";
    default:
      return `${make} ${model}`.split(/\s+/).slice(0, 2).join(" ").toUpperCase();
  }
};

const getHeroTypographyStyle = (firstTwoWords: string, isMobile: boolean): React.CSSProperties => {
  const len = firstTwoWords.length;
  if (isMobile) {
    if (len > 14) {
      // e.g. "LAMBORGHINI EVO" (15 chars), "LAMBORGHINI STO" (15 chars)
      return {
        fontSize: "clamp(34px, 10.5vw, 52px)",
        letterSpacing: "-0.02em",
      };
    }
    if (len > 11) {
      // e.g. "MERCEDES G63" (12 chars), "PORSCHE 911" (11 chars)
      return {
        fontSize: "clamp(38px, 12vw, 60px)",
        letterSpacing: "-0.025em",
      };
    }
    return {
      fontSize: "clamp(44px, 13.5vw, 68px)",
      letterSpacing: "-0.03em",
    };
  } else {
    if (len > 14) {
      // e.g. "LAMBORGHINI EVO" (15 chars)
      return {
        fontSize: "clamp(54px, 9.5vw, 155px)",
        letterSpacing: "-0.03em",
      };
    }
    if (len > 11) {
      // e.g. "MERCEDES G63" (12 chars)
      return {
        fontSize: "clamp(62px, 11vw, 175px)",
        letterSpacing: "-0.035em",
      };
    }
    return {
      fontSize: "clamp(72px, 13vw, 210px)",
      letterSpacing: "-0.04em",
    };
  }
};

const fleet: CarItem[] = [
  {
    id: "lambo-huracan-tiffany",
    make: "Lamborghini",
    model: "Huracan EVO Tiffany",
    badge: "HURACAN EVO",
    category: "SUPERCAR",
    tagline: "TIFFANY BLUE. OPEN TOP THRILL.",
    description:
      "Striking Tiffany Blue bespoke edition. Naturally aspirated 5.2L V10 screaming to 8,500 RPM with open-top driving thrill.",
    cardShortDesc: "Bespoke Tiffany Cyan livery with 640 PS naturally aspirated V10 power.",
    builtFor: "PURE THRILL & EXOTIC PRESTIGE.",
    themeColor: "#00E5D0", // Tiffany Teal
    accentRgb: "0, 229, 208",
    image: lamboHuracanTiffany,
    alt: "Tiffany Blue Lamborghini Huracan EVO",
    number: "01",
    dailyRate: 1499,
    originalDailyRate: 1980,
    weeklyRate: 8999,
    securityDeposit: 3000,
    minAge: 25,
    includedMileage: "150 mi / day included",
    practicalSpecs: {
      make: "Lamborghini",
      carType: "Supercar",
      doors: 2,
      passengers: 2,
      gear: "Auto (7-Speed LDF)",
      luggages: 2,
    },
    specs: {
      engine: { label: "ENGINE", value: "5.2L V10", subvalue: "NATURALLY ASP." },
      power: { label: "POWER", value: "640 PS", subvalue: "470 kW" },
      torque: { label: "TORQUE", value: "600 Nm", subvalue: "443 lb-ft" },
      weight: { label: "WEIGHT", value: "1,422 kg", subvalue: "CARBON SPEC" },
      topSpeed: { label: "TOP SPEED", value: "325 km/h", subvalue: "202 mph" },
      acceleration: { label: "0-100 KM/H", value: "3.1 s", subvalue: "0-60 in 2.9s" },
    },
  },
  {
    id: "ferrari-f8-spider",
    make: "Ferrari",
    model: "F8 Spider",
    badge: "FERRARI F8",
    category: "SUPERCAR",
    tagline: "ITALIAN POWER. OPEN-TOP PERFECTION.",
    description:
      "Experience pure Italian automotive excellence with the Ferrari F8 Spider. ",
    cardShortDesc: "720 CV twin-turbo V8 power with breathtaking Italian convertible styling.",
    builtFor: "PURE PERFORMANCE & ITALIAN PRESTIGE.",
    themeColor: "#DC143C",
    accentRgb: "220, 20, 60",
    image: ferarri1,
    alt: "Ferrari F8 Spider Supercar",
    number: "02",

    dailyRate: 2799,
    originalDailyRate: 3500,
    dailyDiscount: "20%",

    weeklyRate: 18157,
    originalWeeklyRate: 22703,
    weeklyDiscount: "20%",

    monthlyRate: 57599,
    originalMonthlyRate: 72000,
    monthlyDiscount: "20%",

    isFlashSale: false,
    flashSaleBadge: "",

    securityDeposit: 0,
    minAge: 25,
    includedMileage: "150 mi / day included",

    practicalSpecs: {
      make: "Ferrari",
      carType: "Supercar",
      doors: 2,
      passengers: 2,
      gear: "Auto (7-Speed Dual-Clutch)",
      luggages: 1,
    },

    specs: {
      engine: {
        label: "ENGINE",
        value: "3.9L V8",
        subvalue: "TWIN-TURBOCHARGED",
      },
      power: {
        label: "POWER",
        value: "720 CV",
        subvalue: "710 HP",
      },
      torque: {
        label: "TORQUE",
        value: "770 Nm",
        subvalue: "568 lb-ft",
      },
      weight: {
        label: "WEIGHT",
        value: "1,400 kg",
        subvalue: "DRY WEIGHT",
      },
      topSpeed: {
        label: "TOP SPEED",
        value: "340 km/h",
        subvalue: "211 mph",
      },
      acceleration: {
        label: "0-100 KM/H",
        value: "2.9 s",
        subvalue: "0-60 in 2.9s",
      },
    },
  },
  {
    id: "lambo-huracan-white",
    make: "Lamborghini",
    model: "Huracan Evo",
    badge: "HURACAN EVO",
    category: "SUPERCAR",
    tagline: "ITALIAN EXCELLENCE IN WHITE.",
    description:
      "Pure Italian performance in pristine pearl white. Uncompromising handling with all-wheel drive and magnetic suspension.",
    cardShortDesc: "Bianco Monocerus White with naturally aspirated 5.2L V10 and AWD.",
    builtFor: "PERFECT AGILITY.",
    themeColor: "#9CA3AF",
    accentRgb: "156, 163, 175",
    image: lamboHuracanWhite,
    alt: "White Lamborghini Huracan EVO",
    number: "02",
    dailyRate: 1399,
    originalDailyRate: 1850,
    weeklyRate: 8500,
    securityDeposit: 2500,
    minAge: 25,
    includedMileage: "150 mi / day included",
    practicalSpecs: {
      make: "Lamborghini",
      carType: "Supercar",
      doors: 2,
      passengers: 2,
      gear: "Auto (7-Speed LDF)",
      luggages: 2,
    },
    specs: {
      engine: { label: "ENGINE", value: "5.2L V10", subvalue: "NATURALLY ASP." },
      power: { label: "POWER", value: "640 PS", subvalue: "470 kW" },
      torque: { label: "TORQUE", value: "600 Nm", subvalue: "443 lb-ft" },
      weight: { label: "WEIGHT", value: "1,422 kg", subvalue: "ALL-WHEEL DRIVE" },
      topSpeed: { label: "TOP SPEED", value: "325 km/h", subvalue: "202 mph" },
      acceleration: { label: "0-100 KM/H", value: "2.9 s", subvalue: "0-60 in 2.8s" },
    },
  },
  {
    id: "lambo-evo-coupe",
    make: "Lamborghini",
    model: "Evo Coupe",
    badge: "EVO COUPE",
    category: "SUPERCAR",
    tagline: "STEALTH GRIGIO WITH GOLD ACCENTS.",
    description:
      "Stealth Grigio finish accented by forged gold alloy wheels. Blistering acceleration and breathtaking visual appeal.",
    cardShortDesc: "Grigio Titans metallic with bronze forged alloys and V10 symphony.",
    builtFor: "EXOTIC DISTINCTION.",
    themeColor: "#EAB308",
    accentRgb: "234, 179, 8",
    image: lamboEvoCoupe,
    alt: "Grigio Grey Lamborghini Evo Coupe",
    number: "03",
    dailyRate: 1450,
    originalDailyRate: 1900,
    weeklyRate: 8800,
    securityDeposit: 2500,
    minAge: 25,
    includedMileage: "150 mi / day included",
    practicalSpecs: {
      make: "Lamborghini",
      carType: "Supercar",
      doors: 2,
      passengers: 2,
      gear: "Auto (7-Speed Dual-Clutch)",
      luggages: 2,
    },
    specs: {
      engine: { label: "ENGINE", value: "5.2L V10", subvalue: "HIGH-REV" },
      power: { label: "POWER", value: "640 PS", subvalue: "470 kW" },
      torque: { label: "TORQUE", value: "600 Nm", subvalue: "443 lb-ft" },
      weight: { label: "WEIGHT", value: "1,422 kg", subvalue: "FORGED WHEELS" },
      topSpeed: { label: "TOP SPEED", value: "325 km/h", subvalue: "202 mph" },
      acceleration: { label: "0-100 KM/H", value: "3.0 s", subvalue: "Dynamic Steer" },
    },
  },
  {
    id: "lambo-huracan-sto",
    make: "Lamborghini",
    model: "Huracan STO",
    badge: "HURACAN STO",
    category: "SUPERCAR",
    tagline: "HOMOLOGATED FOR THE ROAD.",
    description:
      "Direct road-homologated Squadra Corse racecar with extreme aerodynamic downforce and pure motorsport DNA.",
    cardShortDesc: "Squadra Corse heritage with radical carbon aero and 640 PS V10.",
    builtFor: "TRACK EXTREMITY.",
    themeColor: "#A3E635",
    accentRgb: "163, 230, 53",
    image: lamboHuracanSto,
    alt: "Verde Scandal Lamborghini Huracan STO",
    number: "04",
    dailyRate: 1799,
    originalDailyRate: 2400,
    weeklyRate: 10500,
    securityDeposit: 3500,
    minAge: 25,
    includedMileage: "120 mi / day included",
    practicalSpecs: {
      make: "Lamborghini",
      carType: "Supercar",
      doors: 2,
      passengers: 2,
      gear: "Auto (7-Speed Dual-Clutch)",
      luggages: 1,
    },
    specs: {
      engine: { label: "ENGINE", value: "5.2L V10", subvalue: "SQUADRA CORSE" },
      power: { label: "POWER", value: "640 PS", subvalue: "470 kW" },
      torque: { label: "TORQUE", value: "565 Nm", subvalue: "417 lb-ft" },
      weight: { label: "WEIGHT", value: "1,339 kg", subvalue: "DRY" },
      topSpeed: { label: "TOP SPEED", value: "310 km/h", subvalue: "193 mph" },
      acceleration: { label: "0-100 KM/H", value: "3.0 s", subvalue: "Rear-Wheel Drive" },
    },
  },
  {
    id: "mercedes-g63-maybach",
    make: "Mercedes",
    model: "G63 Maybach",
    badge: "G63 MAYBACH",
    category: "LUXURY SUV",
    tagline: "COMMANDING LUXURY & POWER.",
    description:
      "Handcrafted Maybach bespoke leather, twin-turbo V8 rumble, and commanding presence across Dubai's highways.",
    cardShortDesc: "Handcrafted Maybach edition with 4.0L V8 Biturbo and commanding stance.",
    builtFor: "UNRIVALED DOMINANCE.",
    themeColor: "#B7B09E",
    accentRgb: "183, 176, 158",
    image: mercedesG63Maybach,
    alt: "White Mercedes-AMG G63 Maybach",
    number: "05",
    dailyRate: 1499,
    originalDailyRate: 1980,
    weeklyRate: 8999,
    securityDeposit: 2500,
    minAge: 23,
    includedMileage: "200 mi / day included",
    practicalSpecs: {
      make: "Mercedes",
      carType: "Luxury SUV",
      doors: 5,
      passengers: 5,
      gear: "Auto (9G-TRONIC)",
      luggages: 4,
    },
    specs: {
      engine: { label: "ENGINE", value: "4.0L V8", subvalue: "BITURBO" },
      power: { label: "POWER", value: "585 PS", subvalue: "430 kW" },
      torque: { label: "TORQUE", value: "850 Nm", subvalue: "627 lb-ft" },
      weight: { label: "WEIGHT", value: "2,560 kg", subvalue: "4MATIC" },
      topSpeed: { label: "TOP SPEED", value: "240 km/h", subvalue: "149 mph" },
      acceleration: { label: "0-100 KM/H", value: "4.5 s", subvalue: "AMG 4MATIC+" },
    },
  },
  {
    id: "porsche-gt3-rs",
    make: "PORSCHE",
    model: "911 GT3 RS",
    badge: "GT3 RS",
    category: "TRACK WEAPON",
    tagline: "BRED IN WEISSACH. UNLEASHED.",
    description:
      "Pure motorsport pedigree featuring DRS aero, magnesium wheels, and the intoxicating 9,000 RPM naturally aspirated scream.",
    cardShortDesc: "Naturally aspirated 4.0L boxer-6 with active DRS aerodynamic downforce.",
    builtFor: "UNADULTERATED SPEED.",
    themeColor: "#E63946", // Porsche Guards Red / Speed Racing
    accentRgb: "230, 57, 70",
    image: porscheGt3Rs,
    alt: "Racing yellow / red Porsche 911 GT3 RS with swan-neck wing",
    number: "06",
    dailyRate: 1650,
    originalDailyRate: 1850,
    weeklyRate: 9800,
    securityDeposit: 3000,
    minAge: 25,
    includedMileage: "120 mi / day included",
    practicalSpecs: {
      make: "Porsche",
      carType: "Track Weapon",
      doors: 2,
      passengers: 2,
      gear: "Auto (7-Speed PDK)",
      luggages: 2,
    },
    specs: {
      engine: { label: "ENGINE", value: "4.0L FLAT-6", subvalue: "NATURALLY ASP." },
      power: { label: "POWER", value: "525 PS", subvalue: "386 kW" },
      torque: { label: "TORQUE", value: "465 Nm", subvalue: "343 lb-ft" },
      weight: { label: "WEIGHT", value: "1,450 kg", subvalue: "DRY TRACK" },
      topSpeed: { label: "TOP SPEED", value: "296 km/h", subvalue: "184 mph" },
      acceleration: { label: "0-100 KM/H", value: "3.2 s", subvalue: "7-Speed PDK" },
    },
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Luxora Drive — Luxury & Supercar Rentals" },
      {
        name: "description",
        content:
          "Luxora Drive offers premier exotic and luxury supercar rentals with VIP airport handover and private concierge service.",
      },
    ],
  }),
  component: CarShowcasePage,
});

export type { CurrencyCode, CurrencyConfig };

export const currencies: CurrencyConfig[] = CURRENCIES;

export interface FlashSaleItem {
  id: string;
  badge: string;
  name: string;
  category: string;
  image: string;
  dailyRate: number;
  originalDailyRate: number;
  discount: string;
  monthlyRate: number;
  timerString: string;
  specs: {
    power: string;
    speed: string;
    accel: string;
  };
  carRef: CarItem;
}

export interface RentalCategory {
  id: string;
  title: string;
  count: string;
  image: string;
  isFlash?: boolean;
}

const rentalCategories: RentalCategory[] = [];

export interface PorscheProductCard {
  id: string;
  topBadge?: string;
  topBadgeTheme?: "dark" | "blue";
  category: string;
  categories?: string[];
  name: string;
  images: string[];
  dayMonthRate?: number;
  dailyRate: number;
  originalDailyRate: number;
  dailyDiscount: string;
  monthlyRate: number;
  originalMonthlyRate: number;
  monthlyDiscount: string;
  hasFlashTimer?: boolean;
  timerString?: string;
  isFlashSale?: boolean;
  flashSaleBadge?: string;
  flashSale?: {
    active: boolean;
    discountPercent?: number;
    dealPrice?: number;
    badgeText?: string;
    endsAt?: string;
  };
  featuredOnHome?: boolean;
  specs: {
    engine: string;
    power: string;
    speed: string;
    accel: string;
    gear: string;
    weight: string;
  };
  features: string[];
  description: string;
}

const porscheProductCards: PorscheProductCard[] = [];
const flashSaleItems: FlashSaleItem[] = [];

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

export interface RentalLocation {
  id: string;
  name: string;
  subtitle: string;
  carsAvailable: number;
  deliveryTime: string;
  x: number; // percentage X on map
  y: number; // percentage Y on map
}

const dubaiLocations: RentalLocation[] = [
  { id: "al-barsha", name: "Al Barsha", subtitle: "Hub near Mall of the Emirates", carsAvailable: 48, deliveryTime: "15 mins", x: 50, y: 22 },
];

// Shared FAQ list imported from @/data/faq
export interface CarBrandItem {
  id: string;
  name: string;
  count: string;
  logo?: string;
}

const allCarBrands: CarBrandItem[] = defaultBrands;

function CarShowcasePage() {
  const navigate = useNavigate();
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency();
  const { priceFilter, isActive: isPriceFilterOn, rangeLabel: priceFilterLabel, clearFilter: clearPriceFilter } = usePriceFilter();

  // Visiting Home automatically clears any active price filter
  useEffect(() => {
    clearPriceFilter();
  }, [clearPriceFilter]);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

  // Auto-close Currency (AED) dropdown when scrolling or tapping outside
  useEffect(() => {
    if (!isCurrencyDropdownOpen || typeof window === "undefined") return;
    const startScrollY = window.scrollY;
    const handleScroll = () => {
      if (Math.abs(window.scrollY - startScrollY) > 2) {
        setIsCurrencyDropdownOpen(false);
      }
    };
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest("[data-currency-dropdown]")) {
        setIsCurrencyDropdownOpen(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [isCurrencyDropdownOpen]);
  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isLocationsDropdownOpen, setIsLocationsDropdownOpen] = useState(false);

  const { isNavbarVisible: isHomeNavVisible, isScrolled: isHomeNavScrolled } = useNavbarScroll(() => {
    setIsCurrencyDropdownOpen(false);
    setIsBrandsDropdownOpen(false);
    setIsCategoriesDropdownOpen(false);
    setIsLocationsDropdownOpen(false);
  });
  const [activeLocationId, setActiveLocationId] = useState<string>("al-barsha");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileOpenSection, setMobileOpenSection] = useState<"brands" | "categories" | "locations" | "currency" | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Dynamic categories and cars from MongoDB / Admin Panel (No demo data)
  const [dynamicCategories, setDynamicCategories] = useState<RentalCategory[]>(() => {
    if (typeof window !== "undefined") {
      try {
        if (localStorage.getItem("luxora_cache_version") === "4") {
          const stored = localStorage.getItem("luxora_admin_categories");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              return parsed.map((c: any) => ({
                id: c.slug || categoryNameToSlug(c.name),
                title: (c.name || "").toUpperCase(),
                count: c.carsCount ? `${c.carsCount} Cars` : "Available",
                image: c.image || c.topCtaImage || lamboEvoCoupe,
                isFlash: c.slug?.includes("flash") || (c.name || "").toLowerCase().includes("flash")
              }));
            }
          }
        }
      } catch {}
    }
    return [];
  });

  const [dynamicCars, setDynamicCars] = useState<PorscheProductCard[]>(() => {
    if (!hasFullCarsInMemorySync()) return [];
    const cached = getCachedCarsSync();
    if (cached && cached.length > 0) {
      return sortCarsByOrder(cached).map((c: any) => {
        const mRate = c.monthlyRate || c.dailyRate * 22;
        const monthlyCalc = computeMonthlyDiscount(c.dailyRate, mRate, c.originalMonthlyRate);
        return {
          id: c.id,
          topBadge: c.brand?.toUpperCase(),
          category: c.category,
          categories: getCarCategories(c),
          name: c.name,
          images: Array.isArray(c.images) && c.images.length > 0 ? c.images : [],
          dailyRate: c.dailyRate,
          originalDailyRate: c.originalDailyRate || c.dailyRate,
          dailyDiscount:
            c.originalDailyRate && c.originalDailyRate > c.dailyRate
              ? `${Math.round(((c.originalDailyRate - c.dailyRate) / c.originalDailyRate) * 100)}% OFF`
              : "",
          monthlyRate: mRate,
          originalMonthlyRate: monthlyCalc.baseTotal,
          monthlyDiscount: monthlyCalc.discountPercent > 0 ? `SAVE ${monthlyCalc.discountPercent}%` : "",
        isFlashSale: Boolean(c.flashSale?.active),
        flashSaleBadge:
          c.flashSale?.badgeText ||
          (c.flashSale?.discountPercent ? `${c.flashSale.discountPercent}% FLASH DEAL` : ""),
        flashSale: c.flashSale
          ? {
              active: Boolean(c.flashSale.active),
              discountPercent: c.flashSale.discountPercent,
              dealPrice: c.flashSale.dealPrice,
              badgeText: c.flashSale.badgeText,
              endsAt: c.flashSale.endsAt ? String(c.flashSale.endsAt) : undefined,
            }
          : undefined,
        featuredOnHome: c.featuredOnHome !== false,
        specs: {
          engine: c.specs?.engine || "Twin-Turbo",
          power: c.specs?.power || "600 HP",
          speed: c.specs?.speed || "320 km/h",
          accel: c.specs?.accel || "3.2s",
          gear: c.specs?.gear || "Automatic",
          weight: c.specs?.weight || "1,500 kg",
        },
        features: c.features || [],
        description: c.description || "",
      };
    });
    }
    return [];
  });
  const [isLoadingCars, setIsLoadingCars] = useState<boolean>(() => !hasFullCarsInMemorySync());

  const [dynamicBrands, setDynamicBrands] = useState<CarBrandItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        if (localStorage.getItem("luxora_cache_version") === "4") {
          const stored = localStorage.getItem("luxora_admin_brands");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              return parsed.map((b: any) => ({
                id: b.slug || b.id,
                name: (b.name || "").toUpperCase(),
                count: b.carsCount ? `${b.carsCount} CARS` : "AVAILABLE",
                logo: b.logo || b.image
              }));
            }
          }
        }
      } catch {}
    }
    return [];
  });
  useEffect(() => {
    // Fetch live categories from Backend API
    getCategoriesServerFn()
      .then((serverCats) => {
        if (serverCats && serverCats.length > 0) {
          try { localStorage.setItem("luxora_admin_categories", JSON.stringify(serverCats)); } catch {}
          const mapped: RentalCategory[] = serverCats.map((c) => ({
            id: c.slug || categoryNameToSlug(c.name),
            title: c.name.toUpperCase(),
            count: c.carsCount !== undefined && c.carsCount !== "" ? `${c.carsCount} Cars` : "0 Cars",
            image: c.image || c.topCtaImage || lamboEvoCoupe,
            isFlash: c.slug?.includes("flash") || c.name.toLowerCase().includes("flash")
          }));
          setDynamicCategories(mapped);
        }
      })
      .catch(() => {});

    // Fetch live brands from Backend API
    getBrandsServerFn()
      .then((serverBrands) => {
        if (serverBrands && serverBrands.length > 0) {
          try { localStorage.setItem("luxora_admin_brands", JSON.stringify(serverBrands)); } catch {}
          setDynamicBrands(
            serverBrands.map((b: any) => ({
              id: b.slug || b.id,
              name: (b.name || "").toUpperCase(),
              count: b.carsCount !== undefined && b.carsCount !== "" ? `${b.carsCount} ${Number(b.carsCount) === 1 ? "CAR" : "CARS"}` : "0 CARS",
              logo: b.logo || b.image
            }))
          );
        }
      })
      .catch(() => {});

    // Fetch live cars from Backend API (fast slim list first so skeleton resolves quickly, then visible cards hydrate all images)
    getCarsServerFn({ data: { slim: true } })
      .then((serverCars) => {
        if (serverCars && serverCars.length > 0) {
          const converted: PorscheProductCard[] = serverCars.map((c) => {
            const mRate = c.monthlyRate || c.dailyRate * 22;
            const monthlyCalc = computeMonthlyDiscount(c.dailyRate, mRate, c.originalMonthlyRate);
            return {
              id: c.id,
              topBadge: c.brand?.toUpperCase(),
              category: c.category,
              categories: getCarCategories(c),
              name: c.name,
              images: Array.isArray(c.images) && c.images.length > 0 ? c.images : [],
              dailyRate: c.dailyRate,
              originalDailyRate: c.originalDailyRate || c.dailyRate,
              dailyDiscount:
                c.originalDailyRate && c.originalDailyRate > c.dailyRate
                  ? `${Math.round(((c.originalDailyRate - c.dailyRate) / c.originalDailyRate) * 100)}% OFF`
                  : "",
              monthlyRate: mRate,
              originalMonthlyRate: monthlyCalc.baseTotal,
              monthlyDiscount: monthlyCalc.discountPercent > 0 ? `SAVE ${monthlyCalc.discountPercent}%` : "",
              isFlashSale: Boolean(c.flashSale?.active),
              flashSaleBadge:
                c.flashSale?.badgeText ||
                (c.flashSale?.discountPercent ? `${c.flashSale.discountPercent}% FLASH DEAL` : ""),
              flashSale: c.flashSale
                ? {
                    active: Boolean(c.flashSale.active),
                    discountPercent: c.flashSale.discountPercent,
                    dealPrice: c.flashSale.dealPrice,
                    badgeText: c.flashSale.badgeText,
                    endsAt: c.flashSale.endsAt ? String(c.flashSale.endsAt) : undefined,
                  }
                : undefined,
              featuredOnHome: c.featuredOnHome !== false,
              specs: {
                engine: c.specs?.engine || "Twin-Turbo",
                power: c.specs?.power || "600 HP",
                speed: c.specs?.speed || "320 km/h",
                accel: c.specs?.accel || "3.2s",
                gear: c.specs?.gear || "Automatic",
                weight: c.specs?.weight || "1,500 kg",
              },
              features: c.features || [],
              description: c.description || "",
            };
          });

          // Exclusively show cars from Admin Panel / Backend API
          setDynamicCars(converted);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingCars(false));

    const unsubscribeCars = onCarsUpdated((updatedList) => {
      if (!updatedList || updatedList.length === 0) return;
      const imgMap = new Map(updatedList.map((u) => [u.id.toLowerCase(), u.images]));
      setDynamicCars((prev) =>
        prev.map((card) => {
          const imgs = imgMap.get(card.id.toLowerCase());
          if (
            imgs &&
            imgs.length > 0 &&
            (card.images.length === 0 ||
              (card.images.length === 1 && card.images[0] === luxoraLogoWhite) ||
              imgs.length > card.images.length)
          ) {
            return { ...card, images: imgs };
          }
          return card;
        })
      );
    });
    return () => {
      unsubscribeCars();
    };
  }, []);

  // Real-time 1s clock for Flash Deal countdowns & auto-expiry
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Filter dynamic cars on flash sale for the homepage flash deals section (automatically hides expired deals)
  const homeFlashCars = useMemo(() => {
    return dynamicCars.filter(
      (c) =>
        isFlashDealActiveNow(c.flashSale ?? { active: c.isFlashSale }, nowTick) &&
        matchesPriceFilter(c.dailyRate, priceFilter)
    );
  }, [dynamicCars, priceFilter, nowTick]);

  const bestRentedCars = useMemo(() => {
    return dynamicCars.filter((card) => card.featuredOnHome !== false);
  }, [dynamicCars]);

  const filteredBestRentedCars = useMemo(() => {
    return bestRentedCars.filter((card) => matchesPriceFilter(card.dailyRate, priceFilter));
  }, [bestRentedCars, priceFilter]);

  // Pagination for "OUR BEST RENTED": starts at 4 cars, View More reveals the rest
  const [visibleBestRentedCount, setVisibleBestRentedCount] = useState<number>(4);

  // Intro Loading Animation Phase: "loading" -> "tearing" -> "done"
  // Consistent initial state prevents React SSR hydration mismatches
  const [introPhase, setIntroPhase] = useState<"loading" | "tearing" | "done">("loading");

  useEffect(() => {
    try {
      if (sessionStorage.getItem("luxora_intro_has_played") === "true") {
        setIntroPhase("done");
      }
    } catch {
      // sessionStorage unavailable
    }
  }, []);

  // Stages inside the "loading" phase:
  // "driving": car enters from right & brakes into dead-center (~0 - 2.0s)
  // "drawing": Luxora logo draws directly over the car (~2.0s - 3.4s)
  // "fading": car behind the logo fades away completely (~3.4s - 4.8s)
  const [introStage, setIntroStage] = useState<"driving" | "drawing" | "fading">("driving");

  const triggerPaperTear = useCallback(() => {
    setIntroPhase((prev) => {
      if (prev === "loading") {
        try {
          sessionStorage.setItem("luxora_intro_has_played", "true");
        } catch {
          // ignore
        }
        setTimeout(() => {
          setIntroPhase("done");
        }, 1350);
        return "tearing";
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    if (introPhase !== "loading") return;

    // 2.0s: Supercar stops dead center -> Luxora logo draws on top of car
    const drawTimer = setTimeout(() => {
      setIntroStage("drawing");
    }, 2000);

    // 3.4s: Behind the drawn logo, car gradually fades out
    const fadeTimer = setTimeout(() => {
      setIntroStage("fading");
    }, 3400);

    // 4.8s: Automatically tear page downwards from top to reveal website
    const openTimer = setTimeout(() => {
      triggerPaperTear();
    }, 4800);

    return () => {
      clearTimeout(drawTimer);
      clearTimeout(fadeTimer);
      clearTimeout(openTimer);
    };
  }, [introPhase, triggerPaperTear]);

  const toggleMobileSection = (section: "brands" | "categories" | "locations" | "currency") => {
    setMobileOpenSection((prev) => (prev === section ? null : section));
  };

  // Prevent background scroll and bleed-through when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const currentCurrencyConfig =
    currencies.find((c) => c.code === selectedCurrency) ?? currencies[0]!;

  const formatPrice = (usdAmount: number): string => {
    const converted = Math.round(usdAmount * currentCurrencyConfig.rate);
    return `${currentCurrencyConfig.symbol}${converted.toLocaleString()}`;
  };

  const [currentIndex, setCurrentIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [transitionDirection, setTransitionDirection] = useState<"next" | "prev">("next");
  const [animKey, setAnimKey] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [progress, setProgress] = useState(0);
  const [heroSearchQuery, setHeroSearchQuery] = useState("");
  const [isHeroSearchOpen, setIsHeroSearchOpen] = useState(false);
  const heroSearchRef = useRef<HTMLDivElement | null>(null);

  const heroSearchResults = useMemo(() => {
    const q = heroSearchQuery.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set<string>();
    return dynamicCars.filter((car) => {
      if (!car?.id || seen.has(car.id)) return false;
      const matches = (car.name || "").toLowerCase().includes(q);
      if (matches) {
        seen.add(car.id);
      }
      return matches;
    });
  }, [dynamicCars, heroSearchQuery]);
  const [bookingCar, setBookingCar] = useState<CarItem | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingForm, setBookingForm] = useState({
    pickupDate: "2026-11-20",
    returnDate: "2026-11-23",
    location: "International Airport (VIP Terminal Handover)",
    name: "",
    phone: "",
  });
  const [enquiryCar, setEnquiryCar] = useState<EnquiryCarSummary | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData>(() => getSavedSiteSettingsSync());

  useEffect(() => {
    getSiteSettingsServerFn()
      .then((s) => {
        if (s) setSiteSettings(s);
      })
      .catch(() => {});

    const onUpdated = (e: Event) => {
      const custom = e as CustomEvent<SiteSettingsData>;
      if (custom?.detail) setSiteSettings(custom.detail);
      else setSiteSettings(getSavedSiteSettingsSync());
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "luxora_site_settings") setSiteSettings(getSavedSiteSettingsSync());
    };
    window.addEventListener("luxora:settings-updated", onUpdated);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("luxora:settings-updated", onUpdated);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Dedicated Car Details Page / Modal state (opened via yellow arrow button)
  const [selectedCarDetails, setSelectedCarDetails] = useState<PorscheProductCard | null>(null);

  // Product cards multi-image carousel state
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});
  const { getDragProps: getCardDragProps, getImageStyle: getCardImageStyle, consumeSuppressedClick: consumeCardSuppressedClick } = useDragSlider(25);
  const { getDragProps: getModalDragProps, getImageStyle: getModalImageStyle } = useDragSlider(25);

  // Dragging / swiping state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  // Live ticking countdown timer for flash sale
  const [flashSaleSeconds, setFlashSaleSeconds] = useState<Record<string, number>>({
    "nissan-patrol-lv-2026": 4 * 3600 + 15 * 60 + 30,
    "lambo-huracan-tiffany": 2 * 3600 + 10 * 60 + 40,
    "lambo-huracan-yellow": 1 * 3600 + 25 * 60 + 0,
    "defender-v8-white": 3 * 3600 + 45 * 60 + 15,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setFlashSaleSeconds((prev) => {
        const next: Record<string, number> = {};
        for (const [k, v] of Object.entries(prev)) {
          next[k] = v > 0 ? v - 1 : 24 * 3600;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatFlashTimer = (totalSec: number): string => {
    return formatFlashHoursTimer(totalSec);
  };

  const transitionTimerRef = useRef<NodeJS.Timeout | null>(null);

  const car = fleet[currentIndex];
  const exitingCar = exitingIndex !== null ? fleet[exitingIndex] : null;

  const autoPlayDuration = 5200; // 5.2 seconds per slide
  const progressIntervalMs = 50;

  const startTransition = useCallback(
    (nextIdx: number, dir: "next" | "prev") => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
      setExitingIndex(currentIndex);
      setCurrentIndex(nextIdx);
      setTransitionDirection(dir);
      setAnimKey((k) => k + 1);
      setProgress(0);

      // Reset exiting car after 680ms animation finishes
      transitionTimerRef.current = setTimeout(() => {
        setExitingIndex(null);
      }, 680);
    },
    [currentIndex],
  );

  const goToNext = useCallback(() => {
    const nextIdx = (currentIndex + 1) % fleet.length;
    startTransition(nextIdx, "next");
  }, [currentIndex, startTransition]);

  const goToPrev = useCallback(() => {
    const prevIdx = (currentIndex - 1 + fleet.length) % fleet.length;
    startTransition(prevIdx, "prev");
  }, [currentIndex, startTransition]);

  const selectCar = (index: number) => {
    if (index === currentIndex) return;
    startTransition(index, index > currentIndex ? "next" : "prev");
  };

  // Product Card multi-image slider handlers (all proxy image URLs arrive in initial response)
  const ensureCardImagesHydrated = (_cardId: string) => {};

  const handleCardNextImage = (cardId: string, totalImages?: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    ensureCardImagesHydrated(cardId);
    const fallbackLen = dynamicCars.find((c) => c.id === cardId)?.images?.length || 1;
    const len = Math.max(1, totalImages || fallbackLen);
    setCardImageIndices((prev) => ({
      ...prev,
      [cardId]: ((prev[cardId] || 0) + 1) % len,
    }));
  };

  const handleCardPrevImage = (cardId: string, totalImages?: number, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    ensureCardImagesHydrated(cardId);
    const fallbackLen = dynamicCars.find((c) => c.id === cardId)?.images?.length || 1;
    const len = Math.max(1, totalImages || fallbackLen);
    setCardImageIndices((prev) => ({
      ...prev,
      [cardId]: ((prev[cardId] || 0) - 1 + len) % len,
    }));
  };

  // Auto-play timer
  useEffect(() => {
    if (!isAutoPlay || isDragging || exitingIndex !== null) return;

    const timer = setInterval(() => {
      setProgress((old) => {
        const next = old + (progressIntervalMs / autoPlayDuration) * 100;
        if (next >= 100) {
          goToNext();
          return 0;
        }
        return next;
      });
    }, progressIntervalMs);

    return () => clearInterval(timer);
  }, [isAutoPlay, isDragging, exitingIndex, goToNext]);

  // Touch and Mouse drag gesture listeners
  const handlePointerDown = (clientX: number) => {
    if (exitingIndex !== null) return;
    setIsDragging(true);
    setDragStartX(clientX);
    setDragOffsetX(0);
  };

  const handlePointerMove = (clientX: number) => {
    if (!isDragging) return;
    const diff = clientX - dragStartX;
    // Elastic constraint during active user drag
    setDragOffsetX(diff * 0.85);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    const threshold = 55; // pixels to trigger slide change
    if (dragOffsetX < -threshold) {
      goToNext();
    } else if (dragOffsetX > threshold) {
      goToPrev();
    }
    setIsDragging(false);
    setDragOffsetX(0);
  };

  // Calculate dynamic opacity of name while user is dragging
  // As the user drags left or right, the name visibly fades out / disappears
  const dragRatio = Math.min(Math.abs(dragOffsetX) / 75, 1);
  const nameDragOpacity = isDragging ? Math.max(0, 1 - dragRatio * 1.5) : 1;
  const nameDragY = isDragging ? -dragRatio * 35 : 0;

  const handleBookProductCard = (card: PorscheProductCard) => {
    setBookingCar({
      id: card.id,
      make: "PORSCHE",
      model: card.name.replace("Porsche ", ""),
      badge: "GT3 RS",
      category: card.category,
      tagline: card.topBadge || "PREMIUM FLEET",
      description:
        "The Porsche 911 GT3 RS features motorsport aerodynamic downforce and a 9,000 RPM high-revving naturally aspirated engine.",
      cardShortDesc: "Clubsport roll-cage, carbon-ceramic brakes, and active DRS rear wing.",
      builtFor: "BORN FOR RACETRACK & OPEN ROAD.",
      themeColor: "#FFCC00",
      accentRgb: "255, 204, 0",
      image: porscheGt3Rs,
      alt: card.name,
      number: "04",
      dailyRate: card.dailyRate,
      originalDailyRate: card.originalDailyRate,
      weeklyRate: card.monthlyRate ? Math.round(card.monthlyRate / 4) : 4800,
      securityDeposit: 2000,
      minAge: 25,
      includedMileage: "150 mi / day included",
      practicalSpecs: {
        make: "Porsche",
        carType: card.category,
        doors: 2,
        passengers: 2,
        gear: "Auto (7-Speed PDK)",
        luggages: 2,
      },
      specs: {
        engine: { label: "ENGINE", value: "4.0L FLAT-6", subvalue: "NATURALLY ASPIRATED" },
        power: { label: "POWER", value: "525 PS", subvalue: "386 kW" },
        torque: { label: "TORQUE", value: "465 Nm", subvalue: "343 lb-ft" },
        weight: { label: "WEIGHT", value: "1,450 kg", subvalue: "DIN WEIGHT" },
        topSpeed: { label: "TOP SPEED", value: "296 km/h", subvalue: "184 mph" },
        acceleration: { label: "0-100 KM/H", value: "3.2 s", subvalue: "0-60 in 3.0s" },
      },
    });
  };

  return (
    <main
      className={`w-full bg-[#0a0b0e] text-neutral-100 select-none relative overflow-x-clip ${
        introPhase === "tearing" ? "animate-paper-reveal" : ""
      }`}
    >
      {USE_TEMPORARY_CHRISTMAS_HERO && <SnowfallOverlay />}
      {/* 
        Intro Loading Animation & Page Tear Transition ("Pages jaise fat rha ho"):
        - Fullscreen pure black view displaying loading.gif
        - Automatically starts paper tear after loading.gif duration (or when user clicks SKIP / screen)
        - Dramatic page tear effect splitting into two ragged tearing halves that curl away
      */}
      {/* 
        Intro Loading Animation & Transition:
        1. loading.webp supercar enters from right & brakes dead center
        2. Supercar morphs into Luxora white logo with luminous flash
        3. "LUXORA DRIVE" brand name emerges below
        4. Screen tears open with paper-tear transition revealing the website
      */}
      {introPhase !== "done" && (
        <div className="page-tear-wrapper">
          {introPhase === "loading" && (
            <div
              onClick={triggerPaperTear}
              className="fixed inset-0 z-[99998] bg-[#060709] flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden"
            >
              {/* Solid Pure Black Background & Subtle Horizon Line (No surrounding lighting behind logo) */}
              <div className="absolute inset-0 bg-[#060709] pointer-events-none" />
              <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/20 to-transparent translate-y-16 md:translate-y-24 pointer-events-none" />

              {/* Main Animated Stage Container */}
              <div className="relative w-full max-w-4xl px-4 flex flex-col items-center justify-center min-h-[380px] md:min-h-[460px]">
                {/* Container for Car and Overlay Logo */}
                <div className="relative w-full flex items-center justify-center">
                  {/* 1. Supercar Driving In from Right and then Car Fading Behind Logo */}
                  <div
                    className={`relative z-20 flex items-center justify-center w-full ${
                      introStage === "driving"
                        ? "animate-intro-car-drive"
                        : introStage === "fading"
                        ? "animate-intro-car-fade-behind"
                        : ""
                    }`}
                  >
                    {/* Ground shadow beneath tires */}
                    <div className="absolute -bottom-4 md:-bottom-6 left-1/2 -translate-x-1/2 w-4/5 h-8 bg-black/90 blur-xl rounded-full pointer-events-none" />

                    {/* Supercar Image (facing left, driving forward) */}
                    <img
                      src={loadingWebp}
                      alt="Luxora Supercar"
                      className="w-full max-w-[540px] md:max-w-[720px] h-auto object-contain select-none pointer-events-none drop-shadow-[0_15px_30px_rgba(0,0,0,0.95)]"
                    />

                    {/* Forward Headlight Beam shooting left while driving */}
                    {introStage === "driving" && (
                      <div className="absolute left-[2%] top-[56%] -translate-y-1/2 w-48 md:w-72 h-16 md:h-24 bg-gradient-to-l from-amber-200/50 via-white/30 to-transparent blur-md -skew-y-3 pointer-events-none animate-intro-headlight" />
                    )}
                  </div>

                  {/* 2. Logo Drawing directly on top of the car (Clean White Logo, NO surrounding lighting) */}
                  {introStage !== "driving" && (
                    <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
                      <div className="animate-intro-logo-draw flex items-center justify-center">
                        <img
                          src={luxoraLogoWhite}
                          alt="Luxora Logo"
                          className="h-20 sm:h-28 md:h-36 w-auto object-contain"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Top Right Skip Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerPaperTear();
                }}
                className="absolute top-4 sm:top-6 right-4 sm:right-8 z-50 flex items-center gap-2 bg-neutral-900/80 hover:bg-neutral-800 text-neutral-300 hover:text-white px-3.5 py-1.5 rounded-full border border-neutral-700/80 backdrop-blur-md text-xs font-bold uppercase tracking-wider transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-lg"
              >
                <span>SKIP</span>
                <span className="text-[#FFE600] font-black">→</span>
              </button>

              {/* Bottom Subtle Tap Hint */}
              <div className="absolute bottom-5 inset-x-0 flex justify-center items-center pointer-events-none z-40">
                <span className="text-[10px] tracking-widest text-neutral-400 uppercase font-mono bg-black/60 px-3 py-1 rounded-full border border-neutral-800/80 backdrop-blur-xs">
                  Tap anywhere to enter
                </span>
              </div>
            </div>
          )}

          {introPhase === "tearing" && (
            <div className="fixed inset-0 z-[99999] pointer-events-none overflow-hidden">
              {/* Left Tearing Page Half (Gripped from top & pulled left/down) */}
              <div className="page-tear-left animate-paper-tear-left">
                <div className="w-full h-full bg-[#060709] flex flex-col items-center justify-center relative overflow-hidden select-none">
                  <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
                  <div className="flex items-center justify-center">
                    <img
                      src={luxoraLogoWhite}
                      alt=""
                      className="h-20 sm:h-28 md:h-36 w-auto object-contain brightness-110 drop-shadow-[0_0_30px_rgba(255,230,0,0.5)]"
                    />
                  </div>
                </div>
              </div>

              {/* Right Tearing Page Half (Gripped from top & pulled right/down) */}
              <div className="page-tear-right animate-paper-tear-right">
                <div className="w-full h-full bg-[#060709] flex flex-col items-center justify-center relative overflow-hidden select-none">
                  <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
                  <div className="flex items-center justify-center">
                    <img
                      src={luxoraLogoWhite}
                      alt=""
                      className="h-20 sm:h-28 md:h-36 w-auto object-contain brightness-110 drop-shadow-[0_0_30px_rgba(255,230,0,0.5)]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 
        Full-Screen Mobile Menu Drawer:
        - Covers 100% of viewport (inset-0, 100dvh) with deep sleek dark background
        - Completely blocks and hides all background content (hero section, cars, etc.)
        - Dedicated top bar with Luxora Drive Logo and Close (X) button
      */}
      {isMobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 w-full h-full h-[100dvh] min-h-[100dvh] bg-[#0c0d12] text-white z-[99999] flex flex-col overflow-hidden select-auto animate-in fade-in duration-150">
          {/* Mobile Drawer Top Bar */}
          <div className="w-full px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between border-b border-neutral-800 bg-[#0c0d12] shrink-0">
            <a
              href="#home"
              onClick={() => {
                clearPriceFilter();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center cursor-pointer"
              aria-label="Luxora Drive Home"
            >
              <img
                src={luxoraLogoWhite}
                alt="Luxora Drive"
                className="h-8 sm:h-10 w-auto object-contain"
              />
            </a>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close Navigation Menu"
              className="w-10 h-10 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Mobile Drawer Scrollable Navigation */}
          <div className="flex-1 overflow-y-auto px-6 py-6 bg-[#0c0d12] overscroll-contain">
            <nav className="flex flex-col gap-2 text-sm font-normal uppercase tracking-wider text-neutral-200 pb-20">
              <a
                href="#home"
                onClick={() => {
                  clearPriceFilter();
                  setIsMobileMenuOpen(false);
                }}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                HOME
              </a>

              <Link
                to="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                ABOUT US
              </Link>

              {/* ALL BRANDS Accordion */}
              <div className="border-b border-neutral-800/80">
                <button
                  type="button"
                  onClick={() => toggleMobileSection("brands")}
                  className="w-full flex items-center justify-between py-2.5 text-left uppercase text-neutral-200 hover:text-[#FFE600] transition-colors cursor-pointer"
                >
                  <span>ALL BRANDS</span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                      mobileOpenSection === "brands" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {mobileOpenSection === "brands" && (
                  <div className="pb-3 pt-1 grid grid-cols-2 gap-x-3 gap-y-1.5 animate-in fade-in duration-150">
                    {dynamicBrands.map((brand) => {
                      const liveBrandCount =
                        dynamicCars.length > 0
                          ? dynamicCars.filter((c) => carMatchesBrand(c, brand.id, brand.name)).length
                          : null;
                      const displayBrandCount =
                        liveBrandCount !== null
                          ? `${liveBrandCount} ${liveBrandCount === 1 ? "CAR" : "CARS"}`
                          : brand.count;
                      return (
                      <Link
                        key={brand.id}
                        to="/brands/$brandSlug"
                        params={{ brandSlug: brand.id }}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2 py-1.5 px-2 hover:bg-neutral-900 transition-colors border-b border-neutral-800/60 cursor-pointer"
                      >
                        <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                          {brand.logo ? (
                            <img
                              src={brand.logo}
                              alt={brand.name}
                              className="w-full h-full object-contain"
                              loading="lazy"
                            />
                          ) : (
                            <span className="text-xs font-black text-[#FFE600]">
                              {brand.name[0]}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-medium text-[11px] text-neutral-200 hover:text-[#FFE600] transition-colors truncate">
                            {brand.name}
                          </span>
                          <span className="text-[9px] text-neutral-500 font-normal">
                            {displayBrandCount}
                          </span>
                        </div>
                      </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <Link
                to="/flash-deals"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-[#FFE600] hover:text-amber-400 py-2.5 border-b border-neutral-800/80"
              >
                FLASH DEALS
              </Link>

              <Link
                to="/lease-to-own"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                LEASE TO OWN
              </Link>

              {/* CATEGORIES Accordion */}
              <div className="border-b border-neutral-800/80">
                <button
                  type="button"
                  onClick={() => toggleMobileSection("categories")}
                  className="w-full flex items-center justify-between py-2.5 text-left uppercase text-neutral-200 hover:text-[#FFE600] transition-colors cursor-pointer"
                >
                  <span>CATEGORIES</span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                      mobileOpenSection === "categories" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {mobileOpenSection === "categories" && (
                  <div className="pb-3 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 animate-in fade-in duration-150">
                    {dynamicCategories.map((item) => (
                      <Link
                        key={item.id}
                        to="/categories/$categorySlug"
                        params={{ categorySlug: item.id }}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-1.5 py-1.5 text-[11px] font-normal text-neutral-300 hover:text-[#FFE600] transition-colors border-b border-neutral-800/60"
                      >
                        <span className="text-xs text-neutral-500">&gt;</span>
                        <span className="truncate">{item.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* LOCATIONS Accordion */}
              <div className="border-b border-neutral-800/80">
                <button
                  type="button"
                  onClick={() => toggleMobileSection("locations")}
                  className="w-full flex items-center justify-between py-2.5 text-left uppercase text-neutral-200 hover:text-[#FFE600] transition-colors cursor-pointer"
                >
                  <span>LOCATIONS</span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                      mobileOpenSection === "locations" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {mobileOpenSection === "locations" && (
                  <div className="pb-3 pt-1 animate-in fade-in duration-150">
                    <div className="flex flex-col">
                      {dubaiLocations.map((loc) => (
                        <a
                          key={loc.id}
                          href="#locations"
                          onClick={() => {
                            setActiveLocationId(loc.id);
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex items-center gap-1.5 py-1.5 text-[11px] font-normal text-neutral-300 hover:text-[#FFE600] transition-colors"
                        >
                          <span className="text-xs text-neutral-500">&gt;</span>
                          <span className="truncate">{loc.name}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* CURRENCY Accordion */}
              <div className="border-b border-neutral-800/80">
                <button
                  type="button"
                  onClick={() => toggleMobileSection("currency")}
                  className="w-full flex items-center justify-between py-2.5 text-left uppercase text-neutral-200 hover:text-[#FFE600] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span>CURRENCY</span>
                    <span className="text-xs font-normal text-neutral-400 lowercase">
                      ({currentCurrencyConfig.code} - {currentCurrencyConfig.symbol})
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                      mobileOpenSection === "currency" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {mobileOpenSection === "currency" && (
                  <div className="pb-3 pt-2 grid grid-cols-4 gap-1.5 animate-in fade-in duration-150">
                    {currencies.map((curr) => (
                      <button
                        key={curr.code}
                        type="button"
                        onClick={() => {
                          setSelectedCurrency(curr.code);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-none text-xs font-normal uppercase border transition-all ${
                          selectedCurrency === curr.code
                            ? "bg-[#FFE600] text-black border-[#FFE600] font-bold"
                            : "bg-neutral-900 text-neutral-300 border-neutral-800 hover:bg-neutral-800"
                        }`}
                      >
                        <span>{curr.flag}</span>
                        <span>{curr.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/services"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                OUR SERVICES
              </Link>

              <Link
                to="/blogs"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                BLOGS
              </Link>

              <Link
                to="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-white py-2.5 flex items-center gap-2 hover:text-[#FFE600] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#FFE600]" />
                <span>CONTACT US</span>
              </Link>
            </nav>
          </div>
        </div>
      )}

      {/* 
        Hero Showcase Section:
        - Full viewport studio with dynamic car-matched diagonal patti
        - Centered car with brand name partially behind
        - Swipe / Drag gesture interactive studio
      */}
      <section
        id="home"
        className={
          USE_TEMPORARY_CHRISTMAS_HERO
            ? "w-full flex flex-col bg-[#07080b] select-none relative overflow-x-clip z-30"
            : "car-showroom-fullscreen min-h-screen w-full flex flex-col justify-between select-none relative overflow-x-clip z-30"
        }
      >
        {/* 
          Background Hero Video (temporarily hidden when USE_TEMPORARY_CHRISTMAS_HERO is enabled):
          - Plays seamlessly behind the luxury hero stage
          - On large screens (lg, xl, 2xl), precisely focused on the car
        */}
        {!USE_TEMPORARY_CHRISTMAS_HERO && (
          <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="w-full h-full object-cover object-center lg:object-[50%_62%] xl:object-[50%_58%] 2xl:object-[50%_55%] scale-100 lg:scale-105 transition-all duration-700 opacity-85"
            >
              <source src={heroVideo} type="video/mp4" />
            </video>
            {/* Subtle cinematic gradient overlays: light & balanced so video stays visible and vibrant */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080b]/90 via-black/40 to-[#07080b]/50" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.5)_90%)]" />
          </div>
        )}

        {/* 
        Navbar: Fully transparent (no background color, no glass blur, completely transparent)
        Buttons: Home, All brands, Flash Sale, Categories, Locations, Blogs, Contact US
        Currency Dropdown: AED, USD, EUR (updates all prices across the site)
      */}
        <header
          className={`fixed top-0 left-0 right-0 z-50 w-full px-4 sm:px-8 lg:px-12 py-4 sm:py-5 flex items-center justify-between transition-all duration-300 ease-out ${
            isHomeNavScrolled
              ? "bg-[#0a0c14]/95 backdrop-blur-md border-b border-neutral-800/90 shadow-2xl"
              : USE_TEMPORARY_CHRISTMAS_HERO
                ? "bg-white/65 backdrop-blur-md border-b border-white/40 shadow-sm"
                : "bg-transparent border-none shadow-none backdrop-blur-none"
          } ${isHomeNavVisible || isMobileMenuOpen ? "translate-y-0" : "-translate-y-full pointer-events-none"}`}
        >
          {/* Brand Logo: Dark logo over translucent frosty bar at y=0; white logo on scrolled dark header */}
          <a
            href="#home"
            onClick={() => clearPriceFilter()}
            className={`flex items-center cursor-pointer group shrink-0 transition-opacity duration-300 ${
              introPhase === "loading" ? "opacity-0" : "opacity-100"
            }`}
            aria-label="Luxora Drive Home"
          >
            <img
              src={USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? luxoraLogo : luxoraLogoWhite}
              alt="Luxora Drive"
              className="h-8 sm:h-10 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </a>

          {/* Full Desktop Navigation: Black text over transparent festive hero at y=0; light text on scrolled dark header */}
          <nav
            className={`hidden xl:flex items-center gap-6 lg:gap-7 text-xs tracking-wider transition-colors ${
              USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled
                ? "text-black font-medium"
                : "text-neutral-300 font-normal"
            }`}
          >
            <a
              href="#home"
              onClick={() => clearPriceFilter()}
              className={`uppercase transition-colors cursor-pointer ${
                USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "hover:text-neutral-700" : "hover:text-white"
              }`}
            >
              HOME
            </a>
            <Link
              to="/about"
              className={`uppercase transition-colors cursor-pointer ${
                USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "hover:text-neutral-700" : "hover:text-white"
              }`}
            >
              ABOUT US
            </Link>

            {/* All Brands Dropdown in Mega Grid */}
            <div
              className="relative"
              onMouseEnter={() => setIsBrandsDropdownOpen(true)}
              onMouseLeave={() => setIsBrandsDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsBrandsDropdownOpen((prev) => !prev)}
                className={`uppercase transition-colors cursor-pointer flex items-center gap-1 py-1 ${
                  USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "hover:text-neutral-700" : "hover:text-white"
                }`}
              >
                <span>BRAND</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${
                    USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "text-black" : "text-neutral-400"
                  } ${isBrandsDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isBrandsDropdownOpen && (
                <div
                  className="absolute left-0 lg:-left-32 xl:-left-56 2xl:-left-64 top-full mt-0 w-[860px] xl:w-[1040px] 2xl:w-[1140px] max-w-[calc(100vw-2rem)] bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-4 px-4 z-50 animate-in fade-in duration-100 max-h-[80vh] overflow-y-auto"
                  onMouseEnter={() => setIsBrandsDropdownOpen(true)}
                  onMouseLeave={() => setIsBrandsDropdownOpen(false)}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                    {dynamicBrands.map((brand) => {
                      const liveBrandCount =
                        dynamicCars.length > 0
                          ? dynamicCars.filter((c) => carMatchesBrand(c, brand.id, brand.name)).length
                          : null;
                      const displayBrandCount =
                        liveBrandCount !== null
                          ? `${liveBrandCount} ${liveBrandCount === 1 ? "CAR" : "CARS"}`
                          : brand.count;
                      return (
                      <Link
                        key={brand.id}
                        to="/brands/$brandSlug"
                        params={{ brandSlug: brand.id }}
                        onClick={() => setIsBrandsDropdownOpen(false)}
                        className="group flex flex-col items-center justify-center text-center gap-1.5 py-2.5 px-1.5 hover:bg-neutral-800/70 transition-colors border border-neutral-800/50 hover:border-neutral-700 cursor-pointer"
                      >
                        <div className="w-12 h-12 xl:w-14 xl:h-14 flex items-center justify-center shrink-0">
                          {brand.logo ? (
                            <img
                              src={brand.logo}
                              alt={brand.name}
                              className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-110"
                              loading="lazy"
                            />
                          ) : (
                            <span className="text-base font-black text-[#FFE600]">
                              {brand.name[0]}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col items-center min-w-0 w-full">
                          <span className="font-medium text-[11px] text-neutral-100 group-hover:text-[#FFE600] transition-colors tracking-tight leading-tight text-center break-words w-full">
                            {brand.name}
                          </span>
                          <span className="text-[9px] text-neutral-400 font-normal mt-0.5">
                            {displayBrandCount}
                          </span>
                        </div>
                      </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/flash-deals"
              className={`uppercase transition-colors cursor-pointer ${
                USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled
                  ? "text-black hover:text-neutral-700"
                  : "font-normal text-[#FFE600] hover:text-amber-400"
              }`}
            >
              DEALS
            </Link>

            <Link
              to="/lease-to-own"
              className={`uppercase transition-colors cursor-pointer whitespace-nowrap ${
                USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "hover:text-neutral-700" : "hover:text-white"
              }`}
            >
              LEASE TO OWN
            </Link>

            {/* Categories Dropdown in Two Vertical Columns */}
            <div
              className="relative"
              onMouseEnter={() => setIsCategoriesDropdownOpen(true)}
              onMouseLeave={() => setIsCategoriesDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsCategoriesDropdownOpen((prev) => !prev)}
                className={`uppercase transition-colors cursor-pointer flex items-center gap-1 py-1 ${
                  USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "hover:text-neutral-700" : "hover:text-white"
                }`}
              >
                <span>CATEGORIES</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${
                    USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "text-black" : "text-neutral-400"
                  } ${isCategoriesDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isCategoriesDropdownOpen && (
                <div
                  className="absolute left-0 top-full mt-0 w-[420px] sm:w-[500px] bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-4 px-6 z-50 animate-in fade-in duration-100"
                  onMouseEnter={() => setIsCategoriesDropdownOpen(true)}
                  onMouseLeave={() => setIsCategoriesDropdownOpen(false)}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                    {dynamicCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        to="/categories/$categorySlug"
                        params={{ categorySlug: cat.id }}
                        onClick={() => setIsCategoriesDropdownOpen(false)}
                        className="group flex items-center gap-2 py-2 text-neutral-300 hover:text-[#FFE600] transition-colors cursor-pointer border-b border-neutral-800/80"
                      >
                        <span className="font-normal text-xs text-neutral-500 group-hover:text-[#FFE600] transition-colors select-none">
                          &gt;
                        </span>
                        <span className="font-medium text-xs sm:text-[13px] tracking-tight">
                          {cat.title}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Locations Dropdown in Two Columns */}
            <div
              className="relative"
              onMouseEnter={() => setIsLocationsDropdownOpen(true)}
              onMouseLeave={() => setIsLocationsDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsLocationsDropdownOpen((prev) => !prev)}
                className={`uppercase transition-colors cursor-pointer flex items-center gap-1 py-1 ${
                  USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "hover:text-neutral-700" : "hover:text-white"
                }`}
              >
                <span>LOCATIONS</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${
                    USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "text-black" : "text-neutral-400"
                  } ${isLocationsDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isLocationsDropdownOpen && (
                <div
                  className="absolute left-0 top-full mt-0 w-56 bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-3 px-5 z-50 animate-in fade-in duration-100"
                  onMouseEnter={() => setIsLocationsDropdownOpen(true)}
                  onMouseLeave={() => setIsLocationsDropdownOpen(false)}
                >
                  <div className="flex flex-col">
                    {dubaiLocations.map((loc) => (
                      <a
                        key={loc.id}
                        href="#locations"
                        onClick={() => {
                          setActiveLocationId(loc.id);
                          setIsLocationsDropdownOpen(false);
                        }}
                        className="group flex items-center gap-2 py-2 text-neutral-300 hover:text-[#FFE600] transition-colors cursor-pointer"
                      >
                        <span className="font-normal text-xs text-neutral-500 group-hover:text-[#FFE600] transition-colors select-none">
                          &gt;
                        </span>
                        <span className="font-normal text-xs sm:text-[13px] tracking-tight">
                          {loc.name}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Link
              to="/services"
              className={`uppercase transition-colors cursor-pointer ${
                USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "hover:text-neutral-700" : "hover:text-white"
              }`}
            >
              SERVICES
            </Link>
            <Link
              to="/blogs"
              className={`uppercase transition-colors cursor-pointer ${
                USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "hover:text-neutral-700" : "hover:text-white"
              }`}
            >
              BLOGS
            </Link>
            <Link
              to="/contact"
              className={`uppercase transition-colors cursor-pointer ${
                USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled
                  ? "text-black hover:text-neutral-700"
                  : "font-normal text-[#FFE600] hover:text-white"
              }`}
            >
              CONTACT
            </Link>
          </nav>

          {/* Right Action: Filter + Currency Dropdown + Contact Button + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Price Range & Currency Filter Button (Left of Currency) */}
            <PriceFilterControl
              activeCurrency={selectedCurrency}
              onCurrencyChange={setSelectedCurrency}
              canShowIntroHint={introPhase === "done"}
              lightSurface={USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled}
            />

            {/* Currency Switcher Dropdown (Hover + Click like Categories) */}
            <div
              className="relative"
              data-currency-dropdown
              onMouseEnter={() => setIsCurrencyDropdownOpen(true)}
              onMouseLeave={() => setIsCurrencyDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsCurrencyDropdownOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 text-xs uppercase px-3 py-1.5 rounded-none border shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95 ${
                  USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled
                    ? "bg-transparent hover:bg-black/10 text-black font-medium border-black/30"
                    : "bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 font-normal border-neutral-700"
                }`}
              >
                <span className="xl:hidden">{currentCurrencyConfig.flag}</span>
                <span>{currentCurrencyConfig.code}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "text-black" : "text-neutral-400"
                  } ${isCurrencyDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isCurrencyDropdownOpen && (
                <div
                  className="absolute right-0 top-full mt-0 w-44 bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-1.5 z-50 animate-in fade-in duration-100"
                  onMouseEnter={() => setIsCurrencyDropdownOpen(true)}
                  onMouseLeave={() => setIsCurrencyDropdownOpen(false)}
                >
                  <div className="px-3 py-1 text-[10px] font-normal text-neutral-500 uppercase tracking-wider border-b border-neutral-800">
                    Select Currency
                  </div>
                  {currencies.map((curr) => (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        setSelectedCurrency(curr.code);
                        setIsCurrencyDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs font-normal text-left hover:bg-neutral-800 cursor-pointer transition-colors uppercase rounded-none ${selectedCurrency === curr.code
                        ? "text-[#FFE600] font-normal bg-neutral-800/70"
                          : "text-neutral-300"
                        }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{curr.flag}</span>
                        <span>{curr.label}</span>
                      </span>
                      {selectedCurrency === curr.code && (
                        <Check className="w-3.5 h-3.5 text-[#FFE600] stroke-[3]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Navigation Menu"
              className={`xl:hidden w-9 h-9 rounded-xl border shadow-xs flex items-center justify-center cursor-pointer transition-colors ${
                USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled
                  ? "bg-transparent hover:bg-black/10 text-black border-black/30"
                  : "bg-neutral-900/90 hover:bg-neutral-800 text-white border-neutral-700"
              }`}
            >
              {isMobileMenuOpen ? (
                <X className={`w-5 h-5 ${USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "text-black" : "text-white"}`} />
              ) : (
                <Menu className={`w-5 h-5 ${USE_TEMPORARY_CHRISTMAS_HERO && !isHomeNavScrolled ? "text-black" : "text-white"}`} />
              )}
            </button>
          </div>
        </header>

        {USE_TEMPORARY_CHRISTMAS_HERO ? (
          <div className="hidden md:block h-[74px] lg:h-[80px] w-full shrink-0 pointer-events-none" aria-hidden="true" />
        ) : (
          <div className="h-[68px] sm:h-[78px] w-full shrink-0 pointer-events-none" aria-hidden="true" />
        )}

        {USE_TEMPORARY_CHRISTMAS_HERO ? (
          <div className="relative z-30 w-full bg-[#07080b] overflow-visible">
            <div className="w-full overflow-hidden">
              <img
                src={heroChristmasMobile}
                alt="Merry Christmas from Luxora Drive Dubai"
                fetchPriority="high"
                decoding="async"
                className="block md:hidden w-full h-auto object-cover select-none"
              />
              <img
                src={heroChristmasDesktop}
                alt="Merry Christmas from Luxora Drive Dubai"
                fetchPriority="high"
                decoding="async"
                className="hidden md:block w-full h-auto object-cover select-none"
              />
            </div>

            {/* Hero Car Search Bar positioned ON the bottom snow strip of the hero image without overlapping the cars */}
            <div className="absolute inset-x-0 bottom-20 sm:bottom-24 md:bottom-4 lg:bottom-5 z-40 px-4 sm:px-8">
              <div ref={heroSearchRef} className="w-full max-w-md sm:max-w-lg lg:max-w-xl mx-auto relative z-40">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (heroSearchResults.length > 0 && heroSearchResults[0]) {
                      setIsHeroSearchOpen(false);
                      navigate({ to: "/cars/$carId", params: { carId: heroSearchResults[0].id } });
                    } else {
                      setIsHeroSearchOpen(true);
                    }
                  }}
                  className="flex items-center w-full bg-[#0d0f17]/90 backdrop-blur-md border border-neutral-700/80 focus-within:border-[#FFE600] shadow-2xl transition-colors"
                >
                  <Search className="w-4 h-4 text-[#FFE600] ml-3 sm:ml-3.5 shrink-0" />
                  <input
                    type="text"
                    value={heroSearchQuery}
                    onFocus={() => setIsHeroSearchOpen(true)}
                    onChange={(e) => {
                      setHeroSearchQuery(e.target.value);
                      setIsHeroSearchOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setIsHeroSearchOpen(false);
                      }
                    }}
                    placeholder="Search cars by name..."
                    aria-label="Search cars by name"
                    className="w-full bg-transparent px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-sm sm:text-base text-white placeholder:text-neutral-400 placeholder:text-xs sm:placeholder:text-sm focus:outline-none select-text"
                  />
                  {heroSearchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeroSearchQuery("");
                        setIsHeroSearchOpen(false);
                      }}
                      aria-label="Clear search"
                      className="p-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-3.5 sm:px-5 py-2 sm:py-2.5 bg-[#FFE600] hover:bg-[#ffd900] text-black font-semibold uppercase tracking-wider text-[11px] sm:text-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    Search
                  </button>
                </form>

                {isHeroSearchOpen && heroSearchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#0d0f17]/95 backdrop-blur-xl border border-neutral-800 shadow-2xl max-h-[365px] sm:max-h-[389px] overflow-y-auto scrollbar-thin z-50 divide-y divide-neutral-800/70 text-left">
                    {heroSearchResults.length > 0 ? (
                      heroSearchResults.map((car) => {
                        const firstImage = car.images?.[0];
                        return (
                          <Link
                            key={car.id}
                            to="/cars/$carId"
                            params={{ carId: car.id }}
                            onClick={() => setIsHeroSearchOpen(false)}
                            className="flex items-center gap-3.5 px-3.5 h-[60px] sm:h-[64px] hover:bg-[#161925] transition-colors cursor-pointer group shrink-0"
                          >
                            <div className="w-16 h-11 sm:w-20 sm:h-12 bg-black/80 border border-neutral-800 shrink-0 overflow-hidden flex items-center justify-center">
                              {firstImage ? (
                                <img
                                  src={firstImage}
                                  alt={car.name}
                                  loading="lazy"
                                  className="w-full h-full object-contain object-center"
                                />
                              ) : (
                                <img
                                  src={luxoraLogoWhite}
                                  alt={car.name}
                                  loading="lazy"
                                  className="w-10 h-6 object-contain opacity-60"
                                />
                              )}
                            </div>
                            <span className="text-xs sm:text-sm font-medium text-white group-hover:text-[#FFE600] transition-colors truncate">
                              {car.name}
                            </span>
                          </Link>
                        );
                      })
                    ) : (
                      <div className="px-4 py-3 text-xs sm:text-sm text-neutral-400 text-center">
                        No cars found for &ldquo;{heroSearchQuery.trim()}&rdquo;
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
        <div className="relative z-20 flex-1 flex flex-col justify-center items-center text-center w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-28 my-auto overflow-visible">
          {/* Main Title: Luxora Drive in Bold Cursive Font (extra px prevents Dancing Script 'L' swash clipping on tablet/mobile) */}
          <h1 className="max-w-full px-4 sm:px-6 py-1 text-[3.5rem] sm:text-7xl md:text-[5.75rem] lg:text-[8rem] xl:text-[9.5rem] font-bold font-cursive tracking-normal text-white drop-shadow-[0_12px_35px_rgba(0,0,0,0.85)] leading-[1.15] overflow-visible animate-in fade-in duration-500">
            Luxora <span className="text-[#FFE600]">Drive</span>
          </h1>

          {/* Tagline Below Title */}
          <div className="mt-4 sm:mt-6 inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-1.5 sm:py-2 bg-black/60 border border-[#FFE600]/40 backdrop-blur-md rounded-none shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#FFE600] animate-pulse" />
            <span className="text-xs sm:text-sm md:text-base font-bold tracking-[0.2em] sm:tracking-[0.25em] text-[#FFE600] uppercase font-poppins">
              Dubai's Destination for Luxury & Exotic Car Rentals            </span>
          </div>

          {/* Little Description Below Tagline */}
          <p className="mt-5 sm:mt-7 text-xs sm:text-sm md:text-base lg:text-lg text-neutral-300 font-normal leading-relaxed max-w-2xl sm:max-w-3xl drop-shadow-md">
            Discover an exclusive collection of luxury cars, exotic supercars and premium SUVs in Dubai. Enjoy exceptional vehicles, seamless booking and a premium rental experience tailored to you.          </p>

          {/* Hero Car Search Bar: Searches cars by name, showing only first image and car name */}
          <div ref={heroSearchRef} className="mt-8 sm:mt-10 w-full max-w-2xl mx-auto relative z-40 px-2 sm:px-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (heroSearchResults.length > 0 && heroSearchResults[0]) {
                  setIsHeroSearchOpen(false);
                  navigate({ to: "/cars/$carId", params: { carId: heroSearchResults[0].id } });
                } else {
                  setIsHeroSearchOpen(true);
                }
              }}
              className="flex items-center w-full bg-[#0d0f17]/90 backdrop-blur-md border border-neutral-700/80 focus-within:border-[#FFE600] shadow-2xl transition-colors"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE600] ml-3.5 sm:ml-4 shrink-0" />
              <input
                type="text"
                value={heroSearchQuery}
                onFocus={() => setIsHeroSearchOpen(true)}
                onChange={(e) => {
                  setHeroSearchQuery(e.target.value);
                  setIsHeroSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsHeroSearchOpen(false);
                  }
                }}
                placeholder="Search cars by name..."
                aria-label="Search cars by name"
                className="w-full bg-transparent px-3 sm:px-4 py-3 sm:py-3.5 text-base text-white placeholder:text-neutral-400 placeholder:text-xs sm:placeholder:text-sm focus:outline-none select-text"
              />
              {heroSearchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setHeroSearchQuery("");
                    setIsHeroSearchOpen(false);
                  }}
                  aria-label="Clear search"
                  className="p-2 text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="px-4 sm:px-6 py-3 sm:py-3.5 bg-[#FFE600] hover:bg-[#ffd900] text-black font-semibold uppercase tracking-wider text-[11px] sm:text-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                Search
              </button>
            </form>

            {isHeroSearchOpen && heroSearchQuery.trim().length > 0 && (
              <div className="absolute left-2 right-2 sm:left-0 sm:right-0 top-full mt-1.5 bg-[#0d0f17]/95 backdrop-blur-xl border border-neutral-800 shadow-2xl max-h-[365px] sm:max-h-[389px] overflow-y-auto scrollbar-thin z-50 divide-y divide-neutral-800/70 text-left">
                {heroSearchResults.length > 0 ? (
                  heroSearchResults.map((car) => {
                    const firstImage = car.images?.[0];
                    return (
                      <Link
                        key={car.id}
                        to="/cars/$carId"
                        params={{ carId: car.id }}
                        onClick={() => setIsHeroSearchOpen(false)}
                        className="flex items-center gap-3.5 px-3.5 h-[60px] sm:h-[64px] hover:bg-[#161925] transition-colors cursor-pointer group shrink-0"
                      >
                        <div className="w-16 h-11 sm:w-20 sm:h-12 bg-black/80 border border-neutral-800 shrink-0 overflow-hidden flex items-center justify-center">
                          {firstImage ? (
                            <img
                              src={firstImage}
                              alt={car.name}
                              loading="lazy"
                              className="w-full h-full object-contain object-center"
                            />
                          ) : (
                            <img
                              src={luxoraLogoWhite}
                              alt={car.name}
                              loading="lazy"
                              className="w-10 h-6 object-contain opacity-60"
                            />
                          )}
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-white group-hover:text-[#FFE600] transition-colors truncate">
                          {car.name}
                        </span>
                      </Link>
                    );
                  })
                ) : (
                  <div className="px-4 py-3 text-xs sm:text-sm text-neutral-400 text-center">
                    No cars found for &ldquo;{heroSearchQuery.trim()}&rdquo;
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}
      </section>

      {/* 
        Categories Section (Image 1):
        - Section Title: Luxora Drive Rental Dubai (Centered, right side content removed)
        - Border line & background white section removed: shows only car, yellow line, Rent title, and car count
        - On hover: car moves a little bit to the left side (group-hover:-translate-x-3)
        - Shows only 6 categories initially with "View More" toggle button below
      */}
      <section
        id="categories"
        className="w-full bg-[#0e1017] border-t border-neutral-800/80 py-12 sm:py-16 px-4 sm:px-8 lg:px-12 relative z-20"
      >
        <div className="w-full max-w-[1720px] mx-auto">
          {/* Centered Main Header, right side content removed */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FFE600] block mb-1">
              PRESTIGE DUBAI FLEET
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight uppercase">
              Luxora Drive Rental Dubai
            </h2>
          </div>

          {/* Categories Grid (Only Car, Yellow Line Accent, Rent Title, and Count - 3 columns on small screens, 6 on desktop) */}
          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-6 lg:gap-8">
            {dynamicCategories.slice(0, showAllCategories ? dynamicCategories.length : 6).map((cat) => {
              const catSlug = (cat.id && !cat.id.startsWith("cat-")) ? cat.id : categoryNameToSlug(cat.title);
              const liveCatCount =
                dynamicCars.length > 0
                  ? cat.isFlash
                    ? dynamicCars.filter(
                        (c) =>
                          isFlashDealActiveNow(c.flashSale ?? { active: Boolean(c.isFlashSale) }, nowTick) ||
                          carMatchesCategory(c, catSlug, cat.title, catSlug)
                      ).length
                    : dynamicCars.filter((c) => carMatchesCategory(c, catSlug, cat.title, catSlug)).length
                  : null;
              const displayCatCount = liveCatCount !== null ? `${liveCatCount} Cars` : cat.count;

              if (cat.isFlash) {
                return (
                  <Link
                    key={cat.id}
                    to="/flash-deals"
                    className="bg-transparent border-0 shadow-none p-1 sm:p-3 text-center group relative flex flex-col items-center justify-between min-h-[110px] sm:min-h-[160px] cursor-pointer"
                  >
                    {/* Yellow Diagonal Patti Accent behind the car - Light & Transparent */}
                    <div className="absolute top-1 sm:top-2 right-1 sm:right-5 w-10 sm:w-16 h-6 sm:h-9 bg-[#FFE600]/30 -skew-x-12 rounded-xs backdrop-blur-xs transition-transform group-hover:scale-110 pointer-events-none" />

                    {/* Flash Sale Red Badge */}
                    <span className="absolute -top-1 right-1 bg-[#FF0033] text-white text-[7px] sm:text-[8px] font-black uppercase px-1 py-0.5 rounded shadow-sm rotate-6 z-20">
                      FLASH
                    </span>

                    {/* Car Image - shifts slightly to left on hover */}
                    <div className="relative z-10 w-full h-12 sm:h-20 flex items-center justify-center my-1">
                      <img
                        src={cat.image || lamboEvoCoupe}
                        alt={cat.title}
                        loading="eager"
                        decoding="async"
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:-translate-x-2 select-none pointer-events-none"
                      />
                    </div>

                    {/* Category Typography: Rent Title & Number of cars */}
                    <div className="relative z-10 w-full mt-1 sm:mt-2 text-center">
                      <h3 className="text-[10px] sm:text-[13px] font-black uppercase text-white tracking-tight leading-tight group-hover:text-[#FFE600] transition-colors truncate">
                        {cat.title}
                      </h3>
                      <p className="text-[9px] sm:text-[11px] text-neutral-400 font-semibold mt-0.5">{displayCatCount}</p>
                    </div>
                  </Link>
                );
              }
              return (
                <Link
                  key={cat.id}
                  to="/categories/$categorySlug"
                  params={{ categorySlug: catSlug }}
                  className="bg-transparent border-0 shadow-none p-1 sm:p-3 text-center group relative flex flex-col items-center justify-between min-h-[110px] sm:min-h-[160px] cursor-pointer"
                >
                  {/* Yellow Diagonal Patti Accent behind the car - Light & Transparent */}
                  <div className="absolute top-1 sm:top-2 right-1 sm:right-5 w-10 sm:w-16 h-6 sm:h-9 bg-[#FFE600]/30 -skew-x-12 rounded-xs backdrop-blur-xs transition-transform group-hover:scale-110 pointer-events-none" />

                  {/* Car Image - shifts slightly to left on hover */}
                  <div className="relative z-10 w-full h-12 sm:h-20 flex items-center justify-center my-1">
                    <img
                      src={cat.image || lamboEvoCoupe}
                      alt={cat.title}
                      loading="eager"
                      decoding="async"
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:-translate-x-2 select-none pointer-events-none"
                    />
                  </div>

                  {/* Category Typography: Rent Title & Number of cars */}
                  <div className="relative z-10 w-full mt-1 sm:mt-2 text-center">
                    <h3 className="text-[10px] sm:text-[13px] font-black uppercase text-white tracking-tight leading-tight group-hover:text-[#FFE600] transition-colors truncate">
                      {cat.title}
                    </h3>
                    <p className="text-[9px] sm:text-[11px] text-neutral-400 font-semibold mt-0.5">{displayCatCount}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* View More Categories Toggle Button */}
          <div className="flex justify-center mt-10">
            <button
              type="button"
              onClick={() => setShowAllCategories((prev) => !prev)}
              className="flex items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white font-black text-xs px-6 py-3 rounded-xl shadow-md border border-neutral-700 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <span>{showAllCategories ? "VIEW LESS CATEGORIES" : "VIEW MORE CATEGORIES"}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${showAllCategories ? "rotate-180" : ""
                  }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/*
        ABOUT US Section (Directly Below Categories):
        - Left Side: ABOUT US + Read More Button -> /about
        - On small screens: small layered cars sit horizontally right beside ABOUT US heading
        - On desktop: layered cars sit cleanly on Right Side
      */}
      <section
        id="about-us"
        className="w-full bg-black text-white border-t border-neutral-800/80 py-12 sm:py-20 px-4 sm:px-8 lg:px-12 relative overflow-hidden z-20"
      >
        <div className="w-full max-w-[1720px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-14 relative z-10">
          {/* Left Column: ABOUT US Intro + Read More */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 select-text">
            {/* Header Row: Horizontal with mini layered car images on small screens */}
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1.5 sm:space-y-2.5 min-w-0 flex-1">
                <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-[#FFE600] block">
                  LUXORA DRIVE DUBAI
                </span>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white font-cinzel tracking-tight uppercase leading-tight">
                  ABOUT <span className="text-[#FFE600]">US</span>
                </h2>
                <p className="text-xs sm:text-lg font-bold text-[#FFE600] tracking-tight leading-snug">
                  Where Luxury Meets the Art of Driving.
                </p>
              </div>

              {/* Small Screens Only: Compact ABOUTWEB.webp beside ABOUT US */}
              <div className="lg:hidden relative w-[124px] sm:w-[190px] h-[72px] sm:h-[110px] shrink-0 flex items-center justify-center">
                <div className="absolute inset-2 bg-[#FFE600]/10 rounded-full blur-xl pointer-events-none" />
                <img
                  src={aboutWebImg}
                  alt="LUXORA DRIVE Fleet"
                  loading="lazy"
                  className="relative w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.95)] z-10 pointer-events-none select-none"
                />
              </div>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-neutral-300 leading-relaxed">
              <p>
                At LUXORA DRIVE, we believe that every journey should be more than just reaching a destination — it
                should be an experience worth remembering.
              </p>
              <p>
                Born in the heart of Dubai, LUXORA DRIVE is dedicated to redefining luxury mobility through an
                exclusive collection of premium SUVs, prestigious automobiles and extraordinary supercars. We bring
                together sophistication, performance and comfort to create a driving experience that reflects your
                lifestyle.
              </p>
              <p>
                Whether you seek the commanding presence of a luxury SUV, the elegance of a prestigious vehicle or the
                adrenaline of a world-class supercar, our carefully curated fleet offers something exceptional for every
                occasion.
              </p>
            </div>

            <div className="pt-1">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 bg-[#FFE600] hover:bg-yellow-400 text-black font-black text-xs sm:text-sm uppercase tracking-wider px-6 py-3 rounded-none transition-transform hover:scale-105 active:scale-95 shadow-lg cursor-pointer"
              >
                <span>READ MORE</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Desktop Right Column: ABOUTWEB.webp Showcase */}
          <div className="hidden lg:flex lg:col-span-5 items-center justify-center w-full min-w-0">
            <div className="relative w-full max-w-[540px] h-[390px] mx-auto flex items-center justify-center">
              <div className="absolute inset-8 bg-[#FFE600]/10 rounded-full blur-3xl pointer-events-none" />
              <img
                src={aboutWebImg}
                alt="LUXORA DRIVE Luxury Fleet"
                loading="lazy"
                className="relative w-full h-full max-h-[380px] object-contain drop-shadow-[0_24px_36px_rgba(0,0,0,0.95)] z-10 pointer-events-none select-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 
        Flash Sale Section:
        - Deep sleek dark cards with bright gold / red accents
        - Heading: Centered, right-side content removed
        - Countdown Timer Bar with Live Clock
        - No unnecessary icons
      */}
      {homeFlashCars.length > 0 && (
        <section
          id="flash-sale"
          className="w-full bg-[#0a0b0e] border-t border-neutral-800/80 py-12 sm:py-16 px-2.5 sm:px-5 lg:px-8 relative z-20"
        >
          <div className="w-full max-w-[1860px] mx-auto">
            {/* Centered Header */}
            <div className="text-center max-w-3xl mx-auto mb-10">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FF0033] block mb-1">
                {siteSettings.flashSaleSubheading || "LIMITED TIME SUPERCAR SPECIALS • UP TO 56% OFF"}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight uppercase">
                {siteSettings.flashSaleHeading || "SUPERCAR FLASH SALE"}
              </h2>
            </div>

            {/* Flash Sale Cards from Database - Sleek Dark Titanium Aesthetics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {homeFlashCars.map((item) => {
                const flashImgs = item.images && item.images.length > 0 ? item.images : [];
                const flashImgIdx = flashImgs.length > 0 ? (cardImageIndices[item.id] || 0) % flashImgs.length : 0;
                const realFlashRemSec = getFlashRemainingSeconds(item.flashSale?.endsAt, nowTick);
                const displayTimerSec = realFlashRemSec !== null ? realFlashRemSec : (flashSaleSeconds[item.id] ?? 24 * 3600);
                return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (consumeCardSuppressedClick()) return;
                    navigate({ to: "/cars/$carId", params: { carId: item.id } });
                  }}
                  className="bg-[#141620] rounded-none border border-neutral-800 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col justify-between group relative cursor-pointer"
                >
                  {/* Countdown Timer Bar with Real-Time Live Clock in Hours */}
                  <div className="w-full bg-[#0e1015] px-3.5 py-1.5 flex items-center justify-between text-[#FFE600] text-xs font-medium uppercase tracking-wider rounded-none border-b border-neutral-800 relative z-10">
                    <span>FLASH SALE</span>
                    <span className="font-mono tracking-widest text-[11px] font-medium text-white">
                      {formatFlashTimer(displayTimerSec)}
                    </span>
                  </div>

                  {/* Car Preview Container */}
                  <div
                    {...getCardDragProps(
                      `flash-${item.id}`,
                      flashImgs.length,
                      () => handleCardPrevImage(item.id, flashImgs.length),
                      () => handleCardNextImage(item.id, flashImgs.length)
                    )}
                    className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-black overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y rounded-none border-0 border-none"
                  >
                    {/* Discount Badge */}
                    <div className="absolute top-2.5 left-2.5 bg-[#D1121E] text-white text-[10px] font-semibold uppercase px-2 py-0.5 rounded-none border-0 border-none shadow-md z-30">
                      {item.flashSaleBadge || item.dailyDiscount || "SPECIAL DEAL"}
                    </div>

                    {/* Festive Christmas Corners & Bottom Ice Overlay */}
                    <ChristmasCardImageOverlay />

                    {/* Left & Right Chevrons when multiple images exist */}
                    {flashImgs.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => handleCardPrevImage(item.id, flashImgs.length, e)}
                          aria-label="Previous view"
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-medium text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                        >
                          &lt;
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleCardNextImage(item.id, flashImgs.length, e)}
                          aria-label="Next view"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-medium text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                        >
                          &gt;
                        </button>
                        <div className="absolute bottom-2.5 inset-x-0 flex justify-center items-center gap-1.5 z-20 pointer-events-none">
                          {flashImgs.map((_, dotIdx) =>
                            flashImgIdx === dotIdx ? (
                              <span key={dotIdx} className="w-5 h-1.5 rounded-none bg-[#FFE600] shadow" />
                            ) : (
                              <span key={dotIdx} className="w-1.5 h-1.5 rounded-full bg-white/60" />
                            )
                          )}
                        </div>
                      </>
                    )}

                    {/* Call Now Button with Phone Icon */}
                    <a
                      href="tel:+919953255154"
                      onClick={(e) => e.stopPropagation()}
                      className="group/call absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#B30006] hover:bg-white text-white hover:text-black flex items-center justify-center shadow-md cursor-pointer transition-all hover:scale-110 active:scale-95 z-30 animate-pulse"
                      title="Call Now"
                    >
                      <Phone className="w-3.5 h-3.5 fill-white group-hover/call:fill-black group-hover/call:text-black transition-colors" />
                    </a>

                    {/* Car Image auto-adjusted so full car shows cleanly without cutting */}
                    {(flashImgs[flashImgIdx] || flashImgs[0]) && (
                      <img
                        src={flashImgs[flashImgIdx] || flashImgs[0]}
                        alt={`${item.name} - View ${flashImgIdx + 1}`}
                        loading="eager"
                        decoding="async"
                        fetchPriority="high"
                        draggable={false}
                        style={getCardImageStyle(`flash-${item.id}`)}
                        className="absolute inset-0 w-full h-full object-contain object-center block select-none pointer-events-none z-10"
                      />
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 pb-8 sm:pb-9 space-y-3 flex-1 flex flex-col justify-between text-white rounded-none border-0 border-none">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider block">
                          {item.category}
                        </span>
                        <h3 className="text-sm sm:text-base font-semibold text-white leading-snug mt-0.5 line-clamp-1">
                          {item.name}
                        </h3>
                      </div>
                      <ChristmasTitleBadge />
                    </div>

                    {/* Price Row (Adjusted Font Sizes) */}
                    <div className="space-y-1 pt-0.5">
                      {/* Daily Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm sm:text-base font-semibold text-white leading-none">
                            {formatPrice(item.dailyRate)}
                          </span>
                          <span className="text-[10px] sm:text-xs font-normal text-neutral-400">/ Day</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                          <span className="text-neutral-500 line-through">
                            {formatPrice(item.originalDailyRate)}
                          </span>
                          <span className="font-medium text-red-500">{item.flashSaleBadge || item.dailyDiscount}</span>
                        </div>
                      </div>

                      {/* Monthly Rate */}
                      {(() => {
                        const flashMonthly = computeMonthlyDiscount(item.dailyRate, item.monthlyRate, item.originalMonthlyRate);
                        return (
                          <div className="flex items-baseline justify-between">
                            <div className="flex items-baseline gap-1">
                              <span className="text-xs sm:text-sm font-semibold text-white leading-none">
                                {formatPrice(item.monthlyRate)}
                              </span>
                              <span className="text-[10px] sm:text-xs font-normal text-neutral-400">/ Monthly</span>
                            </div>
                            {flashMonthly.discountPercent > 0 && (
                              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                                <span className="text-neutral-500 line-through">
                                  {formatPrice(flashMonthly.baseTotal)}
                                </span>
                                <span className="font-medium text-red-500">SAVE {flashMonthly.discountPercent}%</span>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Free Delivery & Insurance Included */}
                    <div className="flex items-center gap-3 text-[11px] font-medium text-neutral-300 pt-0.5 border-0 border-none">
                      <span className="flex items-center gap-1 text-emerald-400">
                        Free Delivery
                      </span>
                      <span className="flex items-center gap-1 text-emerald-400">
                        Insurance Included
                      </span>
                    </div>

                    {/* Action Buttons: WhatsApp & Claim Deal */}
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <a
                        href={buildCarDetailsWhatsAppUrl({
                          carName: item.name,
                          category: item.category,
                          dailyRateText: formatPrice(item.dailyRate),
                          monthlyRateText: formatPrice(item.monthlyRate),
                          isFlashDeal: true,
                        })}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="group/wa flex items-center justify-center gap-1.5 bg-[#128C7E] hover:bg-white text-white hover:text-black py-2 px-2 rounded-none border-0 border-none text-xs font-medium transition-colors cursor-pointer text-center"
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
                          navigate({ to: "/cars/$carId", params: { carId: item.id } });
                        }}
                        className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-white text-neutral-950 hover:text-black py-2 px-2 rounded-none border-0 border-none text-xs font-semibold transition-colors cursor-pointer text-center"
                      >
                      Claim Deal
                      </button>
                    </div>
                  </div>
                  <ChristmasCardBottomDecor />
                </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
      {/* 
        Fleet / Product Card Section (Image 2):
        - 4 Columns of luxury cards.
        - Uses Porsche image on every card.
        - Rates with daily and monthly discounts.
        - WhatsApp, Call Us, and Inquire Now buttons.
      */}
      <section
        id="fleet-deals"
        className="w-full bg-[#0a0b0e] border-t border-neutral-800/80 py-12 sm:py-16 px-2.5 sm:px-5 lg:px-8 relative z-20">
        <div className="w-full max-w-[1860px] mx-auto">
          {/* Centered Main Header, right side content removed */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FFE600] block mb-1">
              FEATURED PROMOTIONS
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight uppercase">
              OUR BEST RENTED
            </h2>
          </div>

          {isPriceFilterOn && (
            <div className="mb-6">
              <ActivePriceFilterBanner
                rangeLabel={priceFilterLabel}
                onClear={clearPriceFilter}
                totalBeforeFilter={bestRentedCars.length}
                filteredCount={filteredBestRentedCars.length}
              />
            </div>
          )}

          {!isLoadingCars && bestRentedCars.length > 0 && filteredBestRentedCars.length === 0 ? (
            <div className="w-full py-14 px-6 text-center bg-[#0d0f17] border border-neutral-800 rounded-none shadow-xl my-4">
              <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-wide mb-2">
                No Vehicles Match Your Price Filter
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto mb-5">
                No vehicles found within <span className="text-[#FFE600] font-bold">{priceFilterLabel}</span>. Remove the filter or adjust your price range to view all available vehicles.
              </p>
              <button
                type="button"
                onClick={clearPriceFilter}
                className="px-6 py-3 bg-[#FFE600] hover:bg-yellow-400 text-black font-black text-xs uppercase tracking-wider cursor-pointer rounded-none transition-colors shadow-md"
              >
                Remove Price Filter
              </button>
            </div>
          ) : (
            <>
          {/* Product Cards Grid: 4 in a row, showing 4 initially, view more reveals the rest */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {isLoadingCars && bestRentedCars.length === 0
              ? Array.from({ length: 4 }).map((_, skIdx) => (
                  <div
                    key={`best-rented-skeleton-${skIdx}`}
                    className="bg-[#12141c] border border-neutral-800 rounded-none overflow-hidden flex flex-col justify-between shadow-md"
                  >
                    {/* Card Image Section Skeleton */}
                    <div className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-neutral-800/70 animate-pulse">
                      <div className="absolute right-3 top-3 w-8 h-8 rounded-full bg-neutral-700/80" />
                      <div className="absolute bottom-3 inset-x-0 flex justify-center items-center gap-1.5">
                        <span className="w-5 h-2 bg-neutral-600/80" />
                        <span className="w-2 h-2 rounded-full bg-neutral-700/80" />
                        <span className="w-2 h-2 rounded-full bg-neutral-700/80" />
                      </div>
                    </div>

                    {/* Card Body Skeleton */}
                    <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="h-3 w-24 bg-neutral-800 animate-pulse" />
                        <div className="h-5 w-3/4 bg-neutral-700/80 animate-pulse" />
                      </div>

                      <div className="space-y-2 pt-0.5">
                        <div className="flex items-center justify-between">
                          <div className="h-4 w-28 bg-neutral-700/80 animate-pulse" />
                          <div className="h-3 w-16 bg-neutral-800 animate-pulse" />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="h-4 w-32 bg-neutral-800 animate-pulse" />
                          <div className="h-3 w-16 bg-neutral-800 animate-pulse" />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-0.5">
                        <div className="h-3 w-20 bg-neutral-800 animate-pulse" />
                        <div className="h-3 w-28 bg-neutral-800 animate-pulse" />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        <div className="h-9 bg-emerald-950/50 border border-emerald-900/40 animate-pulse" />
                        <div className="h-9 bg-[#FFE600]/20 border border-[#FFE600]/30 animate-pulse" />
                      </div>
                    </div>
                  </div>
                ))
              : filteredBestRentedCars
                  .slice(0, visibleBestRentedCount)
                  .map((card) => {
                const isFlash = isFlashDealActiveNow(
                  card.flashSale ?? { active: Boolean(card.isFlashSale || card.hasFlashTimer) },
                  nowTick
                );
                const bestCardRemSec = isFlash ? getFlashRemainingSeconds(card.flashSale?.endsAt, nowTick) : null;
                const cardImgs = card.images && card.images.length > 0 ? card.images : [];
                const currentCardImgIdx = cardImgs.length > 0 ? (cardImageIndices[card.id] || 0) % cardImgs.length : 0;

                return (
                  <div
                    key={card.id}
                    onClick={() => {
                      if (consumeCardSuppressedClick()) return;
                      navigate({ to: "/cars/$carId", params: { carId: card.id } });
                    }}
                    className={`rounded-none transition-all duration-300 overflow-hidden flex flex-col justify-between group relative cursor-pointer ${
                      isFlash
                        ? "bg-gradient-to-b from-[#2a0c16] via-[#16101c] to-[#0c0d12] border-2 border-red-500/70 shadow-[0_0_30px_rgba(239,68,68,0.25)] hover:border-red-400 hover:shadow-[0_0_40px_rgba(239,68,68,0.4)]"
                        : "bg-[#12141c] border border-neutral-800 shadow-md hover:shadow-2xl"
                    }`}
                  >
                    {/* Distinctive Flash Sale Top Ribbon Badge + Live Hours Timing */}
                    {isFlash && (
                      <div className="absolute top-0 left-0 z-30 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white font-semibold text-[10px] tracking-widest uppercase px-3 py-1 flex items-center gap-2 shadow-md shadow-red-950/60">
                        <Zap className="w-3.5 h-3.5 fill-white text-white animate-bounce shrink-0" />
                        <span>{card.flashSaleBadge || "FLASH SALE SPECIAL OFFER"}</span>
                        {bestCardRemSec !== null && (
                          <span className="font-mono text-[10px] bg-black/50 px-1.5 py-0.5 text-[#FFE600] border border-white/20">
                            {formatFlashHoursTimer(bestCardRemSec)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Car Preview Box with multi-image slider (Auto-fit full car without cropping) */}
                    <div
                      {...getCardDragProps(
                        `best-${card.id}`,
                        cardImgs.length,
                        () => handleCardPrevImage(card.id, cardImgs.length),
                        () => handleCardNextImage(card.id, cardImgs.length)
                      )}
                      className="relative w-full aspect-[16/10] sm:aspect-[16/11] shrink-0 bg-black overflow-hidden cursor-grab active:cursor-grabbing select-none touch-pan-y rounded-none"
                    >
                      {/* Left & Right Chevrons */}
                  <button
                    type="button"
                    onClick={(e) => handleCardPrevImage(card.id, cardImgs.length, e)}
                    aria-label="Previous view"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-medium text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                  >
                    &lt;
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleCardNextImage(card.id, cardImgs.length, e)}
                    aria-label="Next view"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-medium text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                  >
                    &gt;
                  </button>

                  {/* Brand Logo in bottom-left */}
                  <div className="absolute left-3 bottom-2.5 z-20 pointer-events-none opacity-85">
                    <div className="w-6 h-6 rounded-full border border-white/25 bg-black/50 flex items-center justify-center text-[11px] font-bold text-neutral-200">
                      {card.name.includes("Mercedes") ? "⨂" : "⚡"}
                    </div>
                  </div>

                  {/* Carousel Pagination Dots: Active yellow bar, inactive round dots */}
                  <div className="absolute bottom-3 inset-x-0 flex justify-center items-center gap-1.5 z-20 pointer-events-none">
                    {cardImgs.map((_, dotIdx) => {
                      const isCurrent = currentCardImgIdx === dotIdx;
                      return isCurrent ? (
                        <span
                          key={dotIdx}
                          className="w-5 h-2 rounded-none bg-[#FFE600] shadow"
                        />
                      ) : (
                        <span
                          key={dotIdx}
                          className="w-2 h-2 rounded-full bg-white/60"
                        />
                      );
                    })}
                  </div>

                  {/* Festive Christmas Corners & Bottom Ice Overlay */}
                  <ChristmasCardImageOverlay />

                  {/* Call Now Button with only Phone Icon at top-right corner (with gentle blink) */}
                  <a
                    href="tel:+919953255154"
                    onClick={(e) => e.stopPropagation()}
                    className="group/call absolute right-3 top-3 w-8 h-8 rounded-full bg-[#B30006] hover:bg-white text-white hover:text-black flex items-center justify-center shadow-md cursor-pointer transition-all hover:scale-110 active:scale-95 z-30 animate-pulse"
                    title="Call Now"
                  >
                    <Phone className="w-4 h-4 fill-white group-hover/call:fill-black group-hover/call:text-black transition-colors" />
                  </a>

                  {/* Car Image auto-adjusted so full car shows clearly without cutting */}
                  {(cardImgs[currentCardImgIdx] || cardImgs[0]) && (
                    <img
                      src={cardImgs[currentCardImgIdx] || cardImgs[0]}
                      alt={`${card.name} - View ${currentCardImgIdx + 1}`}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      draggable={false}
                      style={getCardImageStyle(`best-${card.id}`)}
                      className="absolute inset-0 w-full h-full object-contain object-center block select-none pointer-events-none z-10"
                      key={`${card.id}-${currentCardImgIdx}`}
                    />
                  )}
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
                          {formatPrice(card.dailyRate)}
                        </span>
                        <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Day</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                        <span className="text-neutral-500 line-through">
                          {formatPrice(card.originalDailyRate)}
                        </span>
                        <span className="font-medium text-emerald-400">{card.dailyDiscount}</span>
                      </div>
                    </div>
                    {/* Monthly Rate */}
                    {(() => {
                      const bestMonthly = computeMonthlyDiscount(card.dailyRate, card.monthlyRate, card.originalMonthlyRate);
                      return (
                        <div className="flex items-baseline justify-between">
                          <div className="flex items-baseline gap-1">
                            <span className="text-xs sm:text-sm font-semibold text-white leading-none">
                              {formatPrice(card.monthlyRate)}
                            </span>
                            <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Monthly</span>
                          </div>
                          {bestMonthly.discountPercent > 0 && (
                            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                              <span className="text-neutral-500 line-through">
                                {formatPrice(bestMonthly.baseTotal)}
                              </span>
                              <span className="font-medium text-emerald-400">SAVE {bestMonthly.discountPercent}%</span>
                            </div>
                          )}
                        </div>
                      );
                    })()}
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

                  {/* Action Buttons: WhatsApp & Inquire Now */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <a
                      href={buildCarDetailsWhatsAppUrl({
                        carName: card.name,
                        category: card.category,
                        dailyRateText: formatPrice(card.dailyRate),
                        monthlyRateText: formatPrice(card.monthlyRate),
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
                        <Calendar className="w-3.5 h-3.5" /> Inquire Now
                      </button>
                  </div>
                </div>
                <ChristmasCardBottomDecor />
              </div>
            );
          })}
        </div>

          {/* View More / Show Less Button for "OUR BEST RENTED" */}
          {filteredBestRentedCars.length > 4 && (
            <div className="text-center mt-12">
              <button
                type="button"
                onClick={() =>
                  setVisibleBestRentedCount((prev) =>
                    prev >= filteredBestRentedCars.length
                      ? 4
                      : filteredBestRentedCars.length
                  )
                }
                className="inline-flex items-center justify-center gap-2.5 bg-[#FFE600] hover:bg-yellow-400 text-black font-black uppercase text-xs sm:text-sm tracking-wider px-8 py-3.5 rounded-none shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>
                  {visibleBestRentedCount >= filteredBestRentedCars.length
                    ? "SHOW LESS FLEET"
                    : `VIEW MORE CARS (${filteredBestRentedCars.length} TOTAL)`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
            </>
          )}
        </div>
      </section>

      {/* 
        Promotional Banners Section (Matching User Reference Image):
        - Both banners in a single row (`grid-cols-1 xl:grid-cols-2`).
        - Smooth dynamic red-and-white curve sweep.
        - Without any border styling.
        - Exact car-matched colors (Guards Red & Papaya Orange).
      */}
      <section
        id="promotions"
        className="w-full bg-[#0c0d12] border-t border-neutral-800/80 py-10 sm:py-14 px-4 sm:px-8 lg:px-12 relative z-20"
      >
        <div className="w-full max-w-[1720px] mx-auto space-y-8">
          {/* Centered Main Header, right side content removed */}
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FFE600] block mb-1">
              EXCLUSIVE CAMPAIGNS
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight uppercase">
              SPECIAL PROMOTIONAL OFFERS
            </h2>
          </div>

          {/* Two Promotional Banners in a Single Row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Banner 1: Racing Red Porsche Edition */}
            <div
              onClick={() => {
                const slug = (siteSettings.promoBanner1?.categorySlug || "").trim();
                if (!slug) return;
                if (slug === "flash-deals" || slug.includes("flash")) {
                  navigate({ to: "/flash-deals" });
                } else {
                  navigate({ to: "/categories/$categorySlug", params: { categorySlug: slug } });
                }
              }}
              className={`relative w-full rounded-none overflow-hidden shadow-xl border-none min-h-[220px] sm:min-h-[240px] flex items-center bg-[#D1121E] ${
                siteSettings.promoBanner1?.categorySlug ? "cursor-pointer" : ""
              }`}
            >
              {/* Pencil Color Curved Background Shape (Graphite Lead Slate #232529 so white text shows properly) */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-0"
              >
                {/* Secondary accent shadow contour */}
                <path d="M 0,0 L 42,0 Q 58,50 86,100 L 0,100 Z" fill="rgba(0,0,0,0.3)" />
                {/* Main Curve in Pencil Color (#232529) */}
                <path d="M 0,0 L 40,0 Q 55,50 82,100 L 0,100 Z" fill="#232529" />
              </svg>

              <div className="relative z-10 w-full h-full p-5 sm:p-7 flex flex-col justify-between">
                {/* Top Brand Logo (Official Website Logo) */}
                <div className="flex items-center">
                  <img
                    src={luxoraLogoWhite}
                    alt="Luxora Drive"
                    className="h-7 sm:h-9 w-auto object-contain select-none pointer-events-none"
                  />
                </div>

                {/* Center Content Row: Left Car + Right Typography */}
                <div className="grid grid-cols-12 items-center gap-2 my-auto pt-1 pb-2">
                  {/* Car Image overlapping the curve */}
                  <div className="col-span-6 sm:col-span-5 flex items-center justify-center">
                    <img
                      src={siteSettings.promoBanner1?.image || porscheRed}
                      alt={siteSettings.promoBanner1?.heading || "Need A Car"}
                      loading="lazy"
                      className="max-h-28 sm:max-h-36 w-auto object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.25)] select-none pointer-events-none hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Right Typography on Red Background with White Font */}
                  <div className="col-span-6 sm:col-span-7 pl-2 sm:pl-4 text-white">
                    <h3 className="text-base sm:text-2xl lg:text-[28px] font-black uppercase tracking-tight leading-tight text-white">
                      {siteSettings.promoBanner1?.heading || "NEED A CAR ??"}
                    </h3>
                    <p className="text-[10px] sm:text-xs text-red-100 font-medium mt-1.5 leading-snug line-clamp-3">
                      {siteSettings.promoBanner1?.subheading ||
                        "Instant 24/7 delivery • 0% security deposit options • Comprehensive VIP insurance."}
                    </p>

                    {/* Contact & Phone */}
                    <div className="mt-2 sm:mt-3 pt-2 border-t border-red-300/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-red-200 block leading-tight">
                          Contact
                        </span>
                        <a
                          href="tel:+919953255154"
                          onClick={(e) => e.stopPropagation()}
                          className="text-sm sm:text-lg font-black text-white hover:underline leading-tight block"
                        >
                          +91 9953255154
                        </a>
                        <span className="text-[9px] text-red-200 block">www.luxoradrive.com</span>
                      </div>

                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          const slug = (siteSettings.promoBanner1?.categorySlug || "").trim();
                          if (slug) {
                            if (slug === "flash-deals" || slug.includes("flash")) {
                              navigate({ to: "/flash-deals" });
                            } else {
                              navigate({ to: "/categories/$categorySlug", params: { categorySlug: slug } });
                            }
                            return;
                          }
                          setBookingCar(fleet[3]);
                        }}
                        className="bg-white hover:bg-neutral-100 text-[#D1121E] font-black text-[10px] sm:text-xs px-3 sm:px-4 py-1.5 sm:py-2 rounded-none border-0 border-none shadow-md cursor-pointer transition-transform hover:scale-105 active:scale-95 w-full sm:w-auto"
                      >
                        RENT NOW
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Banner 2: Papaya Orange McLaren Edition */}
            <div
              onClick={() => {
                const slug = (siteSettings.promoBanner2?.categorySlug || "").trim();
                if (!slug) return;
                if (slug === "flash-deals" || slug.includes("flash")) {
                  navigate({ to: "/flash-deals" });
                } else {
                  navigate({ to: "/categories/$categorySlug", params: { categorySlug: slug } });
                }
              }}
              className={`relative w-full rounded-none overflow-hidden shadow-xl border-none min-h-[220px] sm:min-h-[240px] flex items-center bg-[#FF5900] ${
                siteSettings.promoBanner2?.categorySlug ? "cursor-pointer" : ""
              }`}
            >
              {/* Pencil Color Curved Background Shape (Graphite Lead Slate #232529 so white text shows properly) */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-0"
              >
                {/* Secondary accent shadow contour */}
                <path d="M 0,0 L 42,0 Q 58,50 86,100 L 0,100 Z" fill="rgba(0,0,0,0.3)" />
                {/* Main Curve in Pencil Color (#232529) */}
                <path d="M 0,0 L 40,0 Q 55,50 82,100 L 0,100 Z" fill="#232529" />
              </svg>

              <div className="relative z-10 w-full h-full p-5 sm:p-7 flex flex-col justify-between">
                {/* Top Brand Logo (Official Website Logo) */}
                <div className="flex items-center">
                  <img
                    src={luxoraLogoWhite}
                    alt="Luxora Drive"
                    className="h-7 sm:h-9 w-auto object-contain select-none pointer-events-none"
                  />
                </div>

                {/* Center Content Row: Left Car + Right Typography */}
                <div className="grid grid-cols-12 items-center gap-2 my-auto pt-1 pb-2">
                  {/* Car Image overlapping the curve */}
                  <div className="col-span-6 sm:col-span-5 flex items-center justify-center">
                    <img
                      src={siteSettings.promoBanner2?.image || mclaren765lt}
                      alt={siteSettings.promoBanner2?.heading || "Weekend Escape"}
                      loading="lazy"
                      className="max-h-28 sm:max-h-36 w-auto object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.25)] select-none pointer-events-none hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Right Typography on Orange Background with White Font */}
                  <div className="col-span-6 sm:col-span-7 pl-2 sm:pl-4 text-white">
                    <h3 className="text-base sm:text-2xl lg:text-[28px] font-black uppercase tracking-tight leading-tight text-white">
                      {siteSettings.promoBanner2?.heading || "WEEKEND ESCAPE ??"}
                    </h3>
                    <p className="text-[10px] sm:text-xs text-orange-100 font-medium mt-1.5 leading-snug line-clamp-3">
                      {siteSettings.promoBanner2?.subheading ||
                        "Rent 4 days and get 1 day completely free • Free hotel / private villa handover."}
                    </p>

                    {/* Contact & Phone */}
                    <div className="mt-2 sm:mt-3 pt-2 border-t border-orange-300/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-orange-200 block leading-tight">
                          Hotline
                        </span>
                        <a
                          href="tel:+919953255154"
                          onClick={(e) => e.stopPropagation()}
                          className="text-sm sm:text-lg font-black text-white hover:underline leading-tight block"
                        >
                          +91 9953255154
                        </a>
                        <span className="text-[9px] text-orange-200 block">
                          www.luxoradrive.com
                        </span>
                      </div>

                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          const slug = (siteSettings.promoBanner2?.categorySlug || "").trim();
                          if (slug) {
                            if (slug === "flash-deals" || slug.includes("flash")) {
                              navigate({ to: "/flash-deals" });
                            } else {
                              navigate({ to: "/categories/$categorySlug", params: { categorySlug: slug } });
                            }
                            return;
                          }
                          setBookingCar(fleet[0]);
                        }}
                        className="bg-neutral-950 hover:bg-neutral-800 text-white font-black text-[10px] sm:text-xs px-3 sm:px-4 py-1.5 sm:py-2 rounded-none border-0 border-none shadow-md cursor-pointer transition-transform hover:scale-105 active:scale-95 w-full sm:w-auto"
                      >
                        RENT NOW
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 
        Tailor Your Car Rental in Dubai Section:
        - Deep sleek obsidian background.
        - Two-tone custom yellow & black luxury SUV on the left.
        - Clear copy and bullet points with bright yellow checkmarks on the right.
      */}
      <section
        id="tailor-dubai"
        className="w-full bg-[#0e1017] text-white border-t border-neutral-800/80 py-14 sm:py-20 px-4 sm:px-8 lg:px-12 relative overflow-hidden z-20"
      >
        <div className="w-full max-w-[1720px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 relative z-10">
          {/* Left Column: Yellow/Black Luxury Custom SUV */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[580px] lg:max-w-[650px] flex items-center justify-center group">
              {/* Subtle radial glow */}
              <div className="absolute inset-0 bg-[#FFE600]/10 rounded-full blur-3xl group-hover:bg-[#FFE600]/15 transition-all" />
              <img
                src={dubaiSuv}
                alt="Custom Two-Tone Luxury SUV in Dubai"
                loading="lazy"
                className="w-full h-auto object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.4)] relative z-10 transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
          {/* Right Column: Tailor Your Rental Copy & Bullet Points */}
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              Tailor Your Car Rental In Dubai Plan To Your Specific Requirement
            </h2>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              LuxoraRent a Car is a professional rent a car in Dubai service provider for all
              requirements. We offer tailored rental plans and services for specific preferences.
              Our business, private, wedding, and desert safari car rental in Dubai services are
              available tailored to your requirements.{" "}
              <span className="font-extrabold text-white">We offer:</span>
            </p>

            {/* Checklist with Checkmarks */}
            <ul className="space-y-2 text-xs sm:text-sm text-neutral-300 pt-1">
              <li className="flex items-start gap-2.5">
                <span className="text-[#FFE600] font-black text-base leading-tight flex-shrink-0">
                  ✓
                </span>
                <span>
                  <strong className="text-white">Hourly car rental</strong> and chauffeur service
                  for airport connections and desert safari
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#FFE600] font-black text-base leading-tight flex-shrink-0">
                  ✓
                </span>
                <span>
                  Full-day business, private, and wedding car rental services in your city
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#FFE600] font-black text-base leading-tight flex-shrink-0">
                  ✓
                </span>
                <span>
                  Full weekend and also full week{" "}
                  <strong className="text-white">exotic car rental in Dubai</strong> services
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#FFE600] font-black text-base leading-tight flex-shrink-0">
                  ✓
                </span>
                <span>Long-term monthly sports car</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#FFE600] font-black text-base leading-tight flex-shrink-0">
                  ✓
                </span>
                <span>
                  Same-day delivery and advance booking are available for all requirements
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-[#FFE600] font-black text-base leading-tight flex-shrink-0">
                  ✓
                </span>
                <span>
                  Affordable, fast car rental plans are available any day of the week, all year
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 
        Our Premium Services Section:
        - Sleek dark background matching dark luxury aesthetic
        - Middle car Mercedes-AMG G63 Maybach
        - 3 Premium Services in a clean 3-column layout
        - 3 dark service cards with white text and prominent yellow 3D offset shadow
      */}
      <section
        id="services"
        className="w-full bg-[#0a0b0e] text-white border-t border-neutral-800/80 py-16 sm:py-24 px-4 sm:px-8 lg:px-12 relative overflow-hidden z-20"
      >
        <div className="w-full max-w-[1400px] mx-auto relative z-10 flex flex-col items-center">
          {/* Section Header */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight text-center mb-4">
            Our <span className="text-[#FFE600] drop-shadow-xs" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}>Premium Services</span>
          </h2>
          <p className="max-w-4xl text-center text-xs sm:text-sm text-neutral-300 leading-relaxed mb-8 sm:mb-12 font-normal">
            At LuxoraRent a Car, we specialize in fulfilling all{" "}
            <strong className="text-white italic font-bold">rent a car in Dubai</strong> requirements. Our
            clients can call us or request their car rental Dubai service any day of the week. We will
            ensure same-day delivery for private and business rent a car requirements. Also, chauffeur
            service is available in the city for desert safari, business, and family road trip
            preferences. Call us today and book your fast car rental service for any day of the week
            with same-day delivery or pickup.
          </p>

          {/* Single Services Showcase Image (services_new.webp) */}
          <div className="relative w-full max-w-4xl flex items-center justify-center mb-10 sm:mb-14">
            <img
              src={servicesNewImg}
              alt="Luxora Drive Premium Services Fleet"
              className="w-full max-w-3xl h-auto object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.6)]"
              loading="lazy"
            />
          </div>

          {/* 3 Premium Service Cards (Synced with Services Page, Middle Corporate card kept with linked bold keywords) */}
          <div className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {/* Service 1 (From Services Page #01): Luxury Car Rentals */}
              <div className="bg-[#13151d] text-white p-6 sm:p-8 rounded-none border border-neutral-800 shadow-[7px_7px_0px_#FFE600] flex flex-col items-center text-center transition-transform hover:-translate-y-1 duration-300">
                <h3 className="font-bold text-base sm:text-lg text-white mb-3 tracking-tight">
                  Luxury Car Rentals
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  Explore Dubai in style with our exclusive collection of{" "}
                  <Link
                    to="/categories/$categorySlug"
                    params={{ categorySlug: "rent-luxury" }}
                    className="text-white font-bold hover:text-[#FFE600] underline underline-offset-4 decoration-[#FFE600]/60 transition-colors"
                  >
                    luxury car rental in Dubai
                  </Link>
                  . From iconic premium SUVs to elegant executive cars, choose the perfect vehicle for holidays,
                  business trips, weekend escapes and everyday luxury.
                </p>
              </div>

              {/* Service 2 (Middle kept as Corporate & Business Car Rental with clickable linked bold text) */}
              <div className="bg-[#13151d] text-white p-6 sm:p-8 rounded-none border border-neutral-800 shadow-[7px_7px_0px_#FFE600] flex flex-col items-center text-center transition-transform hover:-translate-y-1 duration-300">
                <h3 className="font-bold text-base sm:text-lg text-white mb-3 tracking-tight">
                  Corporate &amp; Business Car Rental
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  Command respect at every meeting with our dedicated{" "}
                  <Link
                    to="/services"
                    className="text-white font-bold hover:text-[#FFE600] underline underline-offset-4 decoration-[#FFE600]/60 transition-colors"
                  >
                    business car rental in Dubai
                  </Link>
                  . Choose from prestigious Mercedes S-Class, BMW 7 Series, and Rolls-Royce models with flexible
                  corporate invoicing, long-term leasing advantages, and priority doorstep delivery to your office or
                  hotel.
                </p>
              </div>

              {/* Service 3 (From Services Page #02/#03): Supercar Rentals */}
              <div className="bg-[#13151d] text-white p-6 sm:p-8 rounded-none border border-neutral-800 shadow-[7px_7px_0px_#FFE600] flex flex-col items-center text-center transition-transform hover:-translate-y-1 duration-300">
                <h3 className="font-bold text-base sm:text-lg text-white mb-3 tracking-tight">
                  Supercar Rentals
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  Experience the thrill of driving some of the world&rsquo;s most exciting vehicles with our{" "}
                  <Link
                    to="/categories/$categorySlug"
                    params={{ categorySlug: "rent-supercars" }}
                    className="text-white font-bold hover:text-[#FFE600] underline underline-offset-4 decoration-[#FFE600]/60 transition-colors"
                  >
                    supercar rentals in Dubai
                  </Link>
                  . Discover exceptional performance, breathtaking design and an unforgettable driving experience for
                  those who appreciate power, prestige and exclusivity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Instagram Auto-Playing Reels Showcase (4 Reels on large screens, 2 per row on small screens) */}
      <InstagramReelsSection />

      {/* Exotic Brands Under One Roof + Documents Required Sections */}
      <HomeShowcaseExtraSections />

      {/* 
        Frequently Asked Questions Section:
        - Positioned directly above Our Locations / Map section
        - Sharp simple edges (rounded-none), prominent FAQ questions with square [?] badge
        - Active item features bright yellow (#FFE600) highlight, black text, and expanded description
      */}
      <section
        id="faq"
        className="w-full bg-[#0e1017] text-white border-t border-neutral-800/80 py-14 sm:py-20 px-4 sm:px-8 lg:px-12 relative z-20 overflow-hidden"
      >
        {/* Background Vintage Porsche Illustration covering full screen of FAQ area */}
        <div className="absolute inset-0 w-full h-full pointer-events-none opacity-10 select-none z-0 overflow-hidden flex items-center justify-center">
          <img
            src={faqCarBg}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="w-full max-w-5xl mx-auto relative z-10">
          <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-center text-white mb-8 sm:mb-12 tracking-tight">
            Frequently Asked Questions
          </h2>

          <div className="flex flex-col space-y-2.5">
            {faqList.slice(0, 7).map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q} className="w-full">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className={`w-full flex items-center justify-between px-4 sm:px-5 py-3 sm:py-3.5 text-left transition-colors cursor-pointer rounded-none border border-neutral-800/80 outline-none ${isOpen
                        ? "bg-[#FFE600] text-neutral-950 font-bold border-[#FFE600]"
                        : "bg-[#14161f] text-neutral-200 hover:bg-[#1b1e28] font-normal"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 border border-current text-[10px] sm:text-[11px] font-bold shrink-0 leading-none">
                        ?
                      </span>
                      <span className="text-xs sm:text-sm tracking-tight">{item.q}</span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="bg-[#12141c] text-neutral-300 text-xs sm:text-sm leading-relaxed py-4 px-4 font-normal border border-t-0 border-neutral-800">
                      <p>{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-center mt-8">
            <Link
              to="/faq"
              className="inline-flex items-center gap-2 bg-[#FFE600] hover:bg-yellow-400 text-black font-black text-xs sm:text-sm uppercase tracking-wider px-7 py-3 rounded-none transition-transform hover:scale-105 active:scale-95 shadow-lg cursor-pointer"
            >
              <span>VIEW MORE FAQs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 
        Our Locations Section:
        - Left: "Our Locations" heading, description
        - Right: Animated Map
      */}
      <section
        id="locations"
        className="w-full bg-[#0a0b0e] border-t border-neutral-800/80 py-16 sm:py-20 px-4 sm:px-8 lg:px-12 relative z-20 overflow-hidden"
      >
        {/* Background Vintage Porsche Illustration covering full screen of Map / Locations area */}
        <div className="absolute inset-0 w-full h-full pointer-events-none opacity-10 select-none z-0 overflow-hidden flex items-center justify-center">
          <img
            src={faqCarBg}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="w-full max-w-[1720px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center relative z-10">
          {/* Left Column: Heading & Description Only */}
          <div className="lg:col-span-5 flex flex-col items-start space-y-5">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Our Locations
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-normal max-w-lg">
              Partnered with the major car hire companies, LuxoraRent A Car is your one-stop-solution to find a cheap car rental facility anywhere in Dubai.
            </p>
          </div>

          {/* Right Column: Uploaded Animated MAP.gif without white background */}
          <div className="lg:col-span-7 relative w-full flex items-center justify-center overflow-hidden bg-transparent rounded-none border-0 border-none shadow-none p-0">
            <img
              src={mapGif}
              alt="Dubai & Global Fleet Locations"
              loading="lazy"
              decoding="async"
              className="w-full h-auto max-h-[580px] object-contain select-none rounded-none border-0 border-none bg-transparent"
            />
          </div>
        </div>
      </section>

      {/* Latest Blogs Continuous Right-to-Left Strip below Map */}
      <HomeBlogsMarqueeSection />

      {/* Unified Site Footer (shared across all pages) */}
      <SiteFooter />

      {/* Luxury Rental Booking Dialog */}
      <Dialog open={!!bookingCar} onOpenChange={(open) => !open && setBookingCar(null)}>
        <DialogContent className="max-w-md bg-[#12141c] text-white p-6 rounded-2xl border border-neutral-800 shadow-2xl">
          {bookingCar && (
            <div>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: bookingCar.themeColor }}
                  >
                    LUXORA RESERVATION
                  </span>
                  <span className="text-xs font-bold text-neutral-400">
                    VEHICLE #{bookingCar.number}
                  </span>
                </div>
                <DialogTitle className="text-xl font-black text-white tracking-tight">
                  Reserve {bookingCar.make} {bookingCar.model}
                </DialogTitle>
                <DialogDescription className="text-xs text-neutral-400">
                  Select your dates and delivery location for instant concierge confirmation.
                </DialogDescription>
              </DialogHeader>

              {bookingConfirmed ? (
                <div className="py-8 text-center space-y-3">
                  <div
                    className="w-14 h-14 rounded-full mx-auto grid place-items-center text-white shadow-lg"
                    style={{ backgroundColor: bookingCar.themeColor }}
                  >
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-bold text-white">
                    Reservation Request Confirmed!
                  </h4>
                  <p className="text-xs text-neutral-300 max-w-xs mx-auto">
                    The Luxora Drive concierge team will contact you via WhatsApp / Phone within 15
                    minutes to coordinate delivery of your {bookingCar.make} {bookingCar.model}.
                  </p>
                  <Button
                    onClick={() => {
                      setBookingConfirmed(false);
                      setBookingCar(null);
                    }}
                    className="mt-4 text-xs font-bold text-white px-6 py-2 rounded-lg cursor-pointer"
                    style={{ backgroundColor: bookingCar.themeColor }}
                  >
                    Done
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setBookingSubmitting(true);
                    setBookingError(null);
                    try {
                      await sendContactInquiry({
                        name: bookingForm.name,
                        phone: bookingForm.phone,
                        serviceType: `Reservation Request: ${bookingCar.make} ${bookingCar.model}`,
                        location: bookingForm.location,
                        message: [
                          `Vehicle: ${bookingCar.make} ${bookingCar.model}`,
                          `Daily Rate: ${formatPrice(bookingCar.dailyRate)} / day`,
                          `Pickup Date: ${bookingForm.pickupDate}`,
                          `Return Date: ${bookingForm.returnDate}`,
                          `Delivery Location: ${bookingForm.location}`,
                        ].join("\n"),
                      });
                      setBookingConfirmed(true);
                    } catch (err: any) {
                      setBookingError(err?.message || "Failed to send reservation inquiry. Please try again.");
                    } finally {
                      setBookingSubmitting(false);
                    }
                  }}
                  className="space-y-4 mt-4"
                >
                  {/* Car Quick Snapshot */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-[#181a24] border border-neutral-800">
                    <img
                      src={bookingCar.image}
                      alt={bookingCar.model}
                      className="w-20 h-12 object-contain"
                    />
                    <div>
                      <div className="text-sm font-bold text-white">
                        {bookingCar.make} {bookingCar.model}
                      </div>
                      <div
                        className="text-xs font-extrabold"
                        style={{ color: bookingCar.themeColor }}
                      >
                          {formatPrice(bookingCar.dailyRate)} / day
                      </div>
                      <div className="text-[10px] text-neutral-400">
                          Deposit: {formatPrice(bookingCar.securityDeposit)} • {bookingCar.includedMileage}
                      </div>
                    </div>
                  </div>

                  {/* Date Selection */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                        PICKUP DATE
                      </label>
                      <div className="flex items-center gap-2 border border-neutral-700 rounded-lg px-3 py-2 text-xs bg-[#181a24]">
                        <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                        <input
                          type="date"
                          value={bookingForm.pickupDate}
                          onChange={(e) => setBookingForm({ ...bookingForm, pickupDate: e.target.value })}
                          required
                          className="w-full text-white bg-transparent outline-none text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                        RETURN DATE
                      </label>
                      <div className="flex items-center gap-2 border border-neutral-700 rounded-lg px-3 py-2 text-xs bg-[#181a24]">
                        <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                        <input
                          type="date"
                          value={bookingForm.returnDate}
                          onChange={(e) => setBookingForm({ ...bookingForm, returnDate: e.target.value })}
                          required
                          className="w-full text-white bg-transparent outline-none text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Location Selection */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                      DELIVERY LOCATION
                    </label>
                    <div className="flex items-center gap-2 border border-neutral-700 rounded-lg px-3 py-2 text-xs bg-[#181a24]">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                      <select
                        value={bookingForm.location}
                        onChange={(e) => setBookingForm({ ...bookingForm, location: e.target.value })}
                        className="w-full text-white outline-none bg-[#181a24] text-xs"
                      >
                        <option className="bg-[#181a24] text-white">International Airport (VIP Terminal Handover)</option>
                        <option className="bg-[#181a24] text-white">Hotel / Private Villa Doorstep Delivery</option>
                        <option className="bg-[#181a24] text-white">Luxora Showroom Collection</option>
                      </select>
                    </div>
                  </div>

                  {/* Driver Contact Info */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                        FULL NAME
                      </label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={bookingForm.name}
                        onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })}
                        required
                        className="w-full border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white bg-[#181a24] outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
                        PHONE / WHATSAPP
                      </label>
                      <input
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={bookingForm.phone}
                        onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                        required
                        className="w-full border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white bg-[#181a24] outline-none"
                      />
                    </div>
                  </div>

                  {/* Total Estimate Calculation */}
                  <div className="bg-[#181a24] p-3 rounded-lg text-xs space-y-1 text-neutral-300 border border-neutral-800">
                    <div className="flex justify-between">
                        <span>3 Days Rental ({formatPrice(bookingCar.dailyRate)} × 3)</span>
                      <span className="font-semibold text-white">
                          {formatPrice(bookingCar.dailyRate * 3)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Refundable Security Deposit</span>
                      <span className="font-semibold text-white">
                          {formatPrice(bookingCar.securityDeposit)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-neutral-700/80 pt-1 text-white font-bold">
                      <span>Estimated Total</span>
                      <span style={{ color: bookingCar.themeColor }}>
                          {formatPrice(bookingCar.dailyRate * 3 + bookingCar.securityDeposit)}
                      </span>
                    </div>
                  </div>

                  {bookingError && (
                    <div className="p-2.5 bg-red-950/50 border border-red-700/70 text-red-200 text-[11px] rounded-lg">
                      {bookingError}
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={bookingSubmitting}
                    className="w-full text-xs font-bold text-white py-2.5 rounded-lg shadow cursor-pointer disabled:opacity-60"
                    style={{ backgroundColor: bookingCar.themeColor }}
                  >
                    {bookingSubmitting ? "SENDING REQUEST..." : "CONFIRM RESERVATION REQUEST"}
                  </Button>
                </form>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dedicated Vehicle Details Page / Modal (Opened via Yellow Arrow Button) */}
      <Dialog
        open={!!selectedCarDetails}
        onOpenChange={(open) => !open && setSelectedCarDetails(null)}
      >
        <DialogContent className="max-w-2xl bg-[#12141c] text-white p-6 sm:p-8 rounded-2xl border border-neutral-800 shadow-2xl overflow-y-auto max-h-[92vh]">
          {selectedCarDetails && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-neutral-800 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="bg-[#FFE600] text-neutral-950 text-[10px] font-black uppercase px-2 py-0.5 rounded shadow-xs">
                      {selectedCarDetails.category}
                    </span>
                    {selectedCarDetails.topBadge && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">
                        {selectedCarDetails.topBadge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {selectedCarDetails.name}
                  </h3>
                  <p className="text-xs text-neutral-400 font-medium mt-1">
                    Official Luxora Drive Fleet • Verified Condition • Doorstep Delivery Available
                  </p>
                </div>
              </div>

              {/* Multi-Image Interactive Gallery (Drag/Swipe + Chevrons) */}
              <div className="space-y-2">
                <div
                  {...getModalDragProps(
                    `modal-${selectedCarDetails.id}`,
                    selectedCarDetails.images.length,
                    () => handleCardPrevImage(selectedCarDetails.id, selectedCarDetails.images.length),
                    () => handleCardNextImage(selectedCarDetails.id, selectedCarDetails.images.length)
                  )}
                  className="relative w-full h-56 sm:h-64 bg-black rounded-xl p-4 flex items-center justify-center overflow-hidden border border-neutral-800 cursor-grab active:cursor-grabbing select-none touch-pan-y"
                >
                  <button
                    type="button"
                    onClick={() => handleCardPrevImage(selectedCarDetails.id, selectedCarDetails.images.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white shadow border border-neutral-700 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 z-20"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCardNextImage(selectedCarDetails.id, selectedCarDetails.images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white shadow border border-neutral-700 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 z-20"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <img
                    src={
                      selectedCarDetails.images[
                        (cardImageIndices[selectedCarDetails.id] || 0) % Math.max(1, selectedCarDetails.images.length)
                      ] || selectedCarDetails.images[0]
                    }
                    alt={selectedCarDetails.name}
                    draggable={false}
                    style={getModalImageStyle(`modal-${selectedCarDetails.id}`)}
                    className="max-h-48 w-auto object-contain drop-shadow-[0_16px_20px_rgba(0,0,0,0.4)] select-none pointer-events-none"
                    key={`modal-img-${selectedCarDetails.id}-${cardImageIndices[selectedCarDetails.id] || 0}`}
                  />

                  <div className="absolute bottom-2.5 right-3 text-[10px] font-mono font-bold text-neutral-300 bg-neutral-900/80 px-2 py-0.5 rounded border border-neutral-700">
                    Photo {((cardImageIndices[selectedCarDetails.id] || 0) % Math.max(1, selectedCarDetails.images.length)) + 1} of {selectedCarDetails.images.length}
                  </div>
                </div>

                {/* Thumbnails Selector */}
                <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                  {selectedCarDetails.images.map((thumbSrc, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setCardImageIndices((prev) => ({ ...prev, [selectedCarDetails.id]: idx }))
                      }
                      className={`h-12 w-20 rounded-lg border p-1 bg-[#181a24] flex items-center justify-center cursor-pointer transition-all ${(cardImageIndices[selectedCarDetails.id] || 0) === idx
                        ? "border-2 border-[#FFE600] shadow-sm scale-105"
                        : "border-neutral-800 opacity-60 hover:opacity-100"
                        }`}
                    >
                      <img
                        src={thumbSrc}
                        alt={`Thumb ${idx + 1}`}
                        className="max-h-full max-w-full object-contain pointer-events-none"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                {selectedCarDetails.description}
              </p>

              {/* Full Technical Specifications Grid */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-neutral-400 mb-2.5">
                  TECHNICAL SPECIFICATIONS
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="bg-[#181a24] p-2.5 rounded-lg border border-neutral-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                      ENGINE
                    </span>
                    <span className="text-xs font-black text-white block mt-0.5">
                      {selectedCarDetails.specs.engine}
                    </span>
                  </div>
                  <div className="bg-[#181a24] p-2.5 rounded-lg border border-neutral-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                      HORSEPOWER
                    </span>
                    <span className="text-xs font-black text-white block mt-0.5">
                      {selectedCarDetails.specs.power}
                    </span>
                  </div>
                  <div className="bg-[#181a24] p-2.5 rounded-lg border border-neutral-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                      0-100 KM/H
                    </span>
                    <span className="text-xs font-black text-white block mt-0.5">
                      {selectedCarDetails.specs.accel}
                    </span>
                  </div>
                  <div className="bg-[#181a24] p-2.5 rounded-lg border border-neutral-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                      TOP SPEED
                    </span>
                    <span className="text-xs font-black text-white block mt-0.5">
                      {selectedCarDetails.specs.speed}
                    </span>
                  </div>
                  <div className="bg-[#181a24] p-2.5 rounded-lg border border-neutral-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                      TRANSMISSION
                    </span>
                    <span className="text-xs font-black text-white block mt-0.5">
                      {selectedCarDetails.specs.gear}
                    </span>
                  </div>
                  <div className="bg-[#181a24] p-2.5 rounded-lg border border-neutral-800">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">
                      KERB WEIGHT
                    </span>
                    <span className="text-xs font-black text-white block mt-0.5">
                      {selectedCarDetails.specs.weight}
                    </span>
                  </div>
                </div>
              </div>

              {/* Special Features */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-neutral-400 mb-2">
                  HIGHLIGHTED FEATURES
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-300 font-medium">
                  {selectedCarDetails.features.map((feat, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#FFE600] stroke-[3] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#FFE600] stroke-[3] shrink-0" />
                    <span>24/7 VIP Doorstep Delivery in Dubai</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#FFE600] stroke-[3] shrink-0" />
                    <span>Full Comprehensive Insurance Included</span>
                  </div>
                </div>
              </div>

              {/* Pricing & Booking Action Footer */}
              <div className="pt-4 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-black text-white leading-none">
                      {formatPrice(selectedCarDetails.dailyRate)}
                    </span>
                    <span className="text-xs text-neutral-400 font-semibold">/ Day</span>
                    <span className="text-xs text-neutral-500 line-through font-bold">
                      {formatPrice(selectedCarDetails.originalDailyRate)}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500 text-white leading-none">
                      {selectedCarDetails.dailyDiscount} OFF
                    </span>
                  </div>
                  <div className="text-xs text-neutral-400 font-medium mt-0.5">
                    Monthly Rate:{" "}
                    <strong className="text-white">
                      {formatPrice(selectedCarDetails.monthlyRate)}
                    </strong>
                    {selectedCarDetails.monthlyDiscount ? ` (${selectedCarDetails.monthlyDiscount})` : ""}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <a
                    href={buildCarDetailsWhatsAppUrl({
                      carName: selectedCarDetails.name,
                      category: selectedCarDetails.category,
                      dailyRateText: formatPrice(selectedCarDetails.dailyRate),
                      monthlyRateText: formatPrice(selectedCarDetails.monthlyRate),
                    })}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-[#128C7E] hover:bg-white text-white hover:text-black py-2.5 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                  <Button
                    onClick={() => {
                      handleBookProductCard(selectedCarDetails);
                      setSelectedCarDetails(null);
                    }}
                    className="flex-1 sm:flex-initial bg-[#FFE600] hover:bg-[#FACC15] text-neutral-950 py-2.5 px-6 rounded-xl text-xs font-black shadow-md cursor-pointer transition-transform hover:scale-105 active:scale-95 flex items-center gap-1.5"
                  >
                    <Key className="w-3.5 h-3.5" /> BOOK NOW
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Product Card Inquire Now Popup Modal (matches Product Details Enquiry Popup) */}
      <CarEnquiryModal
        car={enquiryCar}
        onClose={() => setEnquiryCar(null)}
        formatPrice={formatPrice}
      />
    </main>
  );
}

export default CarShowcasePage;
