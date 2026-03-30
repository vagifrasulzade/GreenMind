"use client";

import * as React from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export type CountryOption = {
  iso2: string;
  name: string;
  dialCode: string;
  flag: string;
};

export const COUNTRIES: CountryOption[] = [
  { iso2: "az", name: "Azerbaijan", dialCode: "+994", flag: "🇦🇿" },
  { iso2: "tr", name: "Turkiye", dialCode: "+90", flag: "🇹🇷" },
  { iso2: "us", name: "United States", dialCode: "+1", flag: "🇺🇸" },
  { iso2: "gb", name: "United Kingdom", dialCode: "+44", flag: "🇬🇧" },
  { iso2: "fr", name: "France", dialCode: "+33", flag: "🇫🇷" },
  { iso2: "de", name: "Germany", dialCode: "+49", flag: "🇩🇪" },
  { iso2: "it", name: "Italy", dialCode: "+39", flag: "🇮🇹" },
  { iso2: "es", name: "Spain", dialCode: "+34", flag: "🇪🇸" },
  { iso2: "nl", name: "Netherlands", dialCode: "+31", flag: "🇳🇱" },
  { iso2: "be", name: "Belgium", dialCode: "+32", flag: "🇧🇪" },
  { iso2: "ch", name: "Switzerland", dialCode: "+41", flag: "🇨🇭" },
  { iso2: "se", name: "Sweden", dialCode: "+46", flag: "🇸🇪" },
  { iso2: "no", name: "Norway", dialCode: "+47", flag: "🇳🇴" },
  { iso2: "dk", name: "Denmark", dialCode: "+45", flag: "🇩🇰" },
  { iso2: "fi", name: "Finland", dialCode: "+358", flag: "🇫🇮" },
  { iso2: "pl", name: "Poland", dialCode: "+48", flag: "🇵🇱" },
  { iso2: "gr", name: "Greece", dialCode: "+30", flag: "🇬🇷" },
  { iso2: "hu", name: "Hungary", dialCode: "+36", flag: "🇭🇺" },
  { iso2: "pt", name: "Portugal", dialCode: "+351", flag: "🇵🇹" },
  { iso2: "ie", name: "Ireland", dialCode: "+353", flag: "🇮🇪" },
  { iso2: "ca", name: "Canada", dialCode: "+1", flag: "🇨🇦" },
  { iso2: "au", name: "Australia", dialCode: "+61", flag: "🇦🇺" },
  { iso2: "ae", name: "United Arab Emirates", dialCode: "+971", flag: "🇦🇪" },
  { iso2: "sa", name: "Saudi Arabia", dialCode: "+966", flag: "🇸🇦" },
  { iso2: "qa", name: "Qatar", dialCode: "+974", flag: "🇶🇦" },
  { iso2: "in", name: "India", dialCode: "+91", flag: "🇮🇳" },
  { iso2: "pk", name: "Pakistan", dialCode: "+92", flag: "🇵🇰" },
  { iso2: "kz", name: "Kazakhstan", dialCode: "+7", flag: "🇰🇿" },
  { iso2: "ua", name: "Ukraine", dialCode: "+380", flag: "🇺🇦" },
  { iso2: "ru", name: "Russia", dialCode: "+7", flag: "🇷🇺" },
];

