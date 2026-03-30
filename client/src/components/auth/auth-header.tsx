import { cn } from "@/lib/utils";

interface AuthHeaderProps {
  title: string;
  subtitle: string;
  /** Small caps brand line above the title */
  showBrand?: boolean;
  brandText?: string;
  /** Tighter typography + spacing for long forms (e.g. register) */
  compact?: boolean;
}

export function AuthHeader({
  title,
  subtitle,
  showBrand = true,
  brandText = "GREENMIND",
  compact = false
}: AuthHeaderProps) {
  return (
    <header className={cn("text-center sm:text-left", compact ? "space-y-2" : "space-y-4")}>
      {showBrand ? (
        <p
          className={cn(
            "font-semibold uppercase tracking-[0.2em] text-[#4f7a6c] dark:text-[#89b8aa]",
            compact ? "text-[10px]" : "text-[11px]"
          )}
        >
          {brandText}
        </p>
      ) : null}
      <div className={cn(compact ? "space-y-2" : "space-y-3")}>
        <h1
          className={cn(
            "font-heading font-semibold tracking-tight text-[#13382f] dark:text-[#f2f8f5]",
            compact
              ? "text-[1.625rem] leading-tight sm:text-[1.875rem]"
              : "text-[2rem] leading-[1.15] sm:text-[2.25rem]"
          )}
        >
          {title}
        </h1>
        <p
          className={cn(
            "max-w-md text-[#5a726a] dark:text-[#b4c7c0]",
            compact ? "text-[14px] leading-snug" : "text-[15px] leading-relaxed"
          )}
        >
          {subtitle}
        </p>
      </div>
    </header>
  );
}
