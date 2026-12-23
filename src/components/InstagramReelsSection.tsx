import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";

export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/luxoradrive_uae/";

export const FEATURED_INSTAGRAM_REELS = [
  {
    code: "Dg2PFMvRMeO",
    url: "https://www.instagram.com/p/Dg2PFMvRMeO/",
    videoSrc: "/reels/Dg2PFMvRMeO.mp4",
    posterSrc: "/reels/Dg2PFMvRMeO.jpg",
  },
  {
    code: "Dgw4WRQxRdx",
    url: "https://www.instagram.com/p/Dgw4WRQxRdx/",
    videoSrc: "/reels/Dgw4WRQxRdx.mp4",
    posterSrc: "/reels/Dgw4WRQxRdx.jpg",
  },
  {
    code: "Dguh_GNRh0F",
    url: "https://www.instagram.com/p/Dguh_GNRh0F/",
    videoSrc: "/reels/Dguh_GNRh0F.mp4",
    posterSrc: "/reels/Dguh_GNRh0F.jpg",
  },
  {
    code: "DgttylPBAKS",
    url: "https://www.instagram.com/p/DgttylPBAKS/",
    videoSrc: "/reels/DgttylPBAKS.mp4",
    posterSrc: "/reels/DgttylPBAKS.jpg",
  },
] as const;

export function InstagramLogoIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function InstagramReelsSection() {
  const [activeReelIndex, setActiveReelIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeReelIndex === null || typeof document === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveReelIndex(null);
      } else if (e.key === "ArrowLeft") {
        setActiveReelIndex((prev) =>
          prev === null ? null : (prev - 1 + FEATURED_INSTAGRAM_REELS.length) % FEATURED_INSTAGRAM_REELS.length
        );
      } else if (e.key === "ArrowRight") {
        setActiveReelIndex((prev) =>
          prev === null ? null : (prev + 1) % FEATURED_INSTAGRAM_REELS.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeReelIndex]);

  const activeReel =
    activeReelIndex !== null ? FEATURED_INSTAGRAM_REELS[activeReelIndex] ?? null : null;

  return (
    <section
      id="instagram-reels"
      className="w-full bg-[#07080b] text-white border-t border-neutral-800/80 py-14 sm:py-20 px-4 sm:px-8 lg:px-12 relative z-20 overflow-hidden"
    >
      <div className="w-full max-w-[1720px] mx-auto space-y-8 sm:space-y-10">
        {/* Section Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-800/80 pb-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FFE600]">
              <InstagramLogoIcon className="w-4 h-4" />
              <span>@luxoradrive_uae</span>
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-black text-white tracking-tight leading-tight">
              Luxora Drive <span className="text-[#FFE600]">Reels</span>
            </h2>
          </div>

          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2.5 px-4 py-2 bg-[#12141c] hover:bg-white text-white hover:text-black border border-neutral-700 hover:border-white text-xs font-bold uppercase tracking-wider transition-colors self-start sm:self-auto"
          >
            <span className="w-5 h-5 rounded bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white flex items-center justify-center shrink-0">
              <InstagramLogoIcon className="w-3.5 h-3.5" />
            </span>
            <span>Follow @luxoradrive_uae</span>
          </a>
        </div>

        {/* 2 Videos per row on small screens, 4 Videos per row on large screens */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {FEATURED_INSTAGRAM_REELS.map((reel, idx) => (
            <div
              key={reel.code}
              onClick={() => setActiveReelIndex(idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveReelIndex(idx);
                }
              }}
              aria-label={`Open Luxora Drive video ${idx + 1} in popup`}
              className="relative aspect-[9/16] w-full bg-[#0d0f16] border border-neutral-800 hover:border-[#FFE600]/80 transition-colors overflow-hidden shadow-2xl cursor-pointer group select-none"
            >
              <video
                src={reel.videoSrc}
                poster={reel.posterSrc}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="w-full h-full object-cover"
              />

              {/* Subtle play icon cue ONLY on hover (no profile bar or likes/comments) */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="w-12 h-12 rounded-full bg-[#FFE600] text-black flex items-center justify-center shadow-xl">
                  <Play className="w-5 h-5 fill-black ml-0.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Video Popup Modal with Close Button */}
      {activeReel &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150 select-none"
            onClick={() => setActiveReelIndex(null)}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActiveReelIndex(null)}
              aria-label="Close video popup"
              className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 w-10 h-10 bg-black/80 hover:bg-[#FFE600] text-white hover:text-black border border-white/25 hover:border-[#FFE600] flex items-center justify-center transition-colors cursor-pointer shadow-xl"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className="relative flex items-center justify-center gap-3 sm:gap-5 max-w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Previous Reel Button */}
              <button
                type="button"
                onClick={() =>
                  setActiveReelIndex((prev) =>
                    prev === null ? 0 : (prev - 1 + FEATURED_INSTAGRAM_REELS.length) % FEATURED_INSTAGRAM_REELS.length
                  )
                }
                aria-label="Previous video"
                className="hidden sm:flex w-10 h-10 bg-black/70 hover:bg-[#FFE600] text-white hover:text-black border border-white/20 items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* 9:16 Video Frame */}
              <div className="relative h-[80vh] sm:h-[85vh] max-h-[820px] aspect-[9/16] max-w-[calc(100vw-2rem)] bg-black border border-neutral-800 shadow-2xl overflow-hidden">
                <video
                  key={activeReel.code}
                  src={activeReel.videoSrc}
                  poster={activeReel.posterSrc}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              </div>

              {/* Next Reel Button */}
              <button
                type="button"
                onClick={() =>
                  setActiveReelIndex((prev) =>
                    prev === null ? 0 : (prev + 1) % FEATURED_INSTAGRAM_REELS.length
                  )
                }
                aria-label="Next video"
                className="hidden sm:flex w-10 h-10 bg-black/70 hover:bg-[#FFE600] text-white hover:text-black border border-white/20 items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
