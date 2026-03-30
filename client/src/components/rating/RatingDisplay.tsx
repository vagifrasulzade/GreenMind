"use client";

import { cn } from "@/lib/utils";
import { clampRating, getStarFillPercent, snapRatingToStep } from "@/lib/rating";

type RatingDisplayProps = {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const SIZE_CLASS = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

function StarGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path d="M12 2.8L14.92 8.72L21.45 9.67L16.72 14.27L17.84 20.77L12 17.7L6.16 20.77L7.28 14.27L2.55 9.67L9.08 8.72L12 2.8Z" />
    </svg>
  );
}

function DisplayStar({ fillPercent, sizeClass }: { fillPercent: number; sizeClass: string }) {
  return (
    <span className={cn("relative inline-flex items-center justify-center align-middle", sizeClass)}>
      <StarGlyph className={cn("text-[#d7dce1]", sizeClass)} />
      {fillPercent > 0 ? (
        <span className="absolute inset-0 overflow-hidden" style={{ width: `${fillPercent}%` }}>
          <StarGlyph className={cn("text-[#f4c542] drop-shadow-[0_1px_1px_rgba(120,84,8,0.24)]", sizeClass)} />
        </span>
      ) : null}
      <StarGlyph className={cn("absolute inset-0 fill-none text-[#b7c0cb]", sizeClass)} />
    </span>
  );
}

export function RatingDisplay({ value, max = 5, size = "md", className }: RatingDisplayProps) {
  const normalized = snapRatingToStep(clampRating(value, max));
  const sizeClass = SIZE_CLASS[size];

  return (
    <div className={cn("inline-flex items-center gap-1.5 align-middle", className)}>
      {Array.from({ length: max }).map((_, index) => (
        <DisplayStar key={`display-star-${index}`} fillPercent={getStarFillPercent(normalized, index)} sizeClass={sizeClass} />
      ))}
    </div>
  );
}
