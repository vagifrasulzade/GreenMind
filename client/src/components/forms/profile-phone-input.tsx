"use client";

import { PhoneNumberInput } from "@/components/forms/phone-number-input";
import { countries, DEFAULT_COUNTRY, type Country } from "@/data/countries";

type ProfilePhoneInputProps = {
  countryName: string;
  phoneNumber: string;
  invalid?: boolean;
  placeholder?: string;
  onPhoneChange: (value: string) => void;
  onCountryNameChange: (value: string) => void;
};

function resolveCountryCode(countryName: string): string {
  const v = (countryName || "").trim();
  if (!v) return DEFAULT_COUNTRY.code;

  const byCode = countries.find((c) => c.code === v);
  if (byCode) return byCode.code;

  const byName = countries.find((c) => c.name.toLowerCase() === v.toLowerCase());
  return (byName ?? DEFAULT_COUNTRY).code;
}

export function ProfilePhoneInput({
  countryName,
  phoneNumber,
  invalid = false,
  placeholder = "7058688888",
  onPhoneChange,
  onCountryNameChange,
}: ProfilePhoneInputProps) {
  const countryCode = resolveCountryCode(countryName);

  return (
    <PhoneNumberInput
      label="Phone Number"
      showLabel={false}
      countryCode={countryCode}
      phoneNumber={phoneNumber}
      invalid={invalid}
      placeholder={placeholder}
      onPhoneChange={onPhoneChange}
      onCountryChange={(country: Country) => onCountryNameChange(country.name)}
    />
  );
}

