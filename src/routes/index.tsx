import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createFileRoute, useNavigate, Link } from "@/lib/router";
import { categoryNameToSlug, allCarBrands as defaultBrands } from "@/data/cars";
import { getCategoriesServerFn, getCarsServerFn, getBrandsServerFn, sortCarsByOrder, getCachedCarsSync, hasFullCarsInMemorySync, hydrateCarsByIds } from "@/lib/cars-api";
import {
  CURRENCIES,
  type CurrencyCode,
  type CurrencyConfig,
  useSyncedCurrency,
  usePriceFilter,
  matchesPriceFilter,
} from "@/lib/price-filter";
import { PriceFilterControl, ActivePriceFilterBanner } from "@/components/layout/PriceFilterControl";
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
import ferarri2 from "../assets/ferarri2.webp";
import ferarri3 from "../assets/ferarri3.webp";
import ferarri4 from "../assets/ferarri4.webp";
import ferarri5 from "../assets/ferarri5.webp";


import ferarriblack1 from "../assets/ferarriblack1.webp";
import ferarriblack2 from "../assets/ferarriblack2.webp";
import ferarriblack3 from "../assets/ferarriblack3.webp";
import ferarriblack4 from "../assets/ferarriblack4.webp";
import ferarriblack5 from "../assets/ferarriblack5.webp";

import mclaren765lt from "@/assets/mclaren-765lt.png";
import bmwM5Cs from "@/assets/bmw-m5-cs.png";
import audiRsQ8 from "@/assets/audi-rs-q8.png";
import porscheGt3Rs from "@/assets/porsche-gt3-rs.png";
import porscheRed from "@/assets/porsche-red.png";
import dubaiSuv from "@/assets/dubai_custom_suv.webp";
import lamboHuracanTiffany from "@/assets/lambo-huracan-tiffany.png";
import lamboHuracanWhite from "@/assets/lambo-huracan-white.png";
import lamboEvoCoupe from "@/assets/lambo-evo-coupe.png";
import lamboHuracanSto from "@/assets/lambo-huracan-sto.png";
import mercedesG63Maybach from "@/assets/mercedes-g63-maybach.png";
import mapGif from "@/assets/MAP.gif";
import faqCarBg from "@/assets/faq-car-bg.webp";
import luxoraLogo from "@/assets/luxora-logo.png";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";
import loadingWebp from "@/assets/loading.webp";
import heroVideo from "@/assets/herovideo.mp4";

import camaro1 from "../assets/camaro1.webp";
import camaro2 from "../assets/camaro2.webp";
import camaro3 from "../assets/camaro3.webp";
import camaro4 from "../assets/camaro4.webp";
import camaro5 from "../assets/camaro5.webp";


// Sky / Tiffany LV Patrol Images
import sky1 from "@/assets/sky1.png";
import sky2 from "@/assets/sky2.webp";
import sky3 from "@/assets/sky3.webp";
import sky4 from "@/assets/sky4.webp";
import img1 from "@/assets/img1.webp";
import img3 from "@/assets/img3.webp";
import img4 from "@/assets/img4.webp";
import img5 from "@/assets/img5.webp";

// White Platinum Patrol Images
import white1 from "@/assets/white1.webp";
import white2 from "@/assets/white2.webp";
import white3 from "@/assets/white3.webp";
import white4 from "@/assets/white4.webp";
import white5 from "@/assets/white5.webp";

// Brown / Executive Tan Patrol Images
import brown1 from "@/assets/brown1.webp";
import brown2 from "@/assets/brown2.webp";
import brown3 from "@/assets/brown3.webp";
import brown4 from "@/assets/brown4.webp";
import brown5 from "@/assets/brown5.webp";

// Car / Hermes Orange Edition Patrol Images
import car1 from "@/assets/car1.webp";
import car2 from "@/assets/car2.webp";
import car3 from "@/assets/car3.webp";
import car4 from "@/assets/car4.webp";

// Lambo Tiffany EVO Spyder Images (lambo0 to lambo4)
import lambo0 from "@/assets/lambo0.png";
import lambo1 from "@/assets/lambo1.webp";
import lambo2 from "@/assets/lambo2.webp";
import lambo3 from "@/assets/lambo3.webp";
import lambo4 from "@/assets/lambo4.webp";

// Lambo Blue EVO Spyder Images (blue1 to blue5)
import blue1 from "@/assets/blue1.webp";
import blue2 from "@/assets/blue2.webp";
import blue3 from "@/assets/blue3.webp";
import blue4 from "@/assets/blue4.webp";
import blue5 from "@/assets/blue5.webp";

// Lambo Yellow EVO Spyder Images (yellow1 to yellow6)
import yellow1 from "@/assets/yellow1.webp";
import yellow2 from "@/assets/yellow2.webp";
import yellow3 from "@/assets/yellow3.webp";
import yellow4 from "@/assets/yellow4.webp";
import yellow5 from "@/assets/yellow5.webp";
import yellow6 from "@/assets/yellow6.webp";

// Land Rover Defender White Images (whitesuv1-whitesuv5 & suv1-suv6)
import whitesuv1 from "@/assets/whitesuv1.webp";
import whitesuv2 from "@/assets/whitesuv2.webp";
import whitesuv3 from "@/assets/whitesuv3.webp";
import whitesuv4 from "@/assets/whitesuv4.webp";
import whitesuv5 from "@/assets/whitesuv5.webp";
import suv1 from "@/assets/suv1.webp";
import suv2 from "@/assets/suv2.webp";
import suv3 from "@/assets/suv3.webp";
import suv4 from "@/assets/suv4.webp";
import suv5 from "@/assets/suv5.webp";
import suv6 from "@/assets/suv6.webp";

// Land Rover Defender Black Edition Images (suvblack1 to suvblack5)
import suvblack1 from "@/assets/suvblack1.webp";
import suvblack2 from "@/assets/suvblack2.webp";
import suvblack3 from "@/assets/suvblack3.webp";
import suvblack4 from "@/assets/suvblack4.webp";
import suvblack5 from "@/assets/suvblack5.webp";

// Sports Camaro SS Orange Images (sports1 to sports5)
import sports1 from "@/assets/sports1.webp";
import sports2 from "@/assets/sports2.webp";
import sports3 from "@/assets/sports3.webp";
import sports4 from "@/assets/sports4.webp";
import sports5 from "@/assets/sports5.webp";

// Ferrari F8 Tributo Yellow Racing Livery Images (tributo1 to tributo5)
import tributo1 from "@/assets/tributo1.webp";
import tributo2 from "@/assets/tributo2.webp";
import tributo3 from "@/assets/tributo3.webp";
import tributo4 from "@/assets/tributo4.webp";
import tributo5 from "@/assets/tributo5.webp";

// Nissan Patrol Orange Custom Two-Tone Images (orange1 to orange5)
import orange1 from "@/assets/orange1.webp";
import orange2 from "@/assets/orange2.webp";
import orange3 from "@/assets/orange3.webp";
import orange4 from "@/assets/orange4.webp";
import orange5 from "@/assets/orange5.webp";

// Lumma CLR LD Defender Acid Green Images (rover1 to rover5)
import rover1 from "@/assets/rover1.webp";
import rover2 from "@/assets/rover2.webp";
import rover3 from "@/assets/rover3.webp";
import rover4 from "@/assets/rover4.webp";
import rover5 from "@/assets/rover5.webp";

// Ferrari Roma White Images (rumo1 to rumo5)
import rumo1 from "@/assets/rumo1.webp";
import rumo2 from "@/assets/rumo2.webp";
import rumo3 from "@/assets/rumo3.webp";
import rumo4 from "@/assets/rumo4.webp";
import rumo5 from "@/assets/rumo5.webp";

