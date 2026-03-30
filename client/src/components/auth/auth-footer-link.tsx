"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AuthFooterLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
};

export function AuthFooterLink({ href, children, className }: AuthFooterLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "text-sm font-semibold text-[#2f6b59] underline-offset-2 transition-colors hover:text-[#21493d] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d9cd]/80 focus-visible:ring-offset-2 dark:text-[#8dd3bc] dark:hover:text-[#b3e7d5] dark:focus-visible:ring-[#3d6659] dark:focus-visible:ring-offset-[#17221f]",
        className
      )}
    >
      {children}
    </Link>
  );
}
