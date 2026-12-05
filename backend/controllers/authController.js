import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/env.js";

const LOCKOUT_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_FAILED_ATTEMPTS = 3;
const loginAttemptsByIp = new Map();

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

export const loginAdmin = async (req, res) => {
  try {
    const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const ADMIN_EMAIL =
      envEmail && envEmail !== "admin@luxoradrive.com"
        ? envEmail
        : "luxoradriveuae@gmail.com";

    const envPass = process.env.ADMIN_PASSWORD || "";
    const ADMIN_PASSWORD =
      envPass && envPass !== "admin123" ? envPass : "luxorauae@789";

    const JWT_SECRET = getJwtSecret();
    const clientIp = getClientIp(req);
    const now = Date.now();

    let record = loginAttemptsByIp.get(clientIp);
    if (record?.lockedUntil) {
      if (now < record.lockedUntil) {
        return res.status(429).json({
          success: false,
          locked: true,
          lockedUntil: record.lockedUntil,
          message: "Too many failed login attempts. Access is disabled for 24 hours.",
        });
      }
      // Lockout window expired -> reset counter for fresh 3 attempts
      record = { attempts: 0, lockedUntil: null };
      loginAttemptsByIp.set(clientIp, record);
    }

    const { email, password } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    if (normalizedEmail === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      loginAttemptsByIp.delete(clientIp);
      const token = jwt.sign(
        { email: ADMIN_EMAIL, role: "Super Admin" },
        JWT_SECRET,
        { expiresIn: "30d" }
      );

      return res.json({
        success: true,
        message: "Login successful",
        token,
        user: {
          email: ADMIN_EMAIL,
          role: "Fleet Director & Super Admin",
          name: "Luxora Master Admin",
        },
      });
    }

    const nextAttempts = (record?.attempts || 0) + 1;
    if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = now + LOCKOUT_MS;
      loginAttemptsByIp.set(clientIp, { attempts: nextAttempts, lockedUntil });
      return res.status(429).json({
        success: false,
        locked: true,
        lockedUntil,
        remainingAttempts: 0,
        message: "Too many failed attempts. Login disabled for 24 hours.",
      });
    }

    loginAttemptsByIp.set(clientIp, { attempts: nextAttempts, lockedUntil: null });
    const remaining = MAX_FAILED_ATTEMPTS - nextAttempts;

    return res.status(401).json({
      success: false,
      remainingAttempts: remaining,
      message: `Invalid email or password. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining before 24-hour lock.`,
    });
  } catch (err) {
    console.error("[Login Error]:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const verifyAdminSession = async (req, res) => {
  return res.json({ success: true, admin: req.admin });
};
