"use client";

import { cn } from "@/lib/utils";

type AccountSectionHeaderProps = {
  title: string;
  description?: string;
  className?: string;
};

export function AccountSectionHeader({ title, description, className }: AccountSectionHeaderProps) {
  return (
    <div className={cn("space-y-1", className)}>
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-[#163c31] dark:text-zinc-100">{title}</h1>
      {description ? <p className="max-w-2xl text-sm leading-relaxed text-[#56756c] dark:text-zinc-300">{description}</p> : null}
    </div>
  );
}
