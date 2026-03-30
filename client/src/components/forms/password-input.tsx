"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { premiumInputClassName } from "@/components/auth/premium-input";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  error?: string;
}

export function PasswordInput({ label, id, className, error, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const inputId = id || props.name;

  const inputControl = (
    <div className="relative">
      <Input
        id={inputId}
        type={visible ? "text" : "password"}
        className={cn(
          premiumInputClassName,
          "pr-12",
          error && "border-[#d76c6c] focus-visible:border-[#d76c6c] focus-visible:ring-[#f3d1d1]",
          className
        )}
        {...props}
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible((prev) => !prev)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#7a968c] transition-colors hover:bg-[#edf7f3] hover:text-[#2e5e51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cae5dd] dark:text-[#a8beb6] dark:hover:bg-[#21332d] dark:hover:text-[#ddede8] dark:focus-visible:ring-[#365a4f]"
      >
        {visible ? <EyeOff className="h-4.5 w-4.5" aria-hidden="true" /> : <Eye className="h-4.5 w-4.5" aria-hidden="true" />}
      </button>
    </div>
  );

  if (!label) {
    return inputControl;
  }

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-[#294a40] dark:text-[#cfe0da]">
        {label}
      </label>
      {inputControl}
      {error ? <p className="text-xs text-[#c24d4d]">{error}</p> : null}
    </div>
  );
}
