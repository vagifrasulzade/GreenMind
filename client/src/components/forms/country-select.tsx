"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { authFieldLabelClassName } from "@/components/auth/premium-input";
import { CountryFlagIcon } from "@/components/forms/country-flag-icon";
import { cn } from "@/lib/utils";
import { countries, Country, DEFAULT_COUNTRY } from "@/data/countries";

interface CountrySelectProps {
  label?: string;
  value?: string;
  onChange: (country: Country) => void;
  className?: string;
  invalid?: boolean;
  /** Slightly shorter control for dense auth layouts */
  compact?: boolean;
  /** When using shadcn/react-hook-form labels outside, hide the internal label row. */
  showLabel?: boolean;
}

export function CountrySelect({
  label = "Country",
  value,
  onChange,
  className,
  invalid = false,
  compact = false,
  showLabel = true
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectedCountry = useMemo(() => countries.find((country) => country.code === value) || DEFAULT_COUNTRY, [value]);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return countries;
    return countries.filter((country) => {
      return (
        country.name.toLowerCase().includes(term) ||
        country.code.toLowerCase().includes(term) ||
        country.dialCode.toLowerCase().includes(term)
      );
    });
  }, [query]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener("mousedown", onClickOutside);
    return () => window.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div
      ref={rootRef}
      className={cn(
        compact ? (showLabel ? "space-y-1.5" : "space-y-0") : showLabel ? "space-y-2" : "space-y-0",
        className
      )}
    >
      {showLabel ? <label className={cn("block", authFieldLabelClassName)}>{label}</label> : null}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            "flex w-full items-center justify-between border border-[#cfe3db] bg-[#fbfefd] text-left text-sm text-[#17352d] shadow-[0_1px_0_rgba(26,62,53,0.04)] transition-all hover:border-[#c5ded6] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#d4ece6]/90",
            compact ? "h-12 rounded-xl px-3.5" : "h-14 rounded-2xl px-4",
            invalid && "border-[#d76c6c] focus-visible:ring-[#f3d1d1]"
          )}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          <span className="flex min-w-0 items-center gap-2">
            <CountryFlagIcon countryCode={selectedCountry.code} countryName={selectedCountry.name} />
            <span className="truncate font-medium">{selectedCountry.name}</span>
            <span className="text-[#6e8b82]">({selectedCountry.code})</span>
          </span>
          <ChevronDown className={cn("h-4 w-4 text-[#68887f] transition-transform", open && "rotate-180")} />
        </button>

        <AnimatePresence>
          {open ? (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="absolute z-50 mt-2 w-full rounded-2xl border border-[#d6e8e3] bg-white p-2 shadow-[0_20px_40px_rgba(12,36,30,0.16)]"
            >
              <div className="relative mb-2">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78958c]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search country"
                  className="h-10 w-full rounded-xl border border-[#dcece7] bg-[#f9fdfb] pl-9 pr-3 text-sm text-[#153229] outline-none placeholder:text-[#8ca8a0] focus:border-[#8ab7ac] focus:ring-2 focus:ring-[#d4ece6]"
                />
              </div>

              <ul className="max-h-64 space-y-1 overflow-y-auto pr-1" role="listbox" aria-label="Country options">
                {filtered.map((country) => {
                  const selected = selectedCountry.code === country.code;
                  return (
                    <li key={country.code}>
                      <button
                        type="button"
                        onClick={() => {
                          onChange(country);
                          setOpen(false);
                          setQuery("");
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors",
                          selected ? "bg-[#e8f5f1] text-[#17352d]" : "text-[#2e4d43] hover:bg-[#f3fbf8]"
                        )}
                        role="option"
                        aria-selected={selected}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <CountryFlagIcon countryCode={country.code} countryName={country.name} />
                          <span className="truncate">{country.name}</span>
                          <span className="text-xs text-[#6d8a82]">{country.dialCode}</span>
                        </span>
                        {selected ? <Check className="h-4 w-4 text-[#2d6a58]" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
