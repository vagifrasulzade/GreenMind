import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Refined label style shared across auth fields */
export const authFieldLabelClassName =
  "text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5f7f74] dark:text-[#9fb5ad]";

export const premiumInputClassName = cn(
  "h-14 rounded-2xl border-[#cfe3db] bg-[#fbfefd] px-4 text-[15px] text-[#122d25] shadow-[0_1px_0_rgba(26,62,53,0.04)] md:text-[15px] dark:border-[#335048] dark:bg-[#12201c] dark:text-[#edf4f1]",
  "placeholder:text-[#8ca8a0] dark:placeholder:text-[#89a199]",
  "transition-[border-color,box-shadow] duration-200",
  "focus-visible:border-[#7eb5a6] focus-visible:ring-[3px] focus-visible:ring-[#d4ece6]/90 focus-visible:outline-none dark:focus-visible:border-[#4f8f7b] dark:focus-visible:ring-[#1e3b34]/90",
  "aria-invalid:border-[#d76c6c] aria-invalid:focus-visible:border-[#d76c6c] aria-invalid:focus-visible:ring-[#f3d1d1]/80"
);

export type PremiumInputProps = React.ComponentProps<typeof Input>;

export function PremiumInput({ className, ...props }: PremiumInputProps) {
  return <Input className={cn(premiumInputClassName, className)} {...props} />;
}
