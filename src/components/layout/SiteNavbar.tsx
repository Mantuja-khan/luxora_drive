import { Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ChevronDown, Phone, Menu, X, Check } from "lucide-react";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";
import { allCarBrands as defaultBrands, categoryNameToSlug } from "@/data/cars";
import { getCategoriesServerFn, getBrandsServerFn } from "@/lib/cars-api";

export type CurrencyCode = "AED" | "USD" | "EUR" | "GBP";

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  rate: number;
  flag: string;
}

export const currencies: CurrencyConfig[] = [
  { code: "AED", label: "AED (UAE Dirham)", symbol: "AED ", rate: 1.0, flag: "🇦🇪" },
  { code: "USD", label: "USD (US Dollar)", symbol: "$", rate: 0.272, flag: "🇺🇸" },
  { code: "EUR", label: "EUR (Euro)", symbol: "€", rate: 0.252, flag: "🇪🇺" },
  { code: "GBP", label: "GBP (British Pound)", symbol: "£", rate: 0.218, flag: "🇬🇧" },
];

export const dubaiLocations = [
  { id: "al-barsha", name: "Al Barsha" },
  { id: "dubai-mall", name: "Dubai Mall" },
  { id: "mall-of-emirates", name: "Mall of Emirates" },
  { id: "business-bay", name: "Business Bay" },
  { id: "dubai-marina", name: "Dubai Marina" },
  { id: "palm-jumeirah", name: "Palm Jumeirah" },
  { id: "dubai-airport", name: "Dubai Airport" },
  { id: "sheikh-zayed-road", name: "Shaikh Zayed Road" },
  { id: "jumeirah-lake-towers", name: "Jumeirah Lake Towers" },
  { id: "al-quoz", name: "Al Quoz" },
  { id: "deira", name: "Deira Dubai" },
  { id: "international-city", name: "International City" },
];

const fallbackCategories = [
  { id: "rent-supercars", title: "Rent Supercars" },
  { id: "rent-monthly", title: "Rent Monthly" },
  { id: "rent-luxury", title: "Rent Luxury" },
  { id: "rent-sports", title: "Rent Sports" },
  { id: "rent-suv", title: "Rent SUV" },
  { id: "rent-modified", title: "Rent Modified" },
  { id: "rent-7-seater", title: "Rent 7 Seater" },
  { id: "rent-convertible", title: "Rent Convertible" },
  { id: "daily-car-rental", title: "Daily Car Rental" },
  { id: "weekly-car-rental", title: "Weekly Car Rental" },
];

interface SiteNavbarProps {
  transparent?: boolean;
  selectedCurrency?: CurrencyCode;
  onCurrencyChange?: (c: CurrencyCode) => void;
}