// Jeep Gladiator Rubicon Fire Red Images (jeep1 to jeep6)
import jeep1 from "@/assets/jeep1.webp";
import jeep2 from "@/assets/jeep2.webp";
import jeep3 from "@/assets/jeep3.webp";
import jeep4 from "@/assets/jeep4.webp";
import jeep5 from "@/assets/jeep5.webp";
import jeep6 from "@/assets/jeep6.webp";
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
  { id: "dubai-mall", name: "Dubai Mall", subtitle: "Downtown & Burj Khalifa Strip", carsAvailable: 65, deliveryTime: "10 mins", x: 62, y: 15 },
  { id: "mall-of-emirates", name: "Mall of Emirates", subtitle: "Al Barsha 1 VIP Drop-off", carsAvailable: 42, deliveryTime: "15 mins", x: 72, y: 28 },
  { id: "business-bay", name: "Business Bay", subtitle: "Financial & Corporate Towers", carsAvailable: 55, deliveryTime: "12 mins", x: 84, y: 24 },
  { id: "dubai-marina", name: "Dubai Marina", subtitle: "Marina Walk & JBR Waterfront", carsAvailable: 58, deliveryTime: "15 mins", x: 58, y: 39 },
  { id: "international-city", name: "International City", subtitle: "Warsan & Dragon Mart Zone", carsAvailable: 32, deliveryTime: "25 mins", x: 67, y: 48 },
  { id: "sheikh-zayed-road", name: "Shaikh Zayed Road", subtitle: "Main Luxury Highway Strip", carsAvailable: 70, deliveryTime: "10 mins", x: 81, y: 44 },
  { id: "palm-jumeirah", name: "Palm Jumeriah", subtitle: "Atlantis & Luxury Coastal Villas", carsAvailable: 50, deliveryTime: "20 mins", x: 54, y: 58 },
  { id: "dubai-airport", name: "Dubai Airport", subtitle: "Terminal 1, 2, 3 VIP Handover", carsAvailable: 80, deliveryTime: "Instant VIP", x: 72, y: 64 },
  { id: "jumeirah-lake-towers", name: "Jumeirah Lake Towers", subtitle: "JLT Cluster Delivery Hub", carsAvailable: 38, deliveryTime: "15 mins", x: 81, y: 58 },
  { id: "al-quoz", name: "Al Quoz", subtitle: "Creative Arts & Performance Hub", carsAvailable: 40, deliveryTime: "15 mins", x: 60, y: 69 },
  { id: "deira", name: "Deira Dubai", subtitle: "Old Dubai & Gold Souk Waterfront", carsAvailable: 36, deliveryTime: "20 mins", x: 87, y: 74 },
];

export interface FaqItem {
  q: string;
  a: string;
}

