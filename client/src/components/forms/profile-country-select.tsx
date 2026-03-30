"use client";

import { CountrySelect } from "@/components/forms/country-select";
import { countries, DEFAULT_COUNTRY } from "@/data/countries";

type ProfileCountrySelectProps = {
  value: string;
  invalid?: boolean;
  onChange: (value: string) => void;
};

function resolveCountryCode(countryName: string): string {
  const v = (countryName || "").trim();
  if (!v) return DEFAULT_COUNTRY.code;

  const byCode = countries.find((c) => c.code === v);
  if (byCode) return byCode.code;

  const byName = countries.find((c) => c.name.toLowerCase() === v.toLowerCase());
  return (byName ?? DEFAULT_COUNTRY).code;
}

export function ProfileCountrySelect({ value, invalid = false, onChange }: ProfileCountrySelectProps) {
  const countryCode = resolveCountryCode(value);

  return (
    <CountrySelect
      label="Country"
      showLabel={false}
      value={countryCode}
      invalid={invalid}
      onChange={(country) => onChange(country.name)}
    />
  );
}

