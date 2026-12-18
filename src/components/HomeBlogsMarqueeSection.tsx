import { useEffect, useRef } from "react";
import { Link } from "@/lib/router";
import { ArrowRight, ChevronRight } from "lucide-react";
import { LUXORA_BLOGS, type BlogPost } from "@/data/blogs";

export function BlogCardItem({ blog }: { blog: BlogPost }) {
  return (
    <div className="h-full bg-[#1a1c20] border border-neutral-800/80 hover:border-[#FFE600]/60 rounded-none transition-colors flex flex-col overflow-hidden shadow-xl group select-none">
      {/* 1. Full Blog Banner Image (matches exact 1635x962 banner ratio so cars & artwork never crop) */}
      <Link
        to="/blogs/$blogSlug"
        params={{ blogSlug: blog.slug }}
        className="block w-full aspect-[1635/962] overflow-hidden shrink-0 bg-[#0d0f16]"
      >
        <img
          src={blog.image}
          alt={blog.title}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="w-full h-full object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      {/* 2. Heading + 3. Blog Details Link */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <Link
          to="/blogs/$blogSlug"
          params={{ blogSlug: blog.slug }}
          className="block"
        >
          <h3 className="text-base sm:text-lg font-semibold text-white leading-snug line-clamp-2 group-hover:text-[#FFE600] transition-colors">
            {blog.title}
          </h3>
        </Link>

        <Link
          to="/blogs/$blogSlug"
          params={{ blogSlug: blog.slug }}
          className="inline-flex items-center gap-1 w-fit text-xs sm:text-sm font-medium text-[#FFE600] hover:text-white transition-colors cursor-pointer"
        >
          <span>Blog Details</span>
          <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

export function HomeBlogsMarqueeSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<{
    offset: number;
    dragging: boolean;
    lastX: number;
  }>({
    offset: 0,
    dragging: false,
    lastX: 0,
  });

  // Continuous Right-to-Left stream ("right side se ek ek karke aate rahenge continuously")
  useEffect(() => {
    let rafId = 0;
    let prevTime = performance.now();
    const speedPxPerSec = 46;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - prevTime) / 1000));
      prevTime = now;

      const el = trackRef.current;
      if (el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          const st = stateRef.current;
          if (!st.dragging) {
            st.offset -= speedPxPerSec * dt;
          }

          while (st.offset <= -halfWidth) st.offset += halfWidth;
          while (st.offset > 0) st.offset -= halfWidth;

          el.style.transform = `translate3d(${st.offset}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section
      id="blogs"
      className="w-full bg-[#07080b] text-white border-t border-neutral-800/80 py-14 sm:py-20 relative z-20 overflow-hidden"
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-8 lg:px-12 mb-8 sm:mb-10 flex flex-row items-end justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#FFE600] block">
            LUXORA DRIVE JOURNAL
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-white tracking-tight leading-tight">
            Latest <span className="text-[#FFE600]">Blogs</span>
          </h2>
        </div>

        <Link
          to="/blogs"
          className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-5 sm:py-2.5 bg-[#FFE600] hover:bg-white text-black text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
        >
          <span className="sm:hidden">More</span>
          <span className="hidden sm:inline">View All Blogs</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Continuous Right-to-Left Scrolling Track of Blog Cards */}
      <div
        className="w-full overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y select-none"
        onPointerDown={(e) => {
          stateRef.current.dragging = true;
          stateRef.current.lastX = e.clientX;
        }}
        onPointerMove={(e) => {
          if (!stateRef.current.dragging) return;
          const dx = e.clientX - stateRef.current.lastX;
          stateRef.current.lastX = e.clientX;
          stateRef.current.offset += dx;
        }}
        onPointerUp={() => {
          stateRef.current.dragging = false;
        }}
        onPointerCancel={() => {
          stateRef.current.dragging = false;
        }}
        onPointerLeave={() => {
          stateRef.current.dragging = false;
        }}
      >
        <div
          ref={trackRef}
          className="flex gap-5 pr-5 w-max will-change-transform"
        >
          {[...LUXORA_BLOGS, ...LUXORA_BLOGS].map((blog, idx) => (
            <div key={`home-blog-${blog.id}-${idx}`} className="w-[300px] sm:w-[370px] shrink-0">
              <BlogCardItem blog={blog} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
