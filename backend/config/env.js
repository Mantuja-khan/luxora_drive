import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "..", ".env") });

export const getJwtSecret = () =>
  process.env.JWT_SECRET || "luxora_super_secret_jwt_token_2026";