const faqList: FaqItem[] = [
  {
    q: "What Are The Benefits Of Monthly Car Rental?",
    a: "For long-term monthly car rental service in Dubai, LuxoraRent a Car offers more attractive and discounted per-day prices. Also, for your long trip to Dubai or a business stay here in the city, you will not have to depend on local transport. Additionally, our fully maintained car will not need any extra effort from you. It will be like owning the car for a month but minus all the maintenance requirements.",
  },
  {
    q: "Is There A Car Delivery Service Available In Dubai?",
    a: "Yes, we provide free doorstep car delivery and pick-up services across all key locations in Dubai, including Dubai International Airport (DXB), your private hotel, residence, or office 24/7.",
  },
  {
    q: "What Is The Deposit Policy?",
    a: "We offer zero-deposit rental packages across many luxury, SUV, and sports models. For vehicles requiring a security deposit, it is processed securely via credit card and fully refunded within 14 to 21 working days after clearance of Salik tolls and traffic fines.",
  },
  {
    q: "What Is The Policy If I Violate Any Traffic Rules?",
    a: "Any traffic violations, speeding fines, or parking penalties incurred during your rental period will be settled by the renter according to official RTA and Dubai Police records, plus nominal administrative fees.",
  },
  {
    q: "Is Salik Gate Crossing Covered In The Rental Fee?",
    a: "Salik (Dubai toll gate) charges are recorded automatically as you pass through toll gates. A fee of 5 AED per gate crossing will be charged and billed at the conclusion of your rental duration.",
  },
  {
    q: "Is It Possible To Extend The Length Of My Rent A Car In Dubai Agreement?",
    a: "Yes, you can easily extend your rental agreement at any time by notifying our concierge team via WhatsApp or phone at least 24 hours prior to the contract expiration date.",
  },
  {
    q: "What Documents Are Required To Rent A Car In Dubai?",
    a: "UAE residents must provide a valid UAE Driving License and Emirates ID. Tourists and international visitors require a Passport, Entry Visit Visa with stamp, home country Driving License, and an International Driving Permit (IDP) where applicable.",
  },
  {
    q: "Is There An Age Limit For Car Rental Service In Dubai?",
    a: "The minimum legal age to rent standard vehicles is 21 years old. For select exotic supercars and high-horsepower luxury sports cars, the minimum required age is 23 or 25 years with valid driving experience.",
  },
  {
    q: "What Happens In Case Of An Accident Or Breakdown?",
    a: "In the unlikely event of an accident or mechanical failure, do not move the vehicle unless instructed, call Dubai Police (999) to obtain an official police report, and contact our 24/7 emergency dispatch line for instant roadside assistance and a replacement vehicle.",
  },
];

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
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isLocationsDropdownOpen, setIsLocationsDropdownOpen] = useState(false);
  const [activeLocationId, setActiveLocationId] = useState<string>("dubai-mall");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileOpenSection, setMobileOpenSection] = useState<"brands" | "categories" | "locations" | "currency" | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Dynamic categories and cars from MongoDB / Admin Panel (No demo data)
  const [dynamicCategories, setDynamicCategories] = useState<RentalCategory[]>(() => {
    if (typeof window !== "undefined") {
      try {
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
      } catch {}
    }
    return [];
  });

  const [dynamicCars, setDynamicCars] = useState<PorscheProductCard[]>(() => {
    if (!hasFullCarsInMemorySync()) return [];
    const cached = getCachedCarsSync();
    if (cached && cached.length > 0) {
      return sortCarsByOrder(cached).map((c: any) => ({
        id: c.id,
        topBadge: c.brand?.toUpperCase(),
        category: c.category,
        name: c.name,
        images: c.images && c.images.length > 0 ? c.images : [luxoraLogoWhite],
        dailyRate: c.dailyRate,
        originalDailyRate: c.originalDailyRate || c.dailyRate,
        dailyDiscount:
          c.originalDailyRate && c.originalDailyRate > c.dailyRate
            ? `${Math.round(((c.originalDailyRate - c.dailyRate) / c.originalDailyRate) * 100)}% OFF`
            : "",
        monthlyRate: c.monthlyRate || c.dailyRate * 22,
        originalMonthlyRate:
          c.originalMonthlyRate || (c.monthlyRate ? c.monthlyRate * 1.3 : c.dailyRate * 30),
        monthlyDiscount: "SAVE 25%",
        isFlashSale: Boolean(c.flashSale?.active),
        flashSaleBadge:
          c.flashSale?.badgeText ||
          (c.flashSale?.discountPercent ? `${c.flashSale.discountPercent}% FLASH DEAL` : ""),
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
      }));
    }
    return [];
  });
  const [isLoadingCars, setIsLoadingCars] = useState<boolean>(() => !hasFullCarsInMemorySync());

  const [dynamicBrands, setDynamicBrands] = useState<CarBrandItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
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
      } catch {}
    }
    return defaultBrands;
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
            count: c.carsCount ? `${c.carsCount} Cars` : "Available",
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
              count: b.carsCount ? `${b.carsCount} CARS` : "AVAILABLE",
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
            const origMonthly = c.originalMonthlyRate || (c.monthlyRate ? Math.round(c.monthlyRate * 1.3) : c.dailyRate * 30);
            const mRate = c.monthlyRate || c.dailyRate * 22;
            const mPct = origMonthly > mRate ? Math.round(((origMonthly - mRate) / origMonthly) * 100) : 25;
            return {
              id: c.id,
              topBadge: c.brand?.toUpperCase(),
              category: c.category,
              name: c.name,
              images: c.images && c.images.length > 0 ? c.images : [luxoraLogoWhite],
              dailyRate: c.dailyRate,
              originalDailyRate: c.originalDailyRate || c.dailyRate,
              dailyDiscount:
                c.originalDailyRate && c.originalDailyRate > c.dailyRate
                  ? `${Math.round(((c.originalDailyRate - c.dailyRate) / c.originalDailyRate) * 100)}% OFF`
                  : "",
              monthlyRate: mRate,
              originalMonthlyRate: origMonthly,
              monthlyDiscount: `SAVE ${mPct}%`,
              isFlashSale: Boolean(c.flashSale?.active),
              flashSaleBadge:
                c.flashSale?.badgeText ||
                (c.flashSale?.discountPercent ? `${c.flashSale.discountPercent}% FLASH DEAL` : ""),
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
        } else {
          setDynamicCars([]);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingCars(false));
  }, []);

  // Filter dynamic cars on flash sale for the homepage flash deals section (only when Flash Deal is toggled active)
  const homeFlashCars = useMemo(() => {
    return dynamicCars.filter((c) => c.isFlashSale && matchesPriceFilter(c.dailyRate, priceFilter));
  }, [dynamicCars, priceFilter]);

  const bestRentedCars = useMemo(() => {
    return dynamicCars.filter((card) => card.featuredOnHome !== false);
  }, [dynamicCars]);

  const filteredBestRentedCars = useMemo(() => {
    return bestRentedCars.filter((card) => matchesPriceFilter(card.dailyRate, priceFilter));
  }, [bestRentedCars, priceFilter]);

  const visibleHomeCardIdsKey = useMemo(() => {
    const visibleBestIds = filteredBestRentedCars.slice(0, visibleBestRentedCount).map((c) => c.id);
    const flashIds = homeFlashCars.map((c) => c.id);
    return Array.from(new Set([...flashIds, ...visibleBestIds])).join("|");
  }, [filteredBestRentedCars, homeFlashCars, visibleBestRentedCount]);

  // Progressive per-card multi-image hydration for all visible Home cards (flash + best rented)
  useEffect(() => {
    if (!visibleHomeCardIdsKey) return;
    let active = true;
    const ids = visibleHomeCardIdsKey.split("|").filter(Boolean);
    hydrateCarsByIds(ids, (fullDoc) => {
      if (!active || !fullDoc?.id || !Array.isArray(fullDoc.images) || fullDoc.images.length <= 1) return;
      const targetId = fullDoc.id.toLowerCase();
      setDynamicCars((prev) =>
        prev.map((c) =>
          c.id.toLowerCase() === targetId && fullDoc.images.length > c.images.length
            ? { ...c, images: fullDoc.images }
            : c
        )
      );
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, [visibleHomeCardIdsKey]);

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
        }, 1250);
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
  const [bookingCar, setBookingCar] = useState<CarItem | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // Dedicated Car Details Page / Modal state (opened via yellow arrow button)
  const [selectedCarDetails, setSelectedCarDetails] = useState<PorscheProductCard | null>(null);

  // Product cards multi-image carousel state
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({});
  const cardTouchStartRef = useRef<{ id: string; x: number } | null>(null);
  const suppressCardClickRef = useRef(false);

  // Dragging / swiping state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  // Pagination for "OUR BEST RENTED": starts at 4 cars, View More reveals the rest
  const [visibleBestRentedCount, setVisibleBestRentedCount] = useState<number>(4);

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
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2, "0")}h : ${m.toString().padStart(2, "0")}m : ${s.toString().padStart(2, "0")}s`;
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

  // Product Card multi-image slider handlers
  const ensureCardImagesHydrated = (cardId: string) => {
    const existing = dynamicCars.find((c) => c.id === cardId);
    if (!existing || existing.images.length <= 1) {
      hydrateCarsByIds([cardId], (fullDoc) => {
        if (!fullDoc?.id || !Array.isArray(fullDoc.images) || fullDoc.images.length <= 1) return;
        const targetId = fullDoc.id.toLowerCase();
        setDynamicCars((prev) =>
          prev.map((c) =>
            c.id.toLowerCase() === targetId && fullDoc.images.length > c.images.length
              ? { ...c, images: fullDoc.images }
              : c
          )
        );
      }).catch(() => {});
    }
  };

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

  const handleCardTouchStart = (cardId: string, clientX: number, target?: EventTarget | null) => {
    if (target instanceof HTMLElement && target.closest("button, a")) return;
    cardTouchStartRef.current = { id: cardId, x: clientX };
  };

  const handleCardTouchEnd = (cardId: string, clientX: number) => {
    if (!cardTouchStartRef.current || cardTouchStartRef.current.id !== cardId) return;
    const diff = clientX - cardTouchStartRef.current.x;
    const len = dynamicCars.find((c) => c.id === cardId)?.images?.length || 1;
    if (Math.abs(diff) > 25) {
      // Prevent parent card onClick navigation when user dragged horizontally to switch card image
      suppressCardClickRef.current = true;
      setTimeout(() => {
        suppressCardClickRef.current = false;
      }, 120);
      if (diff < 0) {
        handleCardNextImage(cardId, len);
      } else {
        handleCardPrevImage(cardId, len);
      }
    }
    cardTouchStartRef.current = null;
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
      className={`w-full bg-[#0a0b0e] text-neutral-100 select-none relative overflow-x-hidden ${
        introPhase === "tearing" ? "animate-paper-reveal" : ""
      }`}
    >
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
              {/* Left Tearing Page Half (Ripping downwards from top left) */}
              <div className="page-tear-left animate-paper-tear-left">
                <div className="w-full h-full bg-[#060709] flex flex-col items-center justify-center relative overflow-hidden select-none">
                  <div className="flex items-center justify-center">
                    <img
                      src={luxoraLogoWhite}
                      alt=""
                      className="h-20 sm:h-28 md:h-36 w-auto object-contain brightness-110 drop-shadow-[0_0_30px_rgba(255,230,0,0.5)]"
                    />
                  </div>
                </div>
              </div>

              {/* Right Tearing Page Half (Ripping downwards from top right) */}
              <div className="page-tear-right animate-paper-tear-right">
                <div className="w-full h-full bg-[#060709] flex flex-col items-center justify-center relative overflow-hidden select-none">
                  <div className="flex items-center justify-center">
                    <img
                      src={luxoraLogoWhite}
                      alt=""
                      className="h-20 sm:h-28 md:h-36 w-auto object-contain brightness-110 drop-shadow-[0_0_30px_rgba(255,230,0,0.5)]"
                    />
                  </div>
                </div>
              </div>

              {/* Top-to-Bottom Ripping Seam Beam */}
              <div className="absolute top-0 bottom-0 left-[49.5%] w-2 bg-gradient-to-b from-amber-200 via-white to-amber-300 shadow-[0_0_30px_rgba(255,255,255,1)] animate-tear-down-beam pointer-events-none z-30" />

              {/* Flying torn paper fragment scraps */}
              <div className="absolute top-[28%] left-[49%] w-5 h-8 bg-neutral-200 shadow-xl rounded-xs animate-scrap-left pointer-events-none z-30 border border-white" />
              <div className="absolute top-[52%] left-[51%] w-6 h-9 bg-neutral-300 shadow-xl rounded-xs animate-scrap-right pointer-events-none z-30 border border-white" />
              <div className="absolute top-[75%] left-[48%] w-4 h-6 bg-neutral-100 shadow-xl rounded-xs animate-scrap-left pointer-events-none z-30 border border-white" />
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
              onClick={() => setIsMobileMenuOpen(false)}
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
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                HOME
              </a>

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
                    {dynamicBrands.map((brand) => (
                      <Link
                        key={brand.id}
                        to="/brands/$brandSlug"
                        params={{ brandSlug: brand.id }}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2 py-1.5 px-2 hover:bg-neutral-900 transition-colors border-b border-neutral-800/60 cursor-pointer"
                      >
                        {brand.logo ? (
                          <img
                            src={brand.logo}
                            alt={brand.name}
                            className="w-5 h-5 object-contain shrink-0"
                            loading="lazy"
                          />
                        ) : (
                          <span className="w-5 text-center text-[10px] font-black text-[#FFE600] shrink-0">
                            {brand.name[0]}
                          </span>
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className="font-medium text-xs text-neutral-200 hover:text-[#FFE600] transition-colors truncate">
                            {brand.name}
                          </span>
                          <span className="text-[9px] text-neutral-500 font-normal">
                            {brand.count}
                          </span>
                        </div>
                      </Link>
                    ))}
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
                  <div className="pb-3 pt-1 grid grid-cols-2 gap-x-3 animate-in fade-in duration-150">
                    <div className="flex flex-col">
                      {dubaiLocations.slice(0, 6).map((loc, idx) => (
                        <a
                          key={loc.id}
                          href="#locations"
                          onClick={() => {
                            setActiveLocationId(loc.id);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`flex items-center gap-1.5 py-1.5 text-[11px] font-normal text-neutral-300 hover:text-[#FFE600] transition-colors ${
                            idx < 5 ? "border-b border-neutral-800/60" : ""
                          }`}
                        >
                          <span className="text-xs text-neutral-500">&gt;</span>
                          <span className="truncate">{loc.name}</span>
                        </a>
                      ))}
                    </div>
                    <div className="flex flex-col">
                      {dubaiLocations.slice(6, 12).map((loc, idx) => (
                        <a
                          key={loc.id}
                          href="#locations"
                          onClick={() => {
                            setActiveLocationId(loc.id);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`flex items-center gap-1.5 py-1.5 text-[11px] font-normal text-neutral-300 hover:text-[#FFE600] transition-colors ${
                            idx < 5 ? "border-b border-neutral-800/60" : ""
                          }`}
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
        className="car-showroom-fullscreen min-h-screen w-full flex flex-col justify-between select-none relative overflow-hidden"
      >
        {/* 
          Background Hero Video:
          - Plays seamlessly behind the luxury hero stage
          - On large screens (lg, xl, 2xl), precisely focused on the car
        */}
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

        {/* 
        Navbar: Fully transparent (no background color, no glass blur, completely transparent)
        Buttons: Home, All brands, Flash Sale, Categories, Locations, Blogs, Contact US
        Currency Dropdown: AED, USD, EUR (updates all prices across the site)
      */}
        <header className="relative z-30 w-full px-4 sm:px-8 lg:px-12 py-4 sm:py-5 flex items-center justify-between bg-transparent border-none shadow-none backdrop-blur-none">
          {/* Brand Logo: Clean white logo without extra text */}
          <a
            href="#home"
            className={`flex items-center cursor-pointer group shrink-0 transition-opacity duration-300 ${
              introPhase === "loading" ? "opacity-0" : "opacity-100"
            }`}
            aria-label="Luxora Drive Home"
          >
            <img
              src={luxoraLogoWhite}
              alt="Luxora Drive"
              className="h-8 sm:h-10 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </a>

          {/* Full Desktop Navigation: ALL CAPITAL, NOT BOLD, NO ICONS */}
          <nav className="hidden xl:flex items-center gap-6 lg:gap-7 text-xs font-normal tracking-wider text-neutral-300">
            <a href="#home" className="uppercase font-normal hover:text-white transition-colors cursor-pointer">
              HOME
            </a>

            {/* All Brands Dropdown in Mega Grid */}
            <div
              className="relative"
              onMouseEnter={() => setIsBrandsDropdownOpen(true)}
              onMouseLeave={() => setIsBrandsDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsBrandsDropdownOpen((prev) => !prev)}
                className="uppercase font-normal hover:text-white transition-colors cursor-pointer flex items-center gap-1 py-1"
              >
                <span>ALL BRANDS</span>
                <ChevronDown
                  className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${isBrandsDropdownOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              {isBrandsDropdownOpen && (
                <div
                  className="absolute left-0 top-full mt-0 w-[760px] xl:w-[880px] 2xl:w-[960px] max-w-[calc(100vw-3rem)] bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-5 px-5 z-50 animate-in fade-in duration-100 max-h-[80vh] overflow-y-auto"
                  onMouseEnter={() => setIsBrandsDropdownOpen(true)}
                  onMouseLeave={() => setIsBrandsDropdownOpen(false)}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {dynamicBrands.map((brand) => (
                      <Link
                        key={brand.id}
                        to="/brands/$brandSlug"
                        params={{ brandSlug: brand.id }}
                        onClick={() => setIsBrandsDropdownOpen(false)}
                        className="group flex flex-col items-center justify-center text-center gap-2 py-3 px-2 hover:bg-neutral-800/70 transition-colors border border-neutral-800/50 hover:border-neutral-700 cursor-pointer"
                      >
                        {brand.logo ? (
                          <img
                            src={brand.logo}
                            alt={brand.name}
                            className="w-9 h-9 object-contain shrink-0 transition-transform duration-200 group-hover:scale-110"
                            loading="lazy"
                          />
                        ) : (
                          <span className="h-9 flex items-center justify-center text-sm font-black text-[#FFE600] shrink-0">
                            {brand.name[0]}
                          </span>
                        )}
                        <div className="flex flex-col items-center min-w-0 w-full">
                          <span className="font-semibold text-xs text-neutral-100 group-hover:text-[#FFE600] transition-colors tracking-tight leading-tight text-center break-words w-full">
                            {brand.name}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-normal mt-0.5">
                            {brand.count}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/flash-deals"
              className="uppercase font-normal text-[#FFE600] hover:text-amber-400 transition-colors cursor-pointer"
            >
              FLASH DEALS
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
                className="uppercase font-normal hover:text-white transition-colors cursor-pointer flex items-center gap-1 py-1"
              >
                <span>CATEGORIES</span>
                <ChevronDown
                  className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${isCategoriesDropdownOpen ? "rotate-180" : ""
                    }`}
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
                className="uppercase font-normal hover:text-white transition-colors cursor-pointer flex items-center gap-1 py-1"
              >
                <span>LOCATIONS</span>
                <ChevronDown
                  className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${
                    isLocationsDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isLocationsDropdownOpen && (
                <div
                  className="absolute left-0 top-full mt-0 w-[440px] sm:w-[480px] bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-4 px-6 z-50 animate-in fade-in duration-100"
                  onMouseEnter={() => setIsLocationsDropdownOpen(true)}
                  onMouseLeave={() => setIsLocationsDropdownOpen(false)}
                >
                  <div className="grid grid-cols-2 gap-x-8">
                    {/* Column 1 */}
                    <div className="flex flex-col">
                      {dubaiLocations.slice(0, 6).map((loc, idx) => (
                        <a
                          key={loc.id}
                          href="#locations"
                          onClick={() => {
                            setActiveLocationId(loc.id);
                            setIsLocationsDropdownOpen(false);
                          }}
                          className={`group flex items-center gap-2 py-2 text-neutral-300 hover:text-[#FFE600] transition-colors cursor-pointer ${
                            idx < 5 ? "border-b border-neutral-800" : ""
                          }`}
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

                    {/* Column 2 */}
                    <div className="flex flex-col">
                      {dubaiLocations.slice(6, 12).map((loc, idx) => (
                        <a
                          key={loc.id}
                          href="#locations"
                          onClick={() => {
                            setActiveLocationId(loc.id);
                            setIsLocationsDropdownOpen(false);
                          }}
                          className={`group flex items-center gap-2 py-2 text-neutral-300 hover:text-[#FFE600] transition-colors cursor-pointer ${
                            idx < 5 ? "border-b border-neutral-800" : ""
                          }`}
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
                </div>
              )}
            </div>
            <Link to="/services" className="uppercase font-normal hover:text-white transition-colors cursor-pointer">
              SERVICES
            </Link>
            <Link
              to="/contact"
              className="uppercase font-normal text-[#FFE600] hover:text-white transition-colors cursor-pointer"
            >
              CONTACT US
            </Link>
          </nav>

          {/* Right Action: Filter + Currency Dropdown + Contact Button + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Price Range & Currency Filter Button (Left of Currency) */}
            <PriceFilterControl
              activeCurrency={selectedCurrency}
              onCurrencyChange={setSelectedCurrency}
            />

            {/* Currency Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsCurrencyDropdownOpen((prev) => !prev)}
                className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 text-xs font-normal uppercase px-3 py-1.5 rounded-none border border-neutral-700 shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95"
              >
                <span>{currentCurrencyConfig.flag}</span>
                <span>{currentCurrencyConfig.code}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${isCurrencyDropdownOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              {isCurrencyDropdownOpen && (
                <div
                  className="absolute right-0 top-full mt-0 w-44 bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-1.5 z-50 animate-in fade-in duration-100"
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

            {/* Phone Number CTA (Desktop) */}
            <a
              href="tel:9953255154"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-normal tracking-wider text-white bg-neutral-900/90 hover:bg-neutral-800 px-3.5 py-1.5 rounded-none border border-neutral-700 shadow-xs transition-colors cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 text-[#FFE600]" />
              <span>9953255154</span>
            </a>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Navigation Menu"
              className="xl:hidden w-9 h-9 rounded-xl bg-neutral-900/90 hover:bg-neutral-800 text-white border border-neutral-700 shadow-xs flex items-center justify-center cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
            </button>
          </div>
        </header>

        {/* 
          Hero Center Stage:
          - LUXORA DRIVE in large font
          - Tagline below
          - Little description below tagline
          - Two action buttons below description
        */}
        <div className="relative z-20 flex-1 flex flex-col justify-center items-center text-center w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-28 my-auto">
          {/* Main Title: LUXORA DRIVE in Medium Bold Font */}
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-semibold font-cinzel tracking-tight uppercase text-white drop-shadow-[0_12px_35px_rgba(0,0,0,0.85)] leading-[1.05] animate-in fade-in duration-500">
            LUXORA <span className="text-[#FFE600]">DRIVE</span>
          </h1>

          {/* Tagline Below Title */}
          <div className="mt-4 sm:mt-6 inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-1.5 sm:py-2 bg-black/60 border border-[#FFE600]/40 backdrop-blur-md rounded-none shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#FFE600] animate-pulse" />
            <span className="text-xs sm:text-sm md:text-base font-bold tracking-[0.2em] sm:tracking-[0.25em] text-[#FFE600] uppercase font-poppins">
              DUBAI'S PREMIER LUXURY & SUPERCARS FLEET
            </span>
          </div>

          {/* Little Description Below Tagline */}
          <p className="mt-5 sm:mt-7 text-xs sm:text-sm md:text-base lg:text-lg text-neutral-300 font-normal leading-relaxed max-w-2xl sm:max-w-3xl drop-shadow-md">
            Experience ultimate prestige with Dubai's most exclusive supercar, sports, and luxury SUV collection. Instant 30-minute doorstep delivery to your hotel, villa, or DXB VIP terminal with zero hassle and 24/7 dedicated concierge service.
          </p>

          {/* Two Buttons Below Description: Single Row on All Screen Sizes */}
          <div className="mt-8 sm:mt-10 flex flex-row items-center justify-center gap-2.5 sm:gap-5 w-full max-w-lg sm:max-w-none px-2 sm:px-0">
            {/* Button 1: Explore Fleet */}
            <a
              href="#categories"
              className="flex-1 sm:flex-initial min-w-0 sm:min-w-[200px] px-3 sm:px-8 py-3 sm:py-3.5 bg-[#FFE600] hover:bg-[#ffd900] text-black font-bold uppercase tracking-wider text-[11px] sm:text-sm transition-all duration-300 shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5 sm:gap-2.5 cursor-pointer rounded-none whitespace-nowrap"
            >
              <Key className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black stroke-[2.5] shrink-0" />
              <span>EXPLORE FLEET</span>
            </a>

            {/* Button 2: Flash Deals (Replacing WhatsApp) */}
            <Link
              to="/flash-deals"
              className="flex-1 sm:flex-initial min-w-0 sm:min-w-[200px] px-3 sm:px-8 py-3 sm:py-3.5 bg-[#131b2e] hover:bg-[#1a2540] text-white border-2 border-[#22396F] hover:border-[#FFE600] font-bold uppercase tracking-wider text-[11px] sm:text-sm transition-all duration-300 shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5 sm:gap-2.5 cursor-pointer rounded-none whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-[#FFE600] text-[#FFE600] shrink-0 animate-bounce" />
              <span>FLASH DEALS</span>
            </Link>
          </div>
        </div>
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
                        loading="lazy"
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:-translate-x-2 select-none pointer-events-none"
                      />
                    </div>

                    {/* Category Typography: Rent Title & Number of cars */}
                    <div className="relative z-10 w-full mt-1 sm:mt-2 text-center">
                      <h3 className="text-[10px] sm:text-[13px] font-black uppercase text-white tracking-tight leading-tight group-hover:text-[#FFE600] transition-colors truncate">
                        {cat.title}
                      </h3>
                      <p className="text-[9px] sm:text-[11px] text-neutral-400 font-semibold mt-0.5">{cat.count}</p>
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
                      loading="lazy"
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:-translate-x-2 select-none pointer-events-none"
                    />
                  </div>

                  {/* Category Typography: Rent Title & Number of cars */}
                  <div className="relative z-10 w-full mt-1 sm:mt-2 text-center">
                    <h3 className="text-[10px] sm:text-[13px] font-black uppercase text-white tracking-tight leading-tight group-hover:text-[#FFE600] transition-colors truncate">
                      {cat.title}
                    </h3>
                    <p className="text-[9px] sm:text-[11px] text-neutral-400 font-semibold mt-0.5">{cat.count}</p>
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
                LIMITED TIME SUPERCAR SPECIALS • UP TO 56% OFF
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight uppercase">
                SUPERCAR FLASH SALE
              </h2>
            </div>

            {/* Flash Sale Cards from Database - Sleek Dark Titanium Aesthetics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {homeFlashCars.map((item) => {
                const flashImgs = item.images && item.images.length > 0 ? item.images : [luxoraLogoWhite];
                const flashImgIdx = (cardImageIndices[item.id] || 0) % flashImgs.length;
                return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (suppressCardClickRef.current) {
                      suppressCardClickRef.current = false;
                      return;
                    }
                    navigate({ to: "/cars/$carId", params: { carId: item.id } });
                  }}
                  className="bg-[#141620] rounded-none border border-neutral-800 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col justify-between group relative cursor-pointer"
                >
                  {/* Full-card light shine sweeping from left to right */}
                  <div className="flash-card-full-shine" aria-hidden="true" />

                  {/* Countdown Timer Bar with Real-Time Live Clock */}
                  <div className="w-full bg-[#0e1015] px-3.5 py-1.5 flex items-center justify-between text-[#FFE600] text-xs font-bold uppercase tracking-wider rounded-none border-b border-neutral-800 relative z-10">
                    <span>FLASH SALE</span>
                    <span className="font-mono tracking-widest text-[11px] font-bold text-white">
                      {formatFlashTimer(flashSaleSeconds[item.id] ?? 7200)}
                    </span>
                  </div>

                  {/* Car Preview Container */}
                  <div
                    style={{ touchAction: "pan-y" }}
                    onTouchStart={(e) => handleCardTouchStart(item.id, e.touches[0].clientX, e.target)}
                    onTouchEnd={(e) => handleCardTouchEnd(item.id, e.changedTouches[0].clientX)}
                    onMouseDown={(e) => handleCardTouchStart(item.id, e.clientX, e.target)}
                    onMouseUp={(e) => handleCardTouchEnd(item.id, e.clientX)}
                    onDragStart={(e) => e.preventDefault()}
                    className="relative w-full aspect-[16/10] sm:aspect-auto sm:h-52 shrink-0 bg-[#0b0c10] overflow-hidden cursor-grab active:cursor-grabbing select-none rounded-none border-0 border-none"
                  >
                    {/* Discount Badge */}
                    <div className="absolute top-2.5 left-2.5 bg-[#D1121E] text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-none border-0 border-none shadow-md z-20">
                      {item.flashSaleBadge || item.dailyDiscount || "SPECIAL DEAL"}
                    </div>

                    {/* Left & Right Chevrons when multiple images exist */}
                    {flashImgs.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => handleCardPrevImage(item.id, flashImgs.length, e)}
                          aria-label="Previous view"
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-black text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                        >
                          &lt;
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleCardNextImage(item.id, flashImgs.length, e)}
                          aria-label="Next view"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-black text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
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
                      href="tel:9953255154"
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#D32F2F] hover:bg-[#B71C1C] text-white flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-110 active:scale-95 z-20 animate-pulse"
                      title="Call Now"
                    >
                      <Phone className="w-3.5 h-3.5 fill-white" />
                    </a>

                    {/* Car Image covering full height & width */}
                    <img
                      src={flashImgs[flashImgIdx] || flashImgs[0]}
                      alt={`${item.name} - View ${flashImgIdx + 1}`}
                      loading="lazy"
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover object-center block transition-transform duration-300 group-hover:scale-105 select-none pointer-events-none z-10"
                    />
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between text-white rounded-none border-0 border-none">
                    <div>
                      <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block">
                        {item.category}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-white leading-snug mt-0.5 line-clamp-1">
                        {item.name}
                      </h3>
                    </div>

                    {/* Price Row (Adjusted Font Sizes) */}
                    <div className="space-y-1 pt-0.5">
                      {/* Daily Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm sm:text-base font-black text-white leading-none">
                            {formatPrice(item.dailyRate)}
                          </span>
                          <span className="text-[10px] sm:text-xs font-semibold text-neutral-400">/ Day</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                          <span className="text-neutral-500 line-through">
                            {formatPrice(item.originalDailyRate)}
                          </span>
                          <span className="font-bold text-red-500">{item.flashSaleBadge || item.dailyDiscount}</span>
                        </div>
                      </div>

                      {/* Monthly Rate */}
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-xs sm:text-sm font-black text-white leading-none">
                            {formatPrice(item.monthlyRate)}
                          </span>
                          <span className="text-[10px] sm:text-xs font-semibold text-neutral-400">/ Monthly</span>
                        </div>
                      </div>
                    </div>

                    {/* Free Delivery & Insurance Included */}
                    <div className="flex items-center gap-3 text-[11px] font-bold text-neutral-300 pt-0.5 border-0 border-none">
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
                        href={`https://wa.me/?text=Hi%2C%20I%20am%20interested%20in%20the%20Flash%20Sale%20deal%20for%20${encodeURIComponent(item.name)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1.5 bg-[#128C7E] hover:bg-[#075E54] text-white py-2 px-2 rounded-none border-0 border-none text-xs font-bold transition-colors cursor-pointer text-center"
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className="w-3.5 h-3.5 fill-white shrink-0"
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
                        className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-[#FACC15] text-neutral-950 py-2 px-2 rounded-none border-0 border-none text-xs font-black transition-colors cursor-pointer text-center"
                      >
                      Claim Deal
                      </button>
                    </div>
                  </div>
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
                    <div className="relative w-full aspect-[16/10] sm:aspect-auto sm:h-52 shrink-0 bg-neutral-800/70 animate-pulse">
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
                const isFlash = Boolean(card.isFlashSale || card.hasFlashTimer);
                const cardImgs = card.images && card.images.length > 0 ? card.images : [luxoraLogoWhite];
                const currentCardImgIdx = (cardImageIndices[card.id] || 0) % cardImgs.length;

                return (
                  <div
                    key={card.id}
                    onClick={() => {
                      if (suppressCardClickRef.current) {
                        suppressCardClickRef.current = false;
                        return;
                      }
                      navigate({ to: "/cars/$carId", params: { carId: card.id } });
                    }}
                    className={`rounded-none transition-all duration-300 overflow-hidden flex flex-col justify-between group relative cursor-pointer ${
                      isFlash
                        ? "bg-gradient-to-b from-[#2a0c16] via-[#16101c] to-[#0c0d12] border-2 border-red-500/70 shadow-[0_0_30px_rgba(239,68,68,0.25)] hover:border-red-400 hover:shadow-[0_0_40px_rgba(239,68,68,0.4)]"
                        : "bg-[#12141c] border border-neutral-800 shadow-md hover:shadow-2xl"
                    }`}
                  >
                    {/* Full-card light shine sweeping from left to right on Flash Deals */}
                    {isFlash && <div className="flash-card-full-shine" aria-hidden="true" />}

                    {/* Distinctive Flash Sale Top Ribbon Badge */}
                    {isFlash && (
                      <div className="absolute top-0 left-0 z-30 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white font-black text-[10px] tracking-widest uppercase px-3 py-1 flex items-center gap-1.5 shadow-md shadow-red-950/60">
                        <Zap className="w-3.5 h-3.5 fill-white text-white animate-bounce" />
                        <span>{card.flashSaleBadge || "FLASH SALE SPECIAL OFFER"}</span>
                      </div>
                    )}

                    {/* Car Preview Box with multi-image slider (Full Cover Image) */}
                    <div
                      style={{ touchAction: "pan-y" }}
                      className={`relative w-full aspect-[16/10] sm:aspect-auto sm:h-52 shrink-0 overflow-hidden cursor-grab active:cursor-grabbing select-none rounded-none ${
                        isFlash ? "bg-gradient-to-b from-[#3a101d] to-[#180f1a]" : "bg-[#181a24]"
                      }`}
                      onTouchStart={(e) => handleCardTouchStart(card.id, e.touches[0].clientX, e.target)}
                      onTouchEnd={(e) => handleCardTouchEnd(card.id, e.changedTouches[0].clientX)}
                      onMouseDown={(e) => handleCardTouchStart(card.id, e.clientX, e.target)}
                      onMouseUp={(e) => handleCardTouchEnd(card.id, e.clientX)}
                      onDragStart={(e) => e.preventDefault()}
                    >
                      {/* Left & Right Chevrons */}
                  <button
                    type="button"
                    onClick={(e) => handleCardPrevImage(card.id, cardImgs.length, e)}
                    aria-label="Previous view"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-black text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                  >
                    &lt;
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleCardNextImage(card.id, cardImgs.length, e)}
                    aria-label="Next view"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white hover:text-[#FFE600] font-black text-2xl leading-none transition-transform hover:scale-125 active:scale-95 cursor-pointer z-30 select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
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

                  {/* Call Now Button with only Phone Icon at top-right corner (with gentle blink) */}
                  <a
                    href="tel:9953255154"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-3 top-3 w-8 h-8 rounded-full bg-[#B30006] hover:bg-[#8f0005] text-white flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-110 active:scale-95 z-20 animate-pulse"
                    title="Call Now"
                  >
                    <Phone className="w-4 h-4 fill-white" />
                  </a>

                  {/* Car Image covering full height & width */}
                  <img
                    src={cardImgs[currentCardImgIdx] || cardImgs[0]}
                    alt={`${card.name} - View ${currentCardImgIdx + 1}`}
                    loading="lazy"
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover object-center block transition-transform duration-300 group-hover:scale-105 select-none pointer-events-none z-10"
                    key={`${card.id}-${currentCardImgIdx}`}
                  />
                </div>
                {/* Card Body */}
                <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between rounded-none text-white">
                  <div>
                    <span className="text-[11px] text-neutral-400 font-medium block uppercase">
                      {card.category}
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-white leading-tight mt-0.5 line-clamp-1">
                      {card.name}
                    </h3>
                  </div>

                  {/* Price Rows (Adjusted Font Sizes) */}
                  <div className="space-y-1 pt-0.5">
                    {/* Daily Rate */}
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm sm:text-base font-black text-white leading-none">
                          {formatPrice(card.dailyRate)}
                        </span>
                        <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Day</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                        <span className="text-neutral-500 line-through">
                          {formatPrice(card.originalDailyRate)}
                        </span>
                        <span className="font-bold text-emerald-400">{card.dailyDiscount}</span>
                      </div>
                    </div>
                    {/* Monthly Rate */}
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs sm:text-sm font-black text-white leading-none">
                          {formatPrice(card.monthlyRate)}
                        </span>
                        <span className="text-[10px] sm:text-xs text-neutral-400 font-normal">/ Monthly</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
                        <span className="text-neutral-500 line-through">
                          {formatPrice(card.originalMonthlyRate)}
                        </span>
                        <span className="font-bold text-emerald-400">{card.monthlyDiscount}</span>
                      </div>
                    </div>
                  </div>

                  {/* Free Delivery & Insurance Included */}
                  <div className="flex items-center gap-3 text-[11px] font-bold text-neutral-300 pt-0.5">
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
                      href={`https://wa.me/?text=Hi%2C%20I%20am%20interested%20in%20renting%20the%20${encodeURIComponent(card.name)}`}
                      target="_blank"
                      rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                      className="flex items-center justify-center gap-1.5 bg-[#1E7E34] hover:bg-[#186429] text-white py-2 px-2.5 rounded-none text-xs font-bold transition-colors cursor-pointer"
                    >
                      <svg
                        viewBox="0 0 32 32"
                        className="w-3.5 h-3.5 fill-white shrink-0"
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
                            navigate({ to: "/cars/$carId", params: { carId: card.id } });
                          }}
                          className="flex items-center justify-center gap-1.5 bg-[#FFE600] hover:bg-yellow-400 text-black py-2 px-2.5 rounded-none text-xs font-black transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Inquire Now
                    </button>
                  </div>
                </div>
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
            <div className="relative w-full rounded-none overflow-hidden shadow-xl border-none min-h-[220px] sm:min-h-[240px] flex items-center bg-[#D1121E]">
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
                {/* Top Brand Logo with high-contrast white font on pencil color */}
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#D1121E] text-white font-black grid place-items-center text-[10px] shadow-xs">
                    L
                  </span>
                  <div>
                    <span className="text-xs sm:text-sm font-black tracking-wider text-white leading-none block">
                      LUXORA <span className="text-[#FF5A5F]">DRIVE</span>
                    </span>
                    <span className="text-[8px] font-bold text-neutral-300 tracking-widest uppercase">
                      PREMIER FLEET
                    </span>
                  </div>
                </div>

                {/* Center Content Row: Left Car + Right Typography */}
                <div className="grid grid-cols-12 items-center gap-2 my-auto pt-1 pb-2">
                  {/* Car Image overlapping the curve */}
                  <div className="col-span-6 sm:col-span-5 flex items-center justify-center">
                    <img
                      src={porscheRed}
                      alt="Porsche 911 GT3 RS"
                      loading="lazy"
                      className="max-h-28 sm:max-h-36 w-auto object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.25)] select-none pointer-events-none hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Right Typography on Red Background with White Font */}
                  <div className="col-span-6 sm:col-span-7 pl-2 sm:pl-4 text-white">
                    <h3 className="text-2xl sm:text-4xl lg:text-[42px] font-black uppercase tracking-tighter leading-[0.9] text-white">
                      NEED A CAR ??
                    </h3>
                    <p className="text-[10px] sm:text-xs text-red-100 font-medium mt-1.5 hidden sm:block">
                      Instant 24/7 delivery • 0% security deposit options • Comprehensive VIP
                      insurance.
                    </p>

                    {/* Contact & Phone */}
                    <div className="mt-2 sm:mt-3 pt-2 border-t border-red-300/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-red-200 block leading-tight">
                          Contact
                        </span>
                        <a
                          href="tel:9953255154"
                          className="text-sm sm:text-lg font-black text-white hover:underline leading-tight block"
                        >
                          9953255154
                        </a>
                        <span className="text-[9px] text-red-200 block">www.luxoradrive.com</span>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => setBookingCar(fleet[3])}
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
            <div className="relative w-full rounded-none overflow-hidden shadow-xl border-none min-h-[220px] sm:min-h-[240px] flex items-center bg-[#FF5900]">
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
                {/* Top Brand Logo with high-contrast white font on pencil color */}
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#FF5900] text-white font-black grid place-items-center text-[10px] shadow-xs">
                    L
                  </span>
                  <div>
                    <span className="text-xs sm:text-sm font-black tracking-wider text-white leading-none block">
                      LUXORA <span className="text-[#FF8A00]">DRIVE</span>
                    </span>
                    <span className="text-[8px] font-bold text-neutral-300 tracking-widest uppercase">
                      WEEKEND SPECIAL
                    </span>
                  </div>
                </div>

                {/* Center Content Row: Left Car + Right Typography */}
                <div className="grid grid-cols-12 items-center gap-2 my-auto pt-1 pb-2">
                  {/* Car Image overlapping the curve */}
                  <div className="col-span-6 sm:col-span-5 flex items-center justify-center">
                    <img
                      src={mclaren765lt}
                      alt="McLaren 765LT"
                      loading="lazy"
                      className="max-h-28 sm:max-h-36 w-auto object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.25)] select-none pointer-events-none hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Right Typography on Orange Background with White Font */}
                  <div className="col-span-6 sm:col-span-7 pl-2 sm:pl-4 text-white">
                    <h3 className="text-2xl sm:text-4xl lg:text-[42px] font-black uppercase tracking-tighter leading-[0.9] text-white">
                      WEEKEND ESCAPE ??
                    </h3>
                    <p className="text-[10px] sm:text-xs text-orange-100 font-medium mt-1.5 hidden sm:block">
                      Rent 4 days and get 1 day completely free • Free hotel / private villa
                      handover.
                    </p>

                    {/* Contact & Phone */}
                    <div className="mt-2 sm:mt-3 pt-2 border-t border-orange-300/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                      <div>
                        <span className="text-[9px] uppercase font-bold text-orange-200 block leading-tight">
                          Hotline
                        </span>
                        <a
                          href="tel:9953255154"
                          className="text-sm sm:text-lg font-black text-white hover:underline leading-tight block"
                        >
                          9953255154
                        </a>
                        <span className="text-[9px] text-orange-200 block">
                          www.luxoradrive.com
                        </span>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => setBookingCar(fleet[0])}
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
            <div className="pt-2">
              <Button
                onClick={() => setBookingCar(fleet[2])}
                className="bg-[#FFE600] hover:bg-[#FACC15] text-neutral-950 font-black text-xs sm:text-sm px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl shadow-lg cursor-pointer transition-transform hover:scale-105 active:scale-95">
                <Key className="w-4 h-4 mr-1.5" /> CUSTOMIZE MY RENTAL PLAN
              </Button>
            </div>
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

          {/* 3-Car Showcase Lineup with LuxoraCar Rental Dubai Badge */}
          <div className="relative w-full max-w-4xl flex flex-col items-center mb-12 sm:mb-16">
            <div className="flex items-end justify-center -space-x-6 sm:-space-x-12 w-full px-2">
              <div className="w-1/3 max-w-[280px] transition-transform duration-500 hover:scale-105 z-10">
                <img
                  src={porscheRed}
                  alt="Private Rental Sports Car"
                  className="w-full h-auto object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.5)]"
                  loading="lazy"
                />
              </div>
              <div className="w-2/5 max-w-[380px] transition-transform duration-500 hover:scale-110 z-20 -mb-2">
                <img
                  src={mercedesG63Maybach}
                  alt="Mercedes-AMG G63 Maybach Luxury SUV"
                  className="w-full h-auto object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.6)]"
                  loading="lazy"
                />
              </div>
              <div className="w-1/3 max-w-[280px] transition-transform duration-500 hover:scale-105 z-10">
                <img
                  src={lamboHuracanSto}
                  alt="Yellow Exotic Supercar"
                  className="w-full h-auto object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.5)]"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          {/* 3 Premium Service Cards */}
          <div className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {/* Service 1: Private & Chauffeur Driven Car Rental */}
              <div className="bg-[#13151d] text-white p-6 sm:p-8 rounded-none border border-neutral-800 shadow-[7px_7px_0px_#FFE600] flex flex-col items-center text-center transition-transform hover:-translate-y-1 duration-300">
                <h3 className="font-bold text-base sm:text-lg text-white mb-3 tracking-tight">
                  Private & Chauffeur Driven Rental
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  Experience ultimate privacy, luxury, and comfort with our bespoke{" "}
                  <strong className="text-white font-bold">private chauffeur hire in Dubai</strong>.
                  Whether arriving at Dubai International Airport or attending high-profile events, our certified
                  multilingual chauffeurs and prestige fleet guarantee punctual, first-class journeys 24/7.
                </p>
              </div>

              {/* Service 2: Corporate & Business Car Rental */}
              <div className="bg-[#13151d] text-white p-6 sm:p-8 rounded-none border border-neutral-800 shadow-[7px_7px_0px_#FFE600] flex flex-col items-center text-center transition-transform hover:-translate-y-1 duration-300">
                <h3 className="font-bold text-base sm:text-lg text-white mb-3 tracking-tight">
                  Corporate & Business Car Rental
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  Command respect at every meeting with our dedicated{" "}
                  <strong className="text-white font-bold">business car rental in Dubai</strong>.
                  Choose from prestigious Mercedes S-Class, BMW 7 Series, and Rolls-Royce models with flexible
                  corporate invoicing, long-term leasing advantages, and priority doorstep delivery to your office or hotel.
                </p>
              </div>

              {/* Service 3: Desert Safari & Luxury SUV Tours */}
              <div className="bg-[#13151d] text-white p-6 sm:p-8 rounded-none border border-neutral-800 shadow-[7px_7px_0px_#FFE600] flex flex-col items-center text-center transition-transform hover:-translate-y-1 duration-300">
                <h3 className="font-bold text-base sm:text-lg text-white mb-3 tracking-tight">
                  Desert Safari & Luxury SUV Tours
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-normal">
                  Embark on thrilling UAE desert adventures with our elite{" "}
                  <strong className="text-white font-bold">desert safari & SUV hire service</strong>.
                  Command high-performance Mercedes-AMG G63s, Range Rover Autobiographies, and custom Nissan Patrols
                  engineered for peerless desert dune exploration and luxurious cross-emirate road trips.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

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
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="w-full max-w-5xl mx-auto relative z-10">
          <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-center text-white mb-8 sm:mb-12 tracking-tight">
            Frequently Asked Questions
          </h2>

          <div className="flex flex-col space-y-2.5">
            {faqList.map((item, idx) => {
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
              className="w-full h-auto max-h-[580px] object-contain select-none rounded-none border-0 border-none bg-transparent"
            />
          </div>
        </div>
      </section>

      {/* 
        Footer matching uploaded reference image (media_1794988083086_85d99c5b.png):
        - Pure black background (bg-black)
        - Neon yellow headers and accent bullets (text-[#FFE600])
        - Left brand description + CONTINUE READING button with yellow bottom bar
        - 4 Columns of categorized links with yellow bullseye target icon (◎)
        - Right Support column with address, phone, whatsapp, email
        - Red vehicle image in bottom-right corner
        - Centered bottom copyright bar
        - Floating WhatsApp icon button in bottom left
      */}
      <footer className="w-full bg-black text-white pt-16 sm:pt-20 pb-12 px-4 sm:px-8 lg:px-12 border-t border-neutral-900 relative z-20 overflow-hidden">
        {/* Red Vehicle Accent in bottom-right corner matching screenshot */}
        <div className="hidden lg:block absolute -right-10 bottom-6 w-72 xl:w-80 pointer-events-none select-none opacity-90 z-0">
          <img
            src={porscheRed}
            alt="LuxoraLuxury Fleet"
            className="w-full h-auto object-contain drop-shadow-[0_20px_24px_rgba(0,0,0,0.8)]"
          />
        </div>

        <div className="w-full max-w-[1720px] mx-auto space-y-14 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-10 items-start">
            {/* Column 1: Brand & CONTINUE READING Button */}
            <div className="flex flex-col items-start space-y-5">
              {/* White Brand Logo without extra text */}
              <div className="flex items-center">
                <img
                  src={luxoraLogoWhite}
                  alt="Luxora Drive"
                  className="h-9 sm:h-11 w-auto object-contain"
                />
              </div>
              <p className="text-xs sm:text-[13px] text-neutral-300 leading-relaxed font-normal">
                LuxoraLuxury Car Rental Dubai professional Sports Car Rental Service. Customer well-being, satisfaction and choice are our extreme priority.
              </p>
              <a
                href="#tailor-dubai"
                className="inline-block bg-[#2A2B2D] hover:bg-[#383A3D] text-white font-black text-xs uppercase px-7 py-3 tracking-wider transition-all border-b-4 border-[#FFE600] shadow-[0_4px_0_#FFE600] cursor-pointer"
              >
                CONTINUE READING
              </a>
            </div>

            {/* Column 2: USEFUL LINKS */}
            <div className="space-y-4">
              <h4 className="text-sm sm:text-base font-black uppercase tracking-wider text-[#FFE600]">
                USEFUL LINKS
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-neutral-300">
                {[
                  { name: "About Us", to: "/#tailor-dubai" },
                  { name: "Special Offers", to: "/flash-deals" },
                  { name: "Our Services", to: "/services" },
                  { name: "Terms and Conditions", to: "/#faq" },
                  { name: "Privacy Policy", to: "/#faq" },
                  { name: "FAQ'S", to: "/#faq" },
                  { name: "Contact Us", to: "/contact" },
                  { name: "Sitemap", to: "/" },
                ].map((item) => (
                  <li key={item.name}>
                    {item.to.startsWith("/#") ? (
                      <a
                        href={item.to}
                        className="flex items-center gap-2 hover:text-[#FFE600] transition-colors"
                      >
                        <span className="text-[#FFE600] font-black text-xs">◎</span>
                        <span>{item.name}</span>
                      </a>
                    ) : (
                      <Link
                        to={item.to as any}
                        className="flex items-center gap-2 hover:text-[#FFE600] transition-colors"
                      >
                        <span className="text-[#FFE600] font-black text-xs">◎</span>
                        <span>{item.name}</span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: CATEGORIES */}
            <div className="space-y-4">
              <h4 className="text-sm sm:text-base font-black uppercase tracking-wider text-[#FFE600]">
                CATEGORIES
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-neutral-300">
                {[
                  "Rent Supercars",
                  "Rent Monthly",
                  "Rent Luxury",
                  "Rent Sports",
                  "Rent SUV",
                  "Rent Modified",
                  "Rent 7 Seater",
                ].map((item) => (
                  <li key={item}>
                    <a href="#categories" className="flex items-center gap-2 hover:text-[#FFE600] transition-colors">
                      <span className="text-[#FFE600] font-black text-xs">◎</span>
                      <span>{item}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: OUR SERVICES */}
            <div className="space-y-4">
              <h4 className="text-sm sm:text-base font-black uppercase tracking-wider text-[#FFE600]">
                OUR SERVICES
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-neutral-300">
                {[
                  "Yacht Charter Service",
                  "Limousine Service",
                  "Helicopter Tour Service",
                  "Desert Safari Service",
                ].map((item) => (
                  <li key={item}>
                    <Link to="/services" className="flex items-center gap-2 hover:text-[#FFE600] transition-colors">
                      <span className="text-[#FFE600] font-black text-xs">◎</span>
                      <span>{item}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 5: SUPPORT */}
            <div className="space-y-4">
              <h4 className="text-sm sm:text-base font-black uppercase tracking-wider text-[#FFE600]">
                SUPPORT
              </h4>
              <ul className="space-y-3 text-xs sm:text-[13px] text-neutral-300">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#FFE600] shrink-0 mt-0.5" />
                  <span>Rose 2 - 17a St - Dubai, Al Barsha, Sheikh Zayed Road, United Arab Emirates.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#FFE600] shrink-0" />
                  <a href="tel:9953255154" className="hover:text-[#FFE600] font-normal text-white">
                    9953255154
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-[#FFE600] shrink-0" />
                  <a href="https://wa.me/9953255154" className="hover:text-[#FFE600] font-normal text-white">
                    9953255154
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#FFE600] shrink-0" />
                  <a href="mailto:info@fastercars.ae" className="hover:text-[#FFE600]">
                    info@fastercars.ae
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar: Copyright */}
          <div className="pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-400 gap-4">
            <div>
              © 2026 LuxoraRent A Car LLC. All Rights Reserved.
            </div>
            <div className="text-neutral-500">
              Luxury Supercar &amp; SUV Rental Dubai
            </div>
          </div>
        </div>

        {/* Floating WhatsApp Action Button in Bottom-Right Corner (Actual WhatsApp icon + Blinking Pulse) */}
        <a
          href="https://wa.me/9953255154"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center transition-all cursor-pointer animate-whatsapp-pulse shadow-2xl group"
          title="Chat on WhatsApp"
        >
          {/* Blinking Ping Ripple */}
          <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-60 pointer-events-none" />

          {/* Real Official WhatsApp Vector Icon */}
          <svg
            viewBox="0 0 32 32"
            className="w-8 h-8 fill-white relative z-10 drop-shadow-sm"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
          </svg>
        </a>
      </footer>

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
                  onSubmit={(e) => {
                    e.preventDefault();
                    setBookingConfirmed(true);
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
                          defaultValue="2026-11-20"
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
                          defaultValue="2026-11-23"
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
                      <select className="w-full text-white outline-none bg-[#181a24] text-xs">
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

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full text-xs font-bold text-white py-2.5 rounded-lg shadow cursor-pointer"
                    style={{ backgroundColor: bookingCar.themeColor }}
                  >
                    CONFIRM RESERVATION REQUEST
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

              {/* Multi-Image Interactive Gallery */}
              <div className="space-y-2">
                <div className="relative w-full h-56 sm:h-64 bg-[#181a24] rounded-xl p-4 flex items-center justify-center overflow-hidden border border-neutral-800">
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
                    className="max-h-48 w-auto object-contain drop-shadow-[0_16px_20px_rgba(0,0,0,0.4)] select-none pointer-events-none transition-all duration-300"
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
                    </strong>{" "}
                    ({selectedCarDetails.monthlyDiscount} OFF)
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <a
                    href={`https://wa.me/?text=Hi%2C%20I%20am%20inquiring%20about%20the%20${encodeURIComponent(selectedCarDetails.name)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-[#128C7E] hover:bg-[#075E54] text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer"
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
    </main>
  );
}

export default CarShowcasePage;
