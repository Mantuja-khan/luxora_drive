import express from "express";

const router = express.Router();

const DEFAULT_REEL_CODES = [
  "Dg2PFMvRMeO",
  "Dgw4WRQxRdx",
  "Dguh_GNRh0F",
  "DgttylPBAKS",
];

const REELS_CACHE_TTL_MS = 25 * 60 * 1000; // 25 minutes
const reelCache = new Map();

function decodeEscapedUrl(raw) {
  if (!raw || typeof raw !== "string") return "";
  return raw
    .replace(/\\u0026/g, "&")
    .replace(/\\u0025/g, "%")
    .replace(/\\\\\//g, "/")
    .replace(/\\\//g, "/")
    .trim();
}

async function fetchReelMetadata(code) {
  const safeCode = String(code || "").trim();
  if (!/^[A-Za-z0-9_-]{5,30}$/.test(safeCode)) {
    return null;
  }

  const cached = reelCache.get(safeCode);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(`https://www.instagram.com/p/${safeCode}/embed/`, {
      signal: controller.signal,
      headers: {
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
    clearTimeout(timer);

    if (!response.ok) {
      return cached ? cached.data : { code: safeCode, url: `https://www.instagram.com/p/${safeCode}/`, videoUrl: "", thumbnailUrl: "" };
    }

    const html = await response.text();
    const unescaped = html
      .replace(/\\"/g, '"')
      .replace(/\\\\\//g, "/")
      .replace(/\\\//g, "/");

    const videoMatch = unescaped.match(/"video_url":"(https:[^"]+)"/);
    const displayMatch = unescaped.match(/"display_url":"(https:[^"]+)"/);

    const videoUrl = videoMatch ? decodeEscapedUrl(videoMatch[1]) : "";
    const thumbnailUrl = displayMatch ? decodeEscapedUrl(displayMatch[1]) : "";

    const data = {
      code: safeCode,
      url: `https://www.instagram.com/p/${safeCode}/`,
      videoUrl,
      thumbnailUrl,
    };

    if (videoUrl || thumbnailUrl) {
      reelCache.set(safeCode, {
        data,
        expiresAt: Date.now() + REELS_CACHE_TTL_MS,
      });
    }

    return data;
  } catch (err) {
    clearTimeout(timer);
    if (cached) return cached.data;
    return {
      code: safeCode,
      url: `https://www.instagram.com/p/${safeCode}/`,
      videoUrl: "",
      thumbnailUrl: "",
    };
  }
}

router.get("/", async (req, res) => {
  try {
    const rawCodes = typeof req.query.codes === "string" ? req.query.codes : "";
    const requestedCodes = rawCodes
      ? rawCodes
          .split(",")
          .map((c) => c.trim())
          .filter((c) => /^[A-Za-z0-9_-]{5,30}$/.test(c))
          .slice(0, 8)
      : DEFAULT_REEL_CODES;

    const codesToFetch = requestedCodes.length > 0 ? requestedCodes : DEFAULT_REEL_CODES;
    const reels = (await Promise.all(codesToFetch.map(fetchReelMetadata))).filter(Boolean);

    res.json({
      success: true,
      reels,
    });
  } catch (error) {
    console.error("[Instagram Reels Error]:", error?.message || error);
    res.status(500).json({
      success: false,
      message: "Failed to load Instagram reels.",
      reels: [],
    });
  }
});

export default router;
