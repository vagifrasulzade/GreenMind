import { v2 as cloudinary } from "cloudinary";
import fs from "node:fs";
import path from "node:path";

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

function parseEnvFile(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .forEach((line) => {
      const idx = line.indexOf("=");
      if (idx < 0) return;
      const key = line.slice(0, idx).trim();
      let value = line.slice(idx + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      if (key && value) out[key] = value;
    });
  return out;
}

function resolveConfigFromProcessEnv(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
  const apiKey = process.env.CLOUDINARY_API_KEY || "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET || "";
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

function resolveConfigFromEnvFile(): CloudinaryConfig | null {
  const roots = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "../server/.env"),
    path.resolve(process.cwd(), "../../server/.env"),
  ];

  for (const envPath of roots) {
    try {
      if (!fs.existsSync(envPath)) continue;
      const parsed = parseEnvFile(fs.readFileSync(envPath, "utf8"));
      const cloudName = parsed.CLOUDINARY_CLOUD_NAME || parsed.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
      const apiKey = parsed.CLOUDINARY_API_KEY || "";
      const apiSecret = parsed.CLOUDINARY_API_SECRET || "";
      if (!cloudName || !apiKey || !apiSecret) continue;

      process.env.CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || cloudName;
      process.env.CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || apiKey;
      process.env.CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || apiSecret;

      return { cloudName, apiKey, apiSecret };
    } catch {
      // Ignore invalid/unreadable env file and continue searching.
    }
  }

  return null;
}

export function ensureCloudinaryConfigured() {
  const config = resolveConfigFromProcessEnv() || resolveConfigFromEnvFile();
  if (!config) {
    return false;
  }

  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.apiKey,
    api_secret: config.apiSecret,
  });
  return true;
}

export { cloudinary };
