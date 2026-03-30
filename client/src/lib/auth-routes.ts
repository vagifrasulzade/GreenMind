/** Paths (with locale prefix) where the global Navbar/Footer should be hidden. */
export function isAuthChromeHiddenPath(pathname: string): boolean {
  const normalized = pathname.split("?")[0].replace(/\/$/, "") || pathname;
  return (
    /^\/[^/]+\/profile(\/.*)?$/i.test(normalized) ||
    /^\/[^/]+\/(login|register|forgot-password|reset-password)$/i.test(normalized) ||
    /^\/[^/]+\/auth\/(login|register|forgot-password|reset-password)$/i.test(normalized)
  );
}
