"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { formatRatingLabel, getStarFillPercent, snapRatingToStep } from "@/lib/rating";

type RatingInputProps = {
  value?: number;
  onChange: (next: number) => void;
  max?: number;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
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

function InputStar({ fillPercent }: { fillPercent: number }) {
  return (
    <span className="relative inline-flex h-8 w-8 items-center justify-center align-middle">
      <StarGlyph className="h-7 w-7 text-[#d7dce1]" />
      {fillPercent > 0 ? (
        <span className="absolute inset-0 overflow-hidden" style={{ width: `${fillPercent}%` }}>
          <StarGlyph className="h-7 w-7 text-[#f4c542] drop-shadow-[0_1px_1px_rgba(123,84,8,0.24)]" />
        </span>
      ) : null}
      <StarGlyph className="absolute inset-0 h-7 w-7 fill-none text-[#b7c0cb]" />
    </span>
  );
}

export function RatingInput({ value, onChange, max = 5, disabled, invalid, className }: RatingInputProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const selected = useMemo(() => snapRatingToStep(value || 0, 0.5, max), [value, max]);
  const preview = hoverValue === null ? selected : hoverValue;

  const setRating = (next: number) => {
    if (disabled) return;
    onChange(snapRatingToStep(next, 0.5, max));
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2.5 transition-all",
          "bg-white/90 shadow-[0_1px_0_rgba(16,24,40,0.02)]",
          "hover:border-[#d8e2de]",
          disabled && "cursor-not-allowed opacity-70",
          invalid ? "border-rose-300" : "border-[#e4ebe8]"
        )}
        onMouseLeave={() => setHoverValue(null)}
      >
        {Array.from({ length: max }).map((_, index) => {
          const starBase = index + 1;
          return (
            <div key={`input-star-${index}`} className="group relative inline-flex h-8 w-8 items-center justify-center">
              <InputStar fillPercent={getStarFillPercent(preview, index)} />

              <button
                type="button"
                disabled={disabled}
                className="absolute inset-y-0 left-0 w-1/2 rounded-l-md outline-none focus-visible:ring-2 focus-visible:ring-[#f2d789]/65"
                aria-label={`Set rating ${starBase - 0.5}`}
                onMouseEnter={() => setHoverValue(starBase - 0.5)}
                onFocus={() => setHoverValue(starBase - 0.5)}
                onClick={() => setRating(starBase - 0.5)}
              />

              <button
                type="button"
                disabled={disabled}
                className="absolute inset-y-0 right-0 w-1/2 rounded-r-md outline-none focus-visible:ring-2 focus-visible:ring-[#f2d789]/65"
                aria-label={`Set rating ${starBase}`}
                onMouseEnter={() => setHoverValue(starBase)}
                onFocus={() => setHoverValue(starBase)}
                onClick={() => setRating(starBase)}
              />
            </div>
          );
        })}

        <span className="ml-1 min-w-16 text-right text-sm font-semibold text-[#3f5a50]">{formatRatingLabel(preview)}</span>
      </div>
      <p className="text-xs text-zinc-500">Click left half or right half to pick 0.5 steps.</p>
    </div>
  );
}
