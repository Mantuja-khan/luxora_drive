import { Link } from "@/lib/router";
import { MapPin, Phone, Mail, Key } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { clearSavedPriceFilter } from "@/lib/price-filter";
import luxoraLogoWhite from "@/assets/luxora-logo-white.png";
import { InstagramLogoIcon, INSTAGRAM_PROFILE_URL } from "@/components/InstagramReelsSection";

export function SiteFooter() {
  return (
    <>
      <footer className="w-full bg-black text-white pt-16 sm:pt-20 pb-14 sm:pb-12 px-4 sm:px-8 lg:px-12 border-t border-neutral-900 relative z-20 overflow-hidden">
        <div className="w-full max-w-[1720px] mx-auto space-y-14 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-10 items-start">
            {/* Column 1: Brand Description */}
            <div className="flex flex-col items-start space-y-5">
              {/* White Brand Logo without extra text */}
              <div className="flex items-center">
                <Link to="/" onClick={() => clearSavedPriceFilter()}>
                  <img
                    src={luxoraLogoWhite}
                    alt="Luxora Drive"
                    className="h-9 sm:h-11 w-auto object-contain"
                  />
                </Link>
              </div>
              <p className="text-xs sm:text-[13px] text-neutral-300 leading-relaxed font-normal">
                Luxora Drive Luxury Car Rental Dubai — Professional Supercar &amp; Sports Car Rental Service. Customer well-being, satisfaction and choice are our extreme priority.
              </p>
              <a
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Follow Luxora Drive on Instagram"
                className="inline-flex items-center gap-2.5 group pt-1"
              >
                <span className="w-9 h-9 bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                  <InstagramLogoIcon className="w-5 h-5" />
                </span>
                <span className="text-xs font-bold tracking-wide text-neutral-200 group-hover:text-[#FFE600] transition-colors">
                  @luxoradrive_uae
                </span>
              </a>
            </div>

            {/* Column 2: USEFUL LINKS */}
            <div className="space-y-4">
              <h4 className="text-sm sm:text-base font-black uppercase tracking-wider text-[#FFE600]">
                USEFUL LINKS
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-neutral-300">
                {[
                  { name: "About Us", href: "/about" },
                  { name: "Special Offers", href: "/flash-deals" },
                  { name: "Our Services", href: "/services" },
                  { name: "Terms and Conditions", href: "/terms-and-conditions" },
                  { name: "Privacy Policy", href: "/privacy-policy" },
                  { name: "Price Disclaimer & Price Policy", href: "/price-disclaimer" },
                  { name: "FAQ'S", href: "/faq" },
                  { name: "Contact Us", href: "/contact" },
                  { name: "Sitemap", href: "/" },
                ].map((item) => (
                  <li key={item.name}>
                    {item.href.startsWith("/#") ? (
                      <a
                        href={item.href}
                        className="flex items-center gap-2 hover:text-[#FFE600] transition-colors"
                      >
                        <span className="text-[#FFE600] font-black text-xs">◎</span>
                        <span>{item.name}</span>
                      </a>
                    ) : (
                      <Link
                        to={item.href as any}
                        onClick={() => {
                          if (item.href === "/") clearSavedPriceFilter();
                        }}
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
                  { name: "Rent Supercars", slug: "rent-supercars" },
                  { name: "Rent Monthly", slug: "rent-monthly" },
                  { name: "Rent Luxury", slug: "rent-luxury" },
                  { name: "Rent Sports", slug: "rent-sports" },
                  { name: "Rent SUV", slug: "rent-suv" },
                  { name: "Rent Modified", slug: "rent-modified" },
                  { name: "Rent 7 Seater", slug: "rent-7-seater" },
                ].map((cat) => (
                  <li key={cat.name}>
                    <Link
                      to="/categories/$categorySlug"
                      params={{ categorySlug: cat.slug }}
                      className="flex items-center gap-2 hover:text-[#FFE600] transition-colors"
                    >
                      <span className="text-[#FFE600] font-black text-xs">◎</span>
                      <span>{cat.name}</span>
                    </Link>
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
                  "Luxury Car Rentals",
                  "Supercar Rentals",
                  "Premium SUV Rentals",
                  "Daily, Weekly & Monthly Rentals",
                  "Airport & Hotel Vehicle Delivery",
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
                  <a href="tel:+919953255154" className="hover:text-[#FFE600] font-normal text-white">
                    +91 9953255154
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <svg
                    viewBox="0 0 32 32"
                    className="w-4 h-4 fill-[#FFE600] shrink-0"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
                  </svg>
                  <a
                    href={buildWhatsAppUrl("Hi Luxora Drive, I would like to enquire about renting a car in Dubai.")}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FFE600] font-normal text-white"
                  >
                    +91 9953255154
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#FFE600] shrink-0" />
                  <a href="mailto:luxoradriveuae@gmail.com" className="hover:text-[#FFE600]">
                    luxoradriveuae@gmail.com
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar: Copyright */}
          <div className="pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-neutral-400 gap-2 sm:gap-4">
            <div>
              © 2026 Luxora Drive LLC. All Rights Reserved.
            </div>
            <div className="text-neutral-500">
              Luxury Supercar &amp; SUV Rental Dubai
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Action Button in Bottom-Right Corner (Actual WhatsApp icon + Blinking Pulse) */}
      <a
        href={buildWhatsAppUrl("Hi Luxora Drive, I would like details about renting a luxury car in Dubai.")}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp VIP Concierge"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center shadow-[0_4px_25px_rgba(37,211,102,0.6)] cursor-pointer transition-transform hover:scale-110 active:scale-95 group"
      >
        <div className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30" />
        <svg
          viewBox="0 0 32 32"
          className="w-7 h-7 fill-white shrink-0 relative z-10 transition-transform group-hover:rotate-6"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M16.01 2.012c-7.72 0-14 6.277-14 14 0 2.47.644 4.88 1.87 7.01l-1.99 7.26 7.43-1.95c2.05 1.12 4.38 1.68 6.69 1.68 7.72 0 14-6.28 14-14s-6.28-14-14-14zm0 25.64c-2.11 0-4.17-.57-5.97-1.64l-.43-.25-4.43 1.16 1.18-4.32-.28-.44c-1.18-1.87-1.8-4.04-1.8-6.15 0-6.42 5.22-11.64 11.64-11.64 3.11 0 6.03 1.21 8.23 3.41s3.41 5.12 3.41 8.23c0 6.42-5.23 11.64-11.65 11.64zm6.39-8.73c-.35-.18-2.07-1.02-2.39-1.14-.32-.12-.55-.18-.78.18-.23.35-.9 1.14-1.1 1.38-.2.23-.4.26-.75.09-.35-.18-1.48-.54-2.81-1.73-1.04-.92-1.74-2.07-1.94-2.42-.2-.35-.02-.54.15-.71.16-.16.35-.4.53-.61.18-.2.23-.35.35-.59.12-.23.06-.44-.03-.61-.09-.18-.78-1.89-1.07-2.58-.28-.68-.57-.59-.78-.6-.2-.01-.43-.01-.67-.01-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.91s1.25 3.38 1.42 3.61c.18.23 2.46 3.75 5.96 5.26.83.36 1.48.58 1.99.74.84.27 1.61.23 2.21.14.68-.1 2.07-.85 2.36-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.23-.67-.41z" />
        </svg>
      </a>
    </>
  );
}
