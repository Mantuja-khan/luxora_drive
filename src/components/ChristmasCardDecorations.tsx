/**
 * Shared festive Christmas product card decorations matching the reference design:
 * 1. Top-left pine garland + bow + baubles + top-left & top-right corner ice + bottom-left-heavy snow/ice ridge on image
 * 2. "Merry Christmas" cursive + golden tree badge beside the car title
 * 3. Bottom card snow bank with red ribbon on left & gift boxes on right
 */

export function ChristmasCardImageOverlay() {
  return (
    <>
      {/* Top-left frost / ice patch + Christmas pine garland with red bow & gold baubles */}
      <svg
        viewBox="0 0 180 120"
        className="pointer-events-none select-none absolute top-0 left-0 w-[44%] max-w-[165px] h-auto z-20"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="luxSnowTopL" cx="15%" cy="10%" r="85%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#dff0ff" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#bfe0ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="luxGoldBall" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fff3b0" />
            <stop offset="45%" stopColor="#e6b835" />
            <stop offset="100%" stopColor="#8c6212" />
          </radialGradient>
        </defs>
        {/* Subtle frosty ice cap at top-left corner */}
        <path
          d="M0,0 L145,0 C118,16 96,12 72,22 C50,30 38,52 18,62 C8,67 3,78 0,90 Z"
          fill="url(#luxSnowTopL)"
        />
        {/* Pine needles cluster */}
        <g stroke="#1b5e20" strokeLinecap="round">
          <path d="M4,6 Q38,24 88,16" stroke="#144d19" strokeWidth="5" fill="none" />
          <path d="M0,18 Q28,38 66,30" stroke="#1e6b27" strokeWidth="4.5" fill="none" />
          <path d="M8,0 Q52,18 112,8" stroke="#257a2e" strokeWidth="4" fill="none" />
          <path d="M2,10 L18,32 M16,6 L30,30 M32,4 L42,28 M48,2 L58,24 M68,2 L76,20 M86,2 L94,16 M104,0 L110,12" stroke="#2e8b38" strokeWidth="2.5" />
          <path d="M6,26 L22,44 M20,22 L34,42 M38,18 L48,38 M56,14 L66,32" stroke="#185a20" strokeWidth="2.2" />
        </g>
        {/* Warm festive lights & red berries */}
        <circle cx="22" cy="12" r="2.6" fill="#ffdf70" />
        <circle cx="52" cy="10" r="2.5" fill="#ffe680" />
        <circle cx="84" cy="9" r="2.5" fill="#ffdf70" />
        <circle cx="108" cy="6" r="2.2" fill="#ffe680" />
        <circle cx="18" cy="24" r="2.6" fill="#d91e2a" />
        <circle cx="24" cy="27" r="2.3" fill="#b7141f" />
        <circle cx="64" cy="19" r="2.4" fill="#d91e2a" />
        {/* Hanging gold ornaments */}
        <line x1="56" y1="22" x2="56" y2="54" stroke="#d4af37" strokeWidth="1.2" />
        <circle cx="56" cy="62" r="8.5" fill="url(#luxGoldBall)" />
        <rect x="53.5" y="52" width="5" height="3" rx="0.5" fill="#d4af37" />

        <line x1="41" y1="24" x2="41" y2="70" stroke="#d4af37" strokeWidth="1.2" />
        <circle cx="41" cy="79" r="9.5" fill="url(#luxGoldBall)" />
        <rect x="38.5" y="68" width="5" height="3" rx="0.5" fill="#d4af37" />
        {/* Red ribbon bow */}
        <g transform="translate(32, 18)">
          <path d="M0,0 C-14,-8 -18,6 -4,7 Z" fill="#c8101c" />
          <path d="M0,0 C14,-8 18,6 4,7 Z" fill="#e01a26" />
          <path d="M-2,4 L-12,24 L-5,22 L0,6 Z" fill="#b00c16" />
          <path d="M2,4 L12,24 L5,22 L0,6 Z" fill="#cf121e" />
          <circle cx="0" cy="2" r="3.6" fill="#ff3b47" />
        </g>
      </svg>

      {/* Top-right corner ice / frost patch */}
      <svg
        viewBox="0 0 120 80"
        className="pointer-events-none select-none absolute top-0 right-0 w-[26%] max-w-[100px] h-auto z-20"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="luxSnowTopR" cx="88%" cy="12%" r="88%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#d9eeff" stopOpacity="0.56" />
            <stop offset="100%" stopColor="#bfe0ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M120,0 L12,0 C34,14 54,12 72,22 C88,31 94,48 108,58 C114,62 118,70 120,76 Z"
          fill="url(#luxSnowTopR)"
        />
        <path
          d="M120,0 L40,0 C58,8 78,10 92,22 C102,30 112,38 120,46 Z"
          fill="#ffffff"
          fillOpacity="0.78"
        />
      </svg>
    </>
  );
}

export function ChristmasTitleBadge() {
  return null;
}

export function ChristmasCardBottomDecor() {
  return (
    <div
      className="pointer-events-none select-none absolute bottom-0 inset-x-0 h-7 overflow-hidden z-20"
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 32" preserveAspectRatio="none" className="w-full h-full">
        {/* Bottom snow drift */}
        <path
          d="M0,18 C32,26 68,26 108,28 C165,30 242,30 296,25 C342,20 374,16 400,20 L400,32 L0,32 Z"
          fill="#eef6ff"
        />
        {/* Red festive ribbon on bottom-left */}
        <path
          d="M-4,10 C14,16 24,24 44,24 C60,24 72,28 84,31"
          stroke="#c8101c"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        {/* Small pine needles & gift boxes on bottom-right */}
        <g transform="translate(310, 4)">
          <path d="M58,22 L76,6 M66,22 L84,12 M50,22 L62,10" stroke="#1e6b27" strokeWidth="2.4" strokeLinecap="round" />
          {/* Small gift */}
          <rect x="0" y="13" width="18" height="14" rx="1" fill="#d91e2a" />
          <rect x="7" y="13" width="4" height="14" fill="#ffd24c" />
          <rect x="0" y="18" width="18" height="3.5" fill="#ffd24c" />
          <path d="M9,13 C5,9 3,12 7,13 M9,13 C13,9 15,12 11,13" stroke="#ffd24c" strokeWidth="1.5" fill="none" />
          {/* Larger gift */}
          <rect x="26" y="7" width="26" height="20" rx="1" fill="#c4121e" />
          <rect x="36.5" y="7" width="5" height="20" fill="#ffd24c" />
          <rect x="26" y="14.5" width="26" height="4.5" fill="#ffd24c" />
          <path d="M39,7 C33,1 30,5 36,7 M39,7 C45,1 48,5 42,7" stroke="#ffd24c" strokeWidth="1.8" fill="none" />
        </g>
      </svg>
    </div>
  );
}