type PhoneNumberInputProps = {
  id?: string;
  name?: string;
  phoneNumber: string;
  onPhoneNumberChange: (value: string) => void;
  selectedCountry?: string;
  onSelectedCountryChange?: (countryIso2: string) => void;
  placeholder?: string;
  selectCountryLabel?: string;
  searchPlaceholder?: string;
  countryListLabel?: string;
  noCountriesText?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

function getDefaultCountry(iso2?: string) {
  return COUNTRIES.find((item) => item.iso2 === iso2?.toLowerCase()) ?? COUNTRIES[0];
}

function getFlagUrl(iso2: string) {
  return `https://flagcdn.com/24x18/${iso2.toLowerCase()}.png`;
}

export default function PhoneNumberInput({
  id,
  name,
  phoneNumber,
  onPhoneNumberChange,
  selectedCountry = "az",
  onSelectedCountryChange,
  placeholder = "50 123 45 67",
  selectCountryLabel = "Select country",
  searchPlaceholder = "Search country or code",
  countryListLabel = "Country list",
  noCountriesText = "No countries found.",
  required,
  disabled,
  className,
}: PhoneNumberInputProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);

  const currentCountry = React.useMemo(() => getDefaultCountry(selectedCountry), [selectedCountry]);

  const filteredCountries = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return COUNTRIES;

    return COUNTRIES.filter((item) => {
      return (
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.dialCode.includes(normalizedQuery) ||
        item.iso2.includes(normalizedQuery)
      );
    });
  }, [query]);

  React.useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
  }, [open, query]);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectCountry = React.useCallback(
    (countryIso2: string) => {
      onSelectedCountryChange?.(countryIso2);
      setOpen(false);
      setQuery("");
    },
    [onSelectedCountryChange]
  );

  const onCountryTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen(true);
      return;
    }
  };

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, Math.max(filteredCountries.length - 1, 0)));
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    }

    if (event.key === "Enter" && filteredCountries[activeIndex]) {
      event.preventDefault();
      selectCountry(filteredCountries[activeIndex].iso2);
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className={cn("relative", className)}>
      <div className="flex items-center gap-2 rounded-2xl border border-[#D8EAE5] bg-white p-1 shadow-[0_8px_22px_rgba(17,17,17,0.05)] transition-all focus-within:border-[#9ec8be] focus-within:ring-2 focus-within:ring-[#CFE5E0]">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={onCountryTriggerKeyDown}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={selectCountryLabel}
          disabled={disabled}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-medium text-[#1f1f1f] transition-colors hover:bg-[#F2FAF7] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <img
            src={getFlagUrl(currentCountry.iso2)}
            alt={`${currentCountry.name} flag`}
            className="h-3.5 w-5 rounded-xs object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
            loading="lazy"
          />
          <span className="font-semibold">{currentCountry.dialCode}</span>
          <ChevronDown className={cn("h-4 w-4 text-gray-500 transition-transform", open && "rotate-180")} />
        </button>

        <div className="h-6 w-px bg-[#E4EFEC]" />

        <Input
          id={id}
          name={name}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={phoneNumber}
          onChange={(event) => onPhoneNumberChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className="h-10 border-0 bg-transparent px-2 py-0 shadow-none ring-0 focus:border-0 focus:ring-0"
        />
      </div>

      {open && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-[#D8EAE5] bg-white shadow-[0_20px_40px_rgba(17,17,17,0.12)]">
          <div className="border-b border-[#EDF3F1] p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onSearchKeyDown}
                placeholder={searchPlaceholder}
                className="h-10 w-full rounded-xl border border-[#D8EAE5] bg-white py-2 pl-9 pr-3 text-sm outline-none transition-colors focus:border-[#9ec8be]"
              />
            </div>
          </div>

          <ul role="listbox" aria-label={countryListLabel} className="max-h-72 scroll-smooth overflow-y-auto p-2">
            {filteredCountries.length === 0 ? (
              <li className="rounded-xl px-3 py-2 text-sm text-gray-500">{noCountriesText}</li>
            ) : (
              filteredCountries.map((item, index) => {
                const isSelected = item.iso2 === currentCountry.iso2;
                const isActive = index === activeIndex;

                return (
                  <li key={item.iso2}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectCountry(item.iso2)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                        isActive ? "bg-[#F2FAF7]" : "bg-white",
                        "hover:bg-[#F2FAF7]"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <img
                          src={getFlagUrl(item.iso2)}
                          alt={`${item.name} flag`}
                          className="h-3.5 w-5 rounded-xs object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
                          loading="lazy"
                        />
                        <span className="font-semibold text-[#1f1f1f]">{item.dialCode}</span>
                        <span className="truncate text-gray-600">{item.name}</span>
                      </span>
                      {isSelected && <Check className="h-4 w-4 text-[#3A7F6D]" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
