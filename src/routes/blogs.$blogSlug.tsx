import { useEffect, useState } from "react";
import { createFileRoute, Link, useParams } from "@/lib/router";
import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BlogCardItem } from "@/components/HomeBlogsMarqueeSection";
import { LUXORA_BLOGS } from "@/data/blogs";
import { useSyncedCurrency } from "@/lib/price-filter";
import { ArrowLeft, ChevronDown, ChevronRight } from "lucide-react";
import faqCarBg from "@/assets/faq-car-bg.webp";

export const Route = createFileRoute("/blogs/$blogSlug" as any)({
  head: () => ({
    meta: [
      { title: "Blog Details | Luxora Drive Dubai" },
      {
        name: "description",
        content:
          "Read detailed Dubai supercar & luxury car rental guides from Luxora Drive.",
      },
    ],
  }),
  component: BlogDetailPage,
});

export function BlogDetailPage() {
  const { blogSlug } = useParams<{ blogSlug: string }>();
  const [selectedCurrency, setSelectedCurrency] = useSyncedCurrency("AED");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const blog = LUXORA_BLOGS.find((b) => b.slug === blogSlug) || null;
  const relatedBlogs = LUXORA_BLOGS.filter((b) => b.slug !== blogSlug).slice(0, 3);

  useEffect(() => {
    setOpenFaqIndex(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (blog) {
      document.title = `${blog.title} | Luxora Drive Blogs`;
    } else {
      document.title = "Blog Not Found | Luxora Drive";
    }
  }, [blog]);

  if (!blog) {
    return (
      <div className="min-h-screen bg-[#07080b] text-white flex flex-col">
        <SiteNavbar
          selectedCurrency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
        />
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="text-3xl font-semibold text-white uppercase">Blog Not Found</h1>
          <p className="text-sm text-neutral-400 max-w-md">
            The blog article you requested could not be found.
          </p>
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 bg-[#FFE600] hover:bg-white text-black font-semibold text-xs uppercase px-6 py-3 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Blogs</span>
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] text-white select-none overflow-x-hidden antialiased flex flex-col">
      <SiteNavbar
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
      />

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
        <article className="w-full max-w-[1600px] mx-auto space-y-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-neutral-400 flex-wrap">
            <Link to="/" className="hover:text-[#FFE600] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <Link to="/blogs" className="hover:text-[#FFE600] transition-colors">
              Blogs
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
            <span className="text-[#FFE600] font-medium truncate max-w-[260px] sm:max-w-none">
              {blog.title}
            </span>
          </nav>

          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl lg:text-5xl font-semibold text-white tracking-tight leading-tight">
            {blog.title}
          </h1>

          {/* Full-Width Cover Image */}
          <div className="w-full bg-[#0d0f16] border border-neutral-800 overflow-hidden shadow-2xl flex items-center justify-center">
            <img
              src={blog.image}
              alt={blog.title}
              className="w-full max-h-[560px] object-contain object-center"
            />
          </div>

          {/* Full-Width Blog Body */}
          <div className="w-full bg-[#11131b] border border-neutral-800 p-5 sm:p-8 lg:p-10 space-y-8 text-sm sm:text-base text-neutral-200 leading-relaxed select-text">
            {/* Intro Paragraphs */}
            <div className="space-y-4">
              {blog.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Structured Sections */}
            {blog.sections?.map((sec, secIdx) => (
              <section key={secIdx} className="space-y-4 pt-4 border-t border-neutral-800/80">
                <h2 className="text-xl sm:text-2xl font-semibold text-white border-l-4 border-[#FFE600] pl-3.5 leading-snug">
                  {sec.heading}
                </h2>

                {sec.paragraphs && (
                  <div className="space-y-3">
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={pIdx} className="text-neutral-200">
                        {p}
                      </p>
                    ))}
                  </div>
                )}

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    {sec.bullets.map((b, bIdx) => (
                      <li
                        key={bIdx}
                        className="bg-[#181b25] border border-neutral-800/80 px-4 py-2.5 text-sm sm:text-base text-neutral-100 flex items-start gap-2.5"
                      >
                        <span className="w-2 h-2 mt-2 bg-[#FFE600] shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {sec.table && (
                  <div className="w-full overflow-x-auto border border-neutral-800 bg-[#151822]">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#FFE600] text-black text-xs sm:text-sm uppercase tracking-wider">
                          {sec.table.headers.map((hdr, hIdx) => (
                            <th key={hIdx} className="px-4 py-3 font-semibold border-b border-black/15">
                              {hdr}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800 text-sm sm:text-base">
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#1b1f2c] transition-colors">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 align-top ${
                                  cIdx === 0 ? "font-semibold text-[#FFE600] whitespace-nowrap" : "text-neutral-200"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {sec.subsections && sec.subsections.length > 0 && (
                  <div className="space-y-6 pt-2">
                    {sec.subsections.map((sub, subIdx) => (
                      <div key={subIdx} className="bg-[#151822] border border-neutral-800/90 p-5 space-y-3">
                        {sub.subheading && (
                          <h3 className="text-base sm:text-lg font-semibold text-[#FFE600]">
                            {sub.subheading}
                          </h3>
                        )}
                        {sub.paragraphs?.map((sp, spIdx) => (
                          <p key={spIdx} className="text-sm sm:text-base text-neutral-200">
                            {sp}
                          </p>
                        ))}
                        {sub.bullets && sub.bullets.length > 0 && (
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                            {sub.bullets.map((sb, sbIdx) => (
                              <li
                                key={sbIdx}
                                className="flex items-start gap-2.5 text-sm sm:text-base text-neutral-100"
                              >
                                <span className="w-1.5 h-1.5 mt-2 bg-[#FFE600] shrink-0" />
                                <span>{sb}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {(sub.pros?.length || sub.cons?.length) && (
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
                            {sub.pros && sub.pros.length > 0 && (
                              <div className="bg-emerald-950/30 border border-emerald-800/50 p-4 space-y-2.5">
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                                  Pros
                                </h4>
                                <ul className="space-y-2">
                                  {sub.pros.map((pro, pIdx) => (
                                    <li
                                      key={pIdx}
                                      className="flex items-start gap-2 text-sm text-neutral-100"
                                    >
                                      <span className="text-emerald-400 font-bold shrink-0">✓</span>
                                      <span>{pro}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {sub.cons && sub.cons.length > 0 && (
                              <div className="bg-rose-950/30 border border-rose-800/50 p-4 space-y-2.5">
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-400">
                                  Cons
                                </h4>
                                <ul className="space-y-2">
                                  {sub.cons.map((con, cIdx) => (
                                    <li
                                      key={cIdx}
                                      className="flex items-start gap-2 text-sm text-neutral-100"
                                    >
                                      <span className="text-rose-400 font-bold shrink-0">✕</span>
                                      <span>{con}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {sec.afterParagraphs && sec.afterParagraphs.length > 0 && (
                  <div className="space-y-3 pt-1">
                    {sec.afterParagraphs.map((ap, apIdx) => (
                      <p key={apIdx} className="text-neutral-200">
                        {ap}
                      </p>
                    ))}
                  </div>
                )}

                {sec.items && sec.items.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 pt-2">
                    {sec.items.map((item, itemIdx) => (
                      <div
                        key={itemIdx}
                        className="bg-[#181b25] border border-neutral-800/90 hover:border-[#FFE600]/60 px-3.5 py-2.5 text-sm text-neutral-100 flex items-center gap-2.5 transition-colors"
                      >
                        <span className="w-1.5 h-1.5 bg-[#FFE600] shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Frequently Asked Questions (Exact Home Page FAQ Accordion Style) */}
          {blog.faqs && blog.faqs.length > 0 && (
            <section className="w-full bg-[#0e1017] text-white border border-neutral-800/80 py-10 sm:py-14 px-5 sm:px-8 lg:px-10 relative overflow-hidden">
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

              <div className="w-full relative z-10">
                <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-center text-white mb-8 sm:mb-10 tracking-tight">
                  Frequently Asked Questions
                </h2>

                <div className="flex flex-col space-y-2.5">
                  {blog.faqs.map((faq, fIdx) => {
                    const isOpen = openFaqIndex === fIdx;
                    return (
                      <div key={faq.question} className="w-full">
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : fIdx)}
                          className={`w-full flex items-center justify-between px-4 sm:px-5 py-3 sm:py-3.5 text-left transition-colors cursor-pointer rounded-none border border-neutral-800/80 outline-none ${
                            isOpen
                              ? "bg-[#FFE600] text-neutral-950 font-bold border-[#FFE600]"
                              : "bg-[#14161f] text-neutral-200 hover:bg-[#1b1e28] font-normal"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 border border-current text-[10px] sm:text-[11px] font-bold shrink-0 leading-none">
                              ?
                            </span>
                            <span className="text-xs sm:text-sm tracking-tight">{faq.question}</span>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="bg-[#12141c] text-neutral-300 text-xs sm:text-sm leading-relaxed py-4 px-4 font-normal border border-t-0 border-neutral-800 select-text">
                            <p>{faq.answer}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Link
              to="/blogs"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Blogs</span>
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FFE600] hover:bg-white text-black text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <span>Explore Luxury Fleet</span>
            </Link>
          </div>
        </article>

        {/* More Blogs */}
        <section className="w-full max-w-[1600px] mx-auto mt-14 pt-10 border-t border-neutral-800 space-y-6">
          <h2 className="text-xl sm:text-2xl font-semibold text-white uppercase tracking-tight">
            More From <span className="text-[#FFE600]">Luxora Blogs</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {relatedBlogs.map((item) => (
              <BlogCardItem key={item.slug} blog={item} />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default BlogDetailPage;
