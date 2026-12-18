import { useEffect } from "react";
import { createFileRoute } from "@/lib/router";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BlogCardItem } from "@/components/HomeBlogsMarqueeSection";
import { LUXORA_BLOGS } from "@/data/blogs";
import { useSyncedCurrency } from "@/lib/price-filter";
import blogsTopBannerImg from "@/assets/luxora_drive_blogs.webp";

export const Route = createFileRoute("/blogs" as any)({
  head: () => ({
    meta: [
      { title: "Blogs | Luxora Drive Luxury Car Rental Dubai" },
      {
        name: "description",
        content:
          "Read Luxora Drive luxury car rental guides, supercar insights, Lease-to-Own explanations, and Dubai driving tips.",
      },
    ],
  }),
  component: BlogsPage,
});

export function BlogsPage() {
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency("AED");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Blogs | Luxora Drive Dubai";
  }, []);

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
      />

      <main className="flex-1 w-full">
        {/* Top CTA Banner Image ONLY (luxora_drive_blogs.webp) */}
        <section className="w-full bg-[#07080b] border-b border-neutral-800 p-0 m-0 overflow-hidden">
          <div className="w-full overflow-hidden relative bg-[#07080b]">
            <img
              src={blogsTopBannerImg}
              alt="Luxora Drive Blogs"
              className="w-full h-auto max-h-[560px] object-cover object-center block"
            />
          </div>
        </section>

        {/* 10 Blog Cards Grid: Strictly 3 Blogs per row on desktop */}
        <section className="w-full py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[1600px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {LUXORA_BLOGS.map((blog) => (
              <BlogCardItem key={blog.slug} blog={blog} />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default BlogsPage;
