import { Link } from "@/lib/router";
import { useState, useEffect } from "react";
import { ChevronDown, Phone, Menu, X, Check } from "lucide-react";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";
import { allCarBrands as defaultBrands, carMatchesBrand } from "@/data/cars";
import { getCategoriesServerFn, getBrandsServerFn, getCarsServerFn, getCachedCarsSync, onCarsUpdated } from "@/lib/cars-api";
import {
  CURRENCIES,
  type CurrencyCode,
  type CurrencyConfig,
  useSyncedCurrency,
  clearSavedPriceFilter,
} from "@/lib/price-filter";
import { PriceFilterControl } from "@/components/layout/PriceFilterControl";
import { useNavbarScroll } from "@/lib/use-navbar-scroll";

export type { CurrencyCode, CurrencyConfig };
export const currencies: CurrencyConfig[] = CURRENCIES;

export const dubaiLocations = [
  { id: "al-barsha", name: "Al Barsha" },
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
  const [activeCurrencyCode, setSyncedCurrency] = useSyncedCurrency(propCurrency, onCurrencyChange);

  const handleSelectCurrency = (code: CurrencyCode) => {
    setSyncedCurrency(code);
    setIsCurrencyDropdownOpen(false);
  };

  const currentCurrencyConfig =
    currencies.find((c) => c.code === activeCurrencyCode) ?? currencies[0]!;

  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);
  const [isLocationsDropdownOpen, setIsLocationsDropdownOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [isBlogsHintOpen, setIsBlogsHintOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { isNavbarVisible, isScrolled } = useNavbarScroll(() => {
    setIsCurrencyDropdownOpen(false);
    setIsBrandsDropdownOpen(false);
    setIsCategoriesDropdownOpen(false);
    setIsLocationsDropdownOpen(false);
  });
  const [mobileOpenSection, setMobileOpenSection] = useState<
    "brands" | "categories" | "locations" | "currency" | null
  >(null);

  const [categoriesList, setCategoriesList] = useState<{ id: string; title: string }[]>(() => {
    if (typeof window !== "undefined") {
      try {
        if (localStorage.getItem("luxora_cache_version") === "4") {
          const savedCats = localStorage.getItem("luxora_admin_categories");
          if (savedCats) {
            const parsed = JSON.parse(savedCats);
            if (Array.isArray(parsed) && parsed.length > 0) {
              return parsed.map((c: any) => ({ id: c.slug, title: c.name }));
            }
          }
        }
      } catch {}
    }
    return [];
  });
  const [brandsList, setBrandsList] = useState<typeof defaultBrands>(() => {
    if (typeof window !== "undefined") {
      try {
        if (localStorage.getItem("luxora_cache_version") === "4") {
          const savedBrands = localStorage.getItem("luxora_admin_brands");
          if (savedBrands) {
            const parsed = JSON.parse(savedBrands);
            if (Array.isArray(parsed) && parsed.length > 0) {
              return parsed.map((b: any) => ({
                id: b.slug || b.id,
                name: (b.name || "").toUpperCase(),
                count: b.carsCount ? `${b.carsCount} CARS` : "AVAILABLE",
                logo: b.logo || b.image,
              }));
            }
          }
        }
      } catch {}
    }
    return [];
  });

  const [fleetCars, setFleetCars] = useState<{ brand?: string; name?: string }[]>(() => {
    const cached = getCachedCarsSync();
    return Array.isArray(cached) ? cached : [];
  });

  useEffect(() => {
    // Dynamic Categories from MongoDB Backend
    getCategoriesServerFn()
      .then((cats) => {
        if (cats && cats.length > 0) {
          try { localStorage.setItem("luxora_admin_categories", JSON.stringify(cats)); } catch {}
          setCategoriesList(cats.map((c) => ({ id: c.slug, title: c.name })));
        }
      })
      .catch(() => {});

    // Dynamic Brands with Logos & Live Counts from MongoDB Backend
    getBrandsServerFn()
      .then((serverBrands) => {
        if (serverBrands && serverBrands.length > 0) {
          try { localStorage.setItem("luxora_admin_brands", JSON.stringify(serverBrands)); } catch {}
          setBrandsList(
            serverBrands.map((b: any) => ({
              id: b.slug || b.id,
              name: (b.name || "").toUpperCase(),
              count:
                b.carsCount !== undefined && b.carsCount !== ""
                  ? `${b.carsCount} ${Number(b.carsCount) === 1 ? "CAR" : "CARS"}`
                  : "0 CARS",
              logo: b.logo || b.image,
            }))
          );
        }
      })
      .catch(() => {});

    // Sync live cars to keep Navbar Brand counts up to date dynamically
    getCarsServerFn({ data: { slim: true, noImages: true } })
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setFleetCars(list);
        }
      })
      .catch(() => {});

    const unsubCars = onCarsUpdated((updated) => {
      if (Array.isArray(updated) && updated.length > 0) {
        setFleetCars(updated);
      }
    });
    return () => unsubCars();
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
              onClick={() => {
                clearSavedPriceFilter();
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
                onClick={() => {
                  clearSavedPriceFilter();
                  setIsMobileMenuOpen(false);
                }}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                HOME
              </Link>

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
                    {brandsList.map((brand: any) => {
                      const liveBrandCount =
                        fleetCars.length > 0
                          ? fleetCars.filter((c) => carMatchesBrand(c, brand.id, brand.name)).length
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
                        {/* Brand Logo on the Left (dark navbar background, enlarged logo) */}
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
                  <div className="pb-3 pt-1 animate-in fade-in duration-150">
                    <div className="flex flex-col">
                      {dubaiLocations.map((loc) => (
                        <a
                          key={loc.id}
                          href="/#locations"
                          onClick={() => setIsMobileMenuOpen(false)}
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

              <Link
                to="/services"
                onClick={() => setIsMobileMenuOpen(false)}
                className="hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80"
              >
                OUR SERVICES
              </Link>

              <button
                type="button"
                onClick={() => setIsBlogsHintOpen((prev) => !prev)}
                className="w-full flex items-center justify-between text-left uppercase hover:text-[#FFE600] transition-colors py-2.5 border-b border-neutral-800/80 cursor-pointer"
              >
                <span>BLOGS</span>
                {isBlogsHintOpen && (
                  <span className="text-[10px] font-medium text-[#FFE600] bg-neutral-900 border border-neutral-700 px-2 py-0.5">
                    Coming Soon
                  </span>
                )}
              </button>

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

      {/* =========================================================================
          DESKTOP & MOBILE HEADER NAVBAR
          ========================================================================= */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 w-full px-4 sm:px-8 lg:px-12 py-3.5 sm:py-4 flex items-center justify-between text-white transition-all duration-300 ease-out select-none ${
          transparent
            ? isScrolled
              ? "bg-[#0a0c14]/95 backdrop-blur-md border-b border-neutral-800 shadow-xl"
              : "bg-transparent border-none shadow-none backdrop-blur-none"
            : "bg-[#0a0c14]/95 backdrop-blur-md border-b border-neutral-800 shadow-xl"
        } ${isNavbarVisible || isMobileMenuOpen ? "translate-y-0" : "-translate-y-full pointer-events-none"}`}
      >
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={() => clearSavedPriceFilter()}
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
          <Link
            to="/"
            onClick={() => clearSavedPriceFilter()}
            className="uppercase font-normal hover:text-white transition-colors cursor-pointer"
          >
            HOME
          </Link>
          <Link to="/about" className="uppercase font-normal hover:text-white transition-colors cursor-pointer">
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
              className="uppercase font-normal hover:text-white transition-colors cursor-pointer flex items-center gap-1 py-1"
            >
              <span>BRAND</span>
              <ChevronDown
                className={`w-3 h-3 text-neutral-400 transition-transform duration-200 ${
                  isBrandsDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isBrandsDropdownOpen && (
              <div
                className="absolute left-0 lg:-left-32 xl:-left-56 2xl:-left-64 top-full mt-0 w-[860px] xl:w-[1040px] 2xl:w-[1140px] max-w-[calc(100vw-2rem)] bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-4 px-4 z-50 animate-in fade-in duration-100 max-h-[80vh] overflow-y-auto"
                onMouseEnter={() => setIsBrandsDropdownOpen(true)}
                onMouseLeave={() => setIsBrandsDropdownOpen(false)}
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                  {brandsList.map((brand: any) => {
                    const liveBrandCount =
                      fleetCars.length > 0
                        ? fleetCars.filter((c) => carMatchesBrand(c, brand.id, brand.name)).length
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
                      {/* Brand Logo (dark background, larger logo, smaller name & car count) */}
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
            className="uppercase font-normal text-[#FFE600] hover:text-amber-400 transition-colors cursor-pointer"
          >
            DEALS
          </Link>

          <Link
            to="/lease-to-own"
            className="uppercase font-normal hover:text-white transition-colors cursor-pointer whitespace-nowrap"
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
                className="absolute left-0 top-full mt-0 w-56 bg-[#121319] rounded-none shadow-2xl border border-neutral-800 py-3 px-5 z-50 animate-in fade-in duration-100"
                onMouseEnter={() => setIsLocationsDropdownOpen(true)}
                onMouseLeave={() => setIsLocationsDropdownOpen(false)}
              >
                <div className="flex flex-col">
                  {dubaiLocations.map((loc) => (
                    <a
                      key={loc.id}
                      href="/#locations"
                      onClick={() => setIsLocationsDropdownOpen(false)}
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

          <Link to="/services" className="uppercase font-normal hover:text-white transition-colors cursor-pointer">
            SERVICES
          </Link>
          <div
            className="relative flex items-center"
            onMouseEnter={() => setIsBlogsHintOpen(true)}
            onMouseLeave={() => setIsBlogsHintOpen(false)}
          >
            <button
              type="button"
              onClick={() => setIsBlogsHintOpen((prev) => !prev)}
              className="uppercase font-normal hover:text-white transition-colors cursor-pointer py-1"
            >
              BLOGS
            </button>

            {isBlogsHintOpen && (
              <div
                className="absolute left-1/2 -translate-x-1/2 top-full mt-2 z-[70] pointer-events-none flex flex-col items-center animate-in fade-in duration-150"
                role="status"
              >
                <div className="-mb-0.5 text-[#FFE600]">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 16V2M8 2L2 8M8 2L14 8"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="bg-[#0d0f17]/95 backdrop-blur-md border border-neutral-700/80 px-3 py-1.5 shadow-2xl whitespace-nowrap">
                  <span className="text-[11px] font-medium text-white tracking-wide normal-case">
                    Coming Soon
                  </span>
                </div>
              </div>
            )}
          </div>
          <Link
            to="/contact"
            className="uppercase font-normal text-[#FFE600] hover:text-white transition-colors cursor-pointer"
          >
            CONTACT
          </Link>
        </nav>

        {/* Right Action: Filter + Currency Dropdown + Contact Button + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Price Range & Currency Filter Button (Left of Currency) */}
          <PriceFilterControl
            activeCurrency={activeCurrencyCode}
            onCurrencyChange={handleSelectCurrency}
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
              className="flex items-center gap-1.5 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 text-xs font-normal uppercase px-3 py-1.5 rounded-none border border-neutral-700 shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95"
            >
              <span className="xl:hidden">{currentCurrencyConfig.flag}</span>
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
      {!transparent && <div className="h-[61px] sm:h-[69px] w-full shrink-0" aria-hidden="true" />}
    </>
  );
}
