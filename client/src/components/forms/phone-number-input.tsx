"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { authFieldLabelClassName } from "@/components/auth/premium-input";
import { CountryFlagIcon } from "@/components/forms/country-flag-icon";
import { cn } from "@/lib/utils";
import { countries, Country, DEFAULT_COUNTRY } from "@/data/countries";

interface PhoneNumberInputProps {
  label?: string;
  countryCode: string;
  phoneNumber: string;
  onCountryChange: (country: Country) => void;
  onPhoneChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  compact?: boolean;
  /** When using shadcn/react-hook-form labels outside, hide the internal label row. */
  showLabel?: boolean;
}

export function PhoneNumberInput({
  label = "Phone Number",
  countryCode,
  phoneNumber,
  onCountryChange,
  onPhoneChange,
  placeholder = "50 123 45 67",
  invalid = false,
  compact = false,
  showLabel = true
}: PhoneNumberInputProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectedCountry = useMemo(() => countries.find((country) => country.code === countryCode) || DEFAULT_COUNTRY, [countryCode]);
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
        compact ? (showLabel ? "space-y-1.5" : "space-y-0") : showLabel ? "space-y-2" : "space-y-0"
      )}
    >
      {showLabel ? <label className={cn("block", authFieldLabelClassName)}>{label}</label> : null}

      <div
        className={cn(
          "relative flex overflow-visible border border-[#cfe3db] bg-[#fbfefd] shadow-[0_1px_0_rgba(26,62,53,0.04)] focus-within:border-[#7eb5a6] focus-within:ring-[3px] focus-within:ring-[#d4ece6]/90 dark:border-[#335048] dark:bg-[#12201c] dark:focus-within:border-[#4f8f7b] dark:focus-within:ring-[#1e3b34]/90",
          compact ? "h-12 rounded-xl" : "h-14 rounded-2xl",
          invalid && "border-[#d76c6c] focus-within:border-[#d76c6c] focus-within:ring-[#f3d1d1]"
        )}
      >
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="flex h-full min-w-36 items-center gap-2 border-r border-[#d6e8e3] px-3 text-sm text-[#17352d] dark:border-[#335048] dark:text-[#e7f2ee]"
            aria-label="Choose dialing country"
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <CountryFlagIcon countryCode={selectedCountry.code} countryName={selectedCountry.name} />
            <span className="font-semibold">{selectedCountry.dialCode}</span>
            <ChevronDown className={cn("ml-auto h-4 w-4 text-[#6c8b82] transition-transform dark:text-[#9fb5ad]", open && "rotate-180")} />
          </button>

          <AnimatePresence>
            {open ? (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="absolute left-0 z-50 mt-2 w-80 rounded-2xl border border-[#d6e8e3] bg-white p-2 shadow-[0_20px_40px_rgba(12,36,30,0.16)] dark:border-[#2e463f] dark:bg-[#172723] dark:shadow-[0_24px_42px_rgba(0,0,0,0.45)]"
              >
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78958c] dark:text-[#98b2a9]" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by country or code"
                    className="h-10 w-full rounded-xl border border-[#dcece7] bg-[#f9fdfb] pl-9 pr-3 text-sm text-[#153229] outline-none placeholder:text-[#8ca8a0] focus:border-[#8ab7ac] focus:ring-2 focus:ring-[#d4ece6] dark:border-[#355248] dark:bg-[#10201b] dark:text-[#ebf3f0] dark:placeholder:text-[#8ca39b] dark:focus:border-[#4f8f7b] dark:focus:ring-[#1e3b34]"
                  />
                </div>

                <ul className="max-h-64 space-y-1 overflow-y-auto pr-1" role="listbox" aria-label="Dialing code options">
                  {filtered.map((country) => {
                    const selected = selectedCountry.code === country.code;
                    return (
                      <li key={`phone-${country.code}`}>
                        <button
                          type="button"
                          onClick={() => {
                            onCountryChange(country);
                            setOpen(false);
                            setQuery("");
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors",
                            selected
                              ? "bg-[#e8f5f1] text-[#17352d] dark:bg-[#234136] dark:text-[#eaf4f1]"
                              : "text-[#2e4d43] hover:bg-[#f3fbf8] dark:text-[#c9d9d4] dark:hover:bg-[#20362f]"
                          )}
                          role="option"
                          aria-selected={selected}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <CountryFlagIcon countryCode={country.code} countryName={country.name} />
                            <span className="font-medium">{country.dialCode}</span>
                            <span className="truncate text-[#4b6f64] dark:text-[#9bb4ac]">{country.name}</span>
                          </span>
                          {selected ? <Check className="h-4 w-4 text-[#2d6a58] dark:text-[#8fd3bc]" /> : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <input
          type="tel"
          inputMode="tel"
          value={phoneNumber}
          onChange={(event) => onPhoneChange(event.target.value)}
          placeholder={placeholder}
          className={cn(
            "h-full w-full bg-transparent text-[#16352c] outline-none placeholder:text-[#8ca8a0] dark:text-[#eaf3f0] dark:placeholder:text-[#8ca39b]",
            compact ? "rounded-r-xl px-3 text-[14px]" : "rounded-r-2xl px-4 text-[15px]"
          )}
          aria-label="Phone number"
        />
      </div>
    </div>
  );
}
