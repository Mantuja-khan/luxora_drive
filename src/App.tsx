import React, { useEffect, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, useLocation, Link } from "react-router-dom";
import { clearSavedPriceFilter } from "./lib/price-filter";

// Route Page Components
import CarShowcasePage from "./routes/index";
import CarDetailPage from "./routes/cars.$carId";
import BrandDetailPage from "./routes/brands.$brandSlug";
import CategoryDetailPage from "./routes/categories.$categorySlug";
import FlashDealsPage from "./routes/flash-deals";
import PriceFilterPage from "./routes/filter";
import AdminDashboardPage from "./routes/admin";
import ServicesPage from "./routes/services";
import ContactPage from "./routes/contact";
import AboutPage from "./routes/about";
import TermsAndConditionsPage from "./routes/terms-and-conditions";
import PrivacyPolicyPage from "./routes/privacy-policy";
import PriceDisclaimerPage from "./routes/price-disclaimer";
import LeaseToOwnPage from "./routes/lease-to-own";
import LeaseToOwnDetailPage from "./routes/lease-to-own.$carId";
import BlogsPage from "./routes/blogs";
import BlogDetailPage from "./routes/blogs.$blogSlug";
import FaqPage from "./routes/faq";

// Automatically scroll to top on every route transition (preserve hash scrolling when #anchor is provided)
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (pathname === "/") {
      clearSavedPriceFilter();
    }
    if (hash) {
      const targetId = hash.replace(/^#/, "");
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

// 404 Fallback Page
function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07080b] px-4 text-center select-none text-white">
      <div className="max-w-md space-y-4">
        <span className="text-[#FFE600] text-sm uppercase tracking-widest font-black">
          ERROR 404
        </span>
        <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight font-poster text-white">
          PAGE NOT FOUND
        </h1>
        <p className="text-sm text-neutral-400">
          The supercar or page you are looking for does not exist or has been relocated.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center bg-[#FFE600] hover:bg-yellow-400 text-black font-extrabold uppercase text-xs tracking-wider px-6 py-3 rounded-none transition-colors shadow-lg shadow-yellow-500/10 cursor-pointer"
          >
            Return to Fleet Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Main Storefront Home */}
        <Route path="/" element={<CarShowcasePage />} />

        {/* Dynamic Car Details */}
        <Route path="/cars/:carId" element={<CarDetailPage />} />

        {/* Dynamic Brand Details */}
        <Route path="/brands/:brandSlug" element={<BrandDetailPage />} />

        {/* Dynamic Category Details */}
        <Route path="/categories/:categorySlug" element={<CategoryDetailPage />} />

        {/* Flash Deals / Special Offers */}
        <Route path="/flash-deals" element={<FlashDealsPage />} />

        {/* Lease to Own */}
        <Route path="/lease-to-own" element={<LeaseToOwnPage />} />
        <Route path="/lease-to-own/:carId" element={<LeaseToOwnDetailPage />} />

        {/* Blogs */}
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/blogs/:blogSlug" element={<BlogDetailPage />} />

        {/* Daily Rate Price Filter Results */}
        <Route path="/filter" element={<PriceFilterPage />} />

        {/* Services, Contact & Legal Pages */}
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about-us" element={<AboutPage />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
        <Route path="/terms" element={<TermsAndConditionsPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/price-disclaimer" element={<PriceDisclaimerPage />} />
        <Route path="/price-policy" element={<PriceDisclaimerPage />} />
        <Route path="/pricing-policy" element={<PriceDisclaimerPage />} />
        <Route path="/faq" element={<FaqPage />} />

        {/* Admin Management Dashboard (Private Direct Access URL) */}
        <Route path="/luxora-control" element={<AdminDashboardPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />

        {/* Catch-all 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
