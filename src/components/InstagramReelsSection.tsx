import { useEffect, useRef, useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";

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
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [unmutedCode, setUnmutedCode] = useState<string | null>(null);
  const [pausedCodes, setPausedCodes] = useState<Record<string, boolean>>({});

  // Sync muted state on actual DOM elements and ensure continuous autoplay
  useEffect(() => {
    for (const reel of FEATURED_INSTAGRAM_REELS) {
      const el = videoRefs.current[reel.code];
      if (!el) continue;
      el.muted = unmutedCode !== reel.code;
    }
  }, [unmutedCode]);

  const handleVideoClick = (code: string) => {
    const el = videoRefs.current[code];
    if (!el) return;

    if (el.paused) {
      // Resume playback in place and turn sound on for the clicked video
      el.muted = false;
      setUnmutedCode(code);
      setPausedCodes((prev) => ({ ...prev, [code]: false }));
      el.play().catch(() => {
        el.muted = true;
        setUnmutedCode(null);
        el.play().catch(() => {});
      });
      return;
    }

    if (unmutedCode !== code) {
      // Currently auto-playing muted -> unmute this reel inside the website
      el.muted = false;
      setUnmutedCode(code);
    } else {
      // Currently playing with sound -> pause it cleanly
      el.pause();
      setPausedCodes((prev) => ({ ...prev, [code]: true }));
    }
  };

  const handleSoundToggle = (code: string) => {
    const el = videoRefs.current[code];
    if (!el) return;
    if (unmutedCode === code) {
      el.muted = true;
      setUnmutedCode(null);
    } else {
      el.muted = false;
      setUnmutedCode(code);
      if (el.paused) {
        setPausedCodes((prev) => ({ ...prev, [code]: false }));
        el.play().catch(() => {});
      }
    }
  };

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
          {FEATURED_INSTAGRAM_REELS.map((reel, idx) => {
            const isMuted = unmutedCode !== reel.code;
            const isPaused = Boolean(pausedCodes[reel.code]);

            return (
              <div
                key={reel.code}
                onClick={() => handleVideoClick(reel.code)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleVideoClick(reel.code);
                  }
                }}
                aria-label={`Play or toggle sound for Luxora Drive video ${idx + 1}`}
                className="relative aspect-[9/16] w-full bg-[#0d0f16] border border-neutral-800 hover:border-[#FFE600]/80 transition-colors overflow-hidden shadow-2xl cursor-pointer group select-none"
              >
                <video
                  ref={(node) => {
                    videoRefs.current[reel.code] = node;
                  }}
                  src={reel.videoSrc}
                  poster={reel.posterSrc}
                  autoPlay
                  muted={isMuted}
                  loop
                  playsInline
                  preload="metadata"
                  onPlay={() =>
                    setPausedCodes((prev) =>
                      prev[reel.code] ? { ...prev, [reel.code]: false } : prev
                    )
                  }
                  onPause={() =>
                    setPausedCodes((prev) => ({ ...prev, [reel.code]: true }))
                  }
                  className="w-full h-full object-cover"
                />

                {/* Minimal center play badge ONLY when paused */}
                {isPaused && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
                    <div className="w-14 h-14 rounded-full bg-[#FFE600] text-black flex items-center justify-center shadow-xl">
                      <Play className="w-6 h-6 fill-black ml-0.5" />
                    </div>
                  </div>
                )}

                {/* Tiny minimal audio indicator in bottom-right corner */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSoundToggle(reel.code);
                  }}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                  className={`absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-[#FFE600] text-white hover:text-black border border-white/20 flex items-center justify-center transition-opacity cursor-pointer ${
                    isMuted ? "opacity-0 group-hover:opacity-100" : "opacity-100"
                  }`}
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
