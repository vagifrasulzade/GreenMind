import { cn } from "@/lib/utils";

type CountryFlagIconProps = {
  countryCode: string;
  countryName: string;
  className?: string;
};

function getFlagUrl(code: string): string {
  return `https://flagcdn.com/w40/${code.toLowerCase()}.png`;
}

export function CountryFlagIcon({ countryCode, countryName, className }: CountryFlagIconProps) {
  return (
    <span
      className={cn(
        "inline-flex h-4.5 w-6.5 items-center justify-center overflow-hidden rounded-xs bg-[#f4fbf8] shadow-[0_0_0_1px_rgba(0,0,0,0.06)]",
        className
      )}
      aria-hidden
    >
      <img
        src={getFlagUrl(countryCode)}
        alt={`${countryName} flag`}
        width={26}
        height={18}
        className="h-4.5 w-6.5 object-cover"
      />
    </span>
  );
}
