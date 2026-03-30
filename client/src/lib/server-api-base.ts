/**
 * Express API root, always ending with `/api` (e.g. http://localhost:5000/api).
 * Accepts NEXT_PUBLIC_API_URL with or without trailing `/api`.
 */
export function getBackendApiBase(): string {
  const raw = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").trim();
  const noTrail = raw.replace(/\/+$/, "");
  if (noTrail.endsWith("/api")) return noTrail;
  return `${noTrail}/api`;
}