export function SiteNavbar({
  transparent = false,
  selectedCurrency: propCurrency,
  onCurrencyChange,
}: SiteNavbarProps) {
  const [internalCurrency, setInternalCurrency] = useState<CurrencyCode>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("luxora_selected_currency") as CurrencyCode;
      if (saved && ["AED", "USD", "EUR", "GBP"].includes(saved)) return saved;
    }
    return "AED";
  });

  const activeCurrencyCode = propCurrency || internalCurrency;

  const handleSelectCurrency = (code: CurrencyCode) => {
    setInternalCurrency(code);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("luxora_selected_currency", code);
        window.dispatchEvent(new CustomEvent("luxora_currency_change", { detail: code }));
      } catch {}
    }
    if (onCurrencyChange) {
      onCurrencyChange(code);
    }
    setIsCurrencyDropdownOpen(false);
  };

  const currentCurrencyConfig =
    currencies.find((c) => c.code === activeCurrencyCode) || currencies[0];

  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isLocationsDropdownOpen, setIsLocationsDropdownOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileOpenSection, setMobileOpenSection] = useState<
    "brands" | "categories" | "locations" | "currency" | null
  >(null);

  const [categoriesList, setCategoriesList] = useState<{ id: string; title: string }[]>(fallbackCategories);
  const [brandsList, setBrandsList] = useState(defaultBrands);

  useEffect(() => {
    // Dynamic Categories from Server
    getCategoriesServerFn()
      .then((cats) => {
        if (cats && cats.length > 0) {
          setCategoriesList(cats.map((c) => ({ id: c.slug, title: c.name })));
        }
      })
      .catch(() => {});

    // Dynamic Brands with Logos from Server
    getBrandsServerFn()
      .then((serverBrands) => {
        if (serverBrands && serverBrands.length > 0) {
          try { localStorage.setItem("luxora_admin_brands", JSON.stringify(serverBrands)); } catch {}
          setBrandsList(
            serverBrands.map((b: any) => ({
              id: b.slug || b.id,
              name: (b.name || "").toUpperCase(),
              count: b.carsCount ? `${b.carsCount} CARS` : "AVAILABLE",
              logo: b.logo || b.image,
            }))
          );
        }
      })
      .catch(() => {});

    // Sync localStorage brands if present
    if (typeof window !== "undefined") {
      try {
        const savedBrands = localStorage.getItem("luxora_admin_brands");
        if (savedBrands) {
          const parsed = JSON.parse(savedBrands);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setBrandsList(
              parsed.map((b: any) => ({
                id: b.slug || b.id,
                name: (b.name || "").toUpperCase(),
                count: b.carsCount ? `${b.carsCount} CARS` : "AVAILABLE",
                logo: b.logo || b.image,
              }))
            );
          }
        }
      } catch {}
    }
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (typeof document !== "undefined") {
      if (isMobileMenuOpen) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
    }
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = "";
      }
    };
  }, [isMobileMenuOpen]);

  const toggleMobileSection = (section: "brands" | "categories" | "locations" | "currency") => {
    setMobileOpenSection((prev) => (prev === section ? null : section));
  };

  return (
    <>
      {/* =========================================================================
          FULLSCREEN MOBILE NAVIGATION DRAWER
          ========================================================================= */}
      {isMobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 w-full h-full h-[100dvh] min-h-[100dvh] bg-[#0c0d12] text-white z-[99999] flex flex-col overflow-hidden select-auto animate-in fade-in duration-150">
          {/* Mobile Drawer Top Bar */}
          <div className="w-full px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between border-b border-neutral-800 bg-[#0c0d12] shrink-0">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center cursor-pointer"
              aria-label="Luxora Drive Home"
            >
              <img
                src={luxoraLogoWhite}
                alt="Luxora Drive"
                className="h-8 sm:h-10 w-auto object-contain"
              />
            </Link>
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
              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                HOME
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
                    {brandsList.map((brand: any) => (
                      <Link
                        key={brand.id}
                        to="/brands/$brandSlug"
                        params={{ brandSlug: brand.id }}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2 py-1.5 px-2 hover:bg-neutral-900 transition-colors border-b border-neutral-800/60 cursor-pointer"
                      >
                        {/* Brand Logo on the Left */}
                        {brand.logo ? (
                          <div className="w-5 h-5 p-0.5 bg-neutral-900 border border-neutral-800 rounded-sm flex items-center justify-center shrink-0">
                            <img
                              src={brand.logo}
                              alt={brand.name}
                              className="max-h-full max-w-full object-contain"
                              loading="lazy"
                            />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-sm bg-neutral-900 border border-neutral-800 flex items-center justify-center text-[9px] font-black text-[#FFE600] shrink-0">
                            {brand.name[0]}
                          </div>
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
                    {categoriesList.map((item) => (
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
                          href="/#locations"
                          onClick={() => setIsMobileMenuOpen(false)}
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
                          href="/#locations"
                          onClick={() => setIsMobileMenuOpen(false)}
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
                          handleSelectCurrency(curr.code);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-normal uppercase border transition-all ${
                          activeCurrencyCode === curr.code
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

              <a
                href="/#services"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                OUR SERVICES
              </a>

              <a
                href="/#blogs"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                BLOGS
              </a>

              <a
                href="tel:9953255154"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-white py-2.5 flex items-center gap-2 hover:text-[#FFE600] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#FFE600]" />
                <span>CONTACT US: 9953255154</span>
              </a>
            </nav>
          </div>
        </div>
      )}

      {/* =========================================================================
          DESKTOP & MOBILE HEADER NAVBAR
          ========================================================================= */}
      <header
        className={`w-full px-4 sm:px-8 lg:px-12 py-3.5 sm:py-4 flex items-center justify-between text-white transition-all select-none ${
          transparent
            ? "relative z-30 bg-transparent border-none shadow-none backdrop-blur-none"
            : "sticky top-0 z-50 bg-[#0a0c14] border-b border-neutral-800 shadow-xl"
        }`}
      >
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex items-center cursor-pointer group shrink-0 transition-opacity duration-300"
          aria-label="Luxora Drive Home"
        >
          <img
            src={luxoraLogoWhite}
            alt="Luxora Drive"
            className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        {/* Full Desktop Navigation: ALL CAPITAL, NOT BOLD, NO ICONS */}
        <nav className="hidden xl:flex items-center gap-6 lg:gap-7 text-xs font-normal tracking-wider text-neutral-300">
          <Link to="/" className="uppercase font-normal hover:text-white transition-colors cursor-pointer">
            HOME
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
              className="uppercase font-normal hover:text-white transition-colors cursor-pointer flex items-center gap-1 py-1"
            >
              <span>ALL BRANDS</span>
              <ChevronDown
                className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${
                  isBrandsDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isBrandsDropdownOpen && (
              <div
                className="absolute left-0 top-full mt-0 w-[640px] sm:w-[780px] bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-4 px-6 z-50 animate-in fade-in duration-100 max-h-[80vh] overflow-y-auto"
                onMouseEnter={() => setIsBrandsDropdownOpen(true)}
                onMouseLeave={() => setIsBrandsDropdownOpen(false)}
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2.5">
                  {brandsList.map((brand: any) => (
                    <Link
                      key={brand.id}
                      to="/brands/$brandSlug"
                      params={{ brandSlug: brand.id }}
                      onClick={() => setIsBrandsDropdownOpen(false)}
                      className="group flex items-center gap-2.5 py-1.5 px-2 hover:bg-neutral-800/70 transition-colors border-b border-neutral-800/60 cursor-pointer"
                    >
                      {/* Brand Logo on the Left */}
                      {brand.logo ? (
                        <div className="w-6 h-6 p-0.5 bg-neutral-900 border border-neutral-800/80 rounded-sm flex items-center justify-center shrink-0">
                          <img
                            src={brand.logo}
                            alt={brand.name}
                            className="max-h-full max-w-full object-contain"
                            loading="lazy"
                          />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-sm bg-neutral-900 border border-neutral-800 flex items-center justify-center text-[10px] font-black text-[#FFE600] shrink-0">
                          {brand.name[0]}
                        </div>
                      )}

                      <div className="flex flex-col min-w-0">
                        <span className="font-medium text-xs sm:text-[13px] text-neutral-200 group-hover:text-[#FFE600] transition-colors tracking-tight truncate">
                          {brand.name}
                        </span>
                        <span className="text-[10px] text-neutral-500 font-normal">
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
                className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${
                  isCategoriesDropdownOpen ? "rotate-180" : ""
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
                  {categoriesList.map((cat) => (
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
                        href="/#locations"
                        onClick={() => setIsLocationsDropdownOpen(false)}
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
                        href="/#locations"
                        onClick={() => setIsLocationsDropdownOpen(false)}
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

          <a href="/#services" className="uppercase font-normal hover:text-white transition-colors cursor-pointer">
            SERVICES
          </a>
          <a href="/#blogs" className="uppercase font-normal hover:text-white transition-colors cursor-pointer">
            BLOGS
          </a>
          <a
            href="tel:9953255154"
            className="uppercase font-normal text-[#FFE600] hover:text-white transition-colors cursor-pointer"
          >
            CONTACT US
          </a>
        </nav>

        {/* Right Action: Currency Dropdown + Contact Button + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3">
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
                className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${
                  isCurrencyDropdownOpen ? "rotate-180" : ""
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
                    onClick={() => handleSelectCurrency(curr.code)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs font-normal text-left hover:bg-neutral-800 cursor-pointer transition-colors uppercase rounded-none ${
                      activeCurrencyCode === curr.code
                        ? "text-[#FFE600] font-normal bg-neutral-800/70"
                        : "text-neutral-300"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{curr.flag}</span>
                      <span>{curr.label}</span>
                    </span>
                    {activeCurrencyCode === curr.code && (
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
    </>
  );
}
