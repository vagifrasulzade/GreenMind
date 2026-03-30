/** Month values 1–12 for card expiry selects */
export const EXPIRY_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/** Years from current through +25 (inclusive) */
export function getExpiryYearOptions(): number[] {
  const start = new Date().getFullYear();
  return Array.from({ length: 26 }, (_, i) => start + i);
}
