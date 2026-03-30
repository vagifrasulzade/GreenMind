"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { localeMeta, locales, type Locale } from "@/i18n/config";
import { useI18n, useScopedI18n } from "@/i18n/provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function FlagIcon({ country, className }: { country: string; className?: string }) {
  return (
    <img
      src={`https://flagcdn.com/w40/${country}.png`}
      alt=""
      aria-hidden
      loading="lazy"
      className={cn("h-4 w-5 rounded-[3px] object-cover", className)}
    />
  );
}

type LanguageSwitcherProps = {
  className?: string;
  showChevron?: boolean;
};

export function LanguageSwitcher({ className, showChevron = false }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useI18n();
  const i18n = useScopedI18n("common");
  const activeLocale = (locales.includes(locale as Locale) ? (locale as Locale) : "en") as Locale;
  const selectedMeta = localeMeta[activeLocale] ?? localeMeta.en;

  const currentPathWithoutLocale = useMemo(() => {
    if (!pathname) return "/";
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length === 0) return "/";
    if (locales.includes(segments[0] as (typeof locales)[number])) {
      segments.shift();
    }
    return `/${segments.join("/")}`.replace(/\/$/, "") || "/";
  }, [pathname]);

  const onChangeLocale = (nextLocale: string) => {
    const query = searchParams.toString();
    const target = `/${nextLocale}${currentPathWithoutLocale === "/" ? "" : currentPathWithoutLocale}${query ? `?${query}` : ""}`;
    document.cookie = `NEXT_LOCALE=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    router.push(target);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5e8e1] bg-white text-xs font-semibold text-[#1b4337] shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition-all hover:bg-[#f7fcfa] hover:shadow-[0_3px_10px_rgba(16,24,40,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bfe2d6] focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-500",
          showChevron && "w-12 gap-1",
          className
        )}
        aria-label={i18n.t("language")}
      >
        <FlagIcon country={selectedMeta.flagCountry} className="h-4 w-5" />
        {showChevron ? <ChevronDown className="size-3 shrink-0 opacity-70" /> : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-44 rounded-2xl border-[#dcebe5] bg-white p-1.5 shadow-[0_12px_24px_rgba(16,24,40,0.12)] dark:border-zinc-700 dark:bg-zinc-900"
      >
        {locales.map((item) => {
          const meta = localeMeta[item as Locale];
          const selected = item === activeLocale;

          return (
            <DropdownMenuItem
              key={item}
              onClick={() => onChangeLocale(item)}
              className="flex cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-sm outline-none data-highlighted:bg-[#f3faf7] dark:data-highlighted:bg-zinc-800"
              aria-label={meta.nativeLabel}
            >
              <span className="inline-flex items-center gap-2.5">
                <FlagIcon country={meta.flagCountry} className="h-4 w-5" />
                <span className="font-medium text-[#21463a] dark:text-zinc-100">{meta.nativeLabel}</span>
                <span className="text-[11px] font-semibold text-[#6c8d82] dark:text-zinc-400">{meta.code}</span>
              </span>
              {selected ? <Check className="size-4 text-[#1f6b57] dark:text-emerald-400" /> : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
