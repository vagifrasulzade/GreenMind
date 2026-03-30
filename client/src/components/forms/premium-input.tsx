import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface PremiumInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export const PremiumInput = React.forwardRef<HTMLInputElement, PremiumInputProps>(
  ({ label, hint, error, id, className, containerClassName, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className={cn("space-y-2", containerClassName)}>
        <label htmlFor={inputId} className="block text-sm font-semibold text-[#294a40]">
          {label}
        </label>
        <Input
          ref={ref}
          id={inputId}
          className={cn(
            "h-12 rounded-xl border-[#d6e8e3] bg-[#fbfefd] text-[15px] text-[#122d25] placeholder:text-[#8ca8a0]",
            "focus:border-[#8ab7ac] focus:ring-[#d4ece6]",
            error && "border-[#d76c6c] focus:border-[#d76c6c] focus:ring-[#f3d1d1]",
            className
          )}
          {...props}
        />
        {error ? <p className="text-xs text-[#c24d4d]">{error}</p> : null}
        {!error && hint ? <p className="text-xs text-[#6c8980]">{hint}</p> : null}
      </div>
    );
  }
);

PremiumInput.displayName = "PremiumInput";
