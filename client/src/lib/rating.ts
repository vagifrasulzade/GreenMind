const DEFAULT_MAX_RATING = 5;
const DEFAULT_STEP = 0.5;

export const clampRating = (value: number, max = DEFAULT_MAX_RATING) => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, value));
};

export const snapRatingToStep = (value: number, step = DEFAULT_STEP, max = DEFAULT_MAX_RATING) => {
  const clamped = clampRating(value, max);
  const snapped = Math.round(clamped / step) * step;
  return clampRating(snapped, max);
};

export const getStarFillPercent = (value: number, index: number) => {
  const starNumber = index + 1;
  if (value >= starNumber) return 100;
  if (value >= starNumber - 0.5) return 50;
  return 0;
};

export const formatRatingLabel = (value?: number) => {
  if (!value || value <= 0) return "Select a rating";
  return `${value.toFixed(1)} / 5`;
};
