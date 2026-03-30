"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type QuickActionCardProps = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  index?: number;
};

export function QuickActionCard({ href, title, description, icon: Icon, index = 0 }: QuickActionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.08 + index * 0.04, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={href}
        className={cn(
          "group flex h-full flex-col rounded-2xl border border-[#e8f2ee] bg-white p-5 shadow-sm transition-all",
          "hover:-translate-y-0.5 hover:border-[#c5e8dc] hover:shadow-lg hover:shadow-[#163c31]/[0.06]"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-[#f0faf6] text-[#163c31] transition-colors group-hover:bg-[#e3f4ed]">
            <Icon className="size-5" strokeWidth={1.8} />
          </span>
          <ArrowUpRight className="size-4 shrink-0 text-[#a8c9be] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2d6b58]" />
        </div>
        <h3 className="mt-4 font-semibold text-[#163c31]">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6b9084]">{description}</p>
      </Link>
    </motion.div>
  );
}
