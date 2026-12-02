import React, { useEffect, Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, useLocation, Link } from "react-router-dom";

// Route Page Components
import CarShowcasePage from "./routes/index";
import CarDetailPage from "./routes/cars.$carId";
import BrandDetailPage from "./routes/brands.$brandSlug";
import CategoryDetailPage from "./routes/categories.$categorySlug";
import FlashDealsPage from "./routes/flash-deals";
import AdminDashboardPage from "./routes/admin";
import ServicesPage from "./routes/services";
import ContactPage from "./routes/contact";

// Automatically scroll to top on every route transition
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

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

        {/* Services & Contact Pages */}
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Admin Management Dashboard (Private Direct Access URL) */}
        <Route path="/luxora-control" element={<AdminDashboardPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />

        {/* Catch-all 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
