"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type AuthVisualVariant = "login" | "register";

type CollageImage = {
  src: string;
  alt: string;
  className: string;
  delay: number;
};

const loginCollage: CollageImage[] = [
  {
    src: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=720&q=80",
    alt: "Lush tropical foliage in warm natural light",
    className:
      "left-[6%] top-[8%] z-[3] h-1/2 w-7/12 -rotate-[2deg] shadow-[0_28px_50px_rgba(19,56,47,0.22)]",
    delay: 0.05
  },
  {
    src: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=640&q=80",
    alt: "Curated indoor plant styling",
    className:
      "right-[4%] top-[18%] z-[2] h-2/5 w-1/2 rotate-[3deg] shadow-[0_22px_44px_rgba(19,56,47,0.18)]",
    delay: 0.12
  },
  {
    src: "https://images.unsplash.com/photo-1520412099551-62b6bafeb5bb?auto=format&fit=crop&w=560&q=80",
    alt: "Monstera in a ceramic pot",
    className:
      "bottom-[14%] left-[18%] z-[4] h-2/5 w-1/2 rotate-[1deg] shadow-[0_20px_40px_rgba(19,56,47,0.2)]",
    delay: 0.18
  },
  {
    src: "https://images.unsplash.com/photo-1459156212019-c9503e6c65de?auto=format&fit=crop&w=480&q=80",
    alt: "Minimal plant corner with decor",
    className: "bottom-[22%] right-[12%] z-[1] h-1/3 w-2/5 -rotate-[4deg] opacity-95 shadow-[0_16px_32px_rgba(19,56,47,0.15)]",
    delay: 0.08
  }
];

const registerCollage: CollageImage[] = [
  {
    src: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=720&q=80",
    alt: "Sunlit room with potted plants",
    className:
      "left-[8%] top-[10%] z-[2] h-1/2 w-1/2 rotate-[2deg] shadow-[0_26px_48px_rgba(19,56,47,0.2)]",
    delay: 0.06
  },
  {
    src: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=640&q=80",
    alt: "Succulents in premium planters",
    className:
      "right-[6%] top-[12%] z-[3] h-2/5 w-1/2 -rotate-[3deg] shadow-[0_22px_42px_rgba(19,56,47,0.18)]",
    delay: 0.14
  },
  {
    src: "https://images.unsplash.com/photo-1545241044-7c0f0bb11b09?auto=format&fit=crop&w=560&q=80",
    alt: "Botanical texture and leaves",
    className:
      "bottom-[12%] left-[10%] z-[4] h-1/3 w-1/2 rotate-[1.5deg] shadow-[0_20px_38px_rgba(19,56,47,0.19)]",
    delay: 0.2
  },
  {
    src: "https://images.unsplash.com/photo-1483794349583-0c4162a8d1a0?auto=format&fit=crop&w=480&q=80",
    alt: "Cozy interior with greenery",
    className:
      "bottom-[20%] right-[14%] z-[1] h-1/3 w-2/5 -rotate-[2.5deg] shadow-[0_16px_30px_rgba(19,56,47,0.14)]",
    delay: 0.1
  }
];

export interface AuthVisualPanelProps {
  variant?: AuthVisualVariant;
  quote: string;
  tagline?: string;
  /** Shorter on desktop so register split view matches the form card (login keeps tall art). */
  compactHeight?: boolean;
}

export function AuthVisualPanel({ variant = "login", quote, tagline, compactHeight = false }: AuthVisualPanelProps) {
  const layers = variant === "register" ? registerCollage : loginCollage;
  const defaultTagline =
    variant === "register"
      ? "Bring nature closer to your everyday space."
      : "Curated plants for calm, beautiful living.";

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#d0e7df] bg-linear-to-br from-[#e8f5f0] via-[#eef8f4] to-[#dfece6] shadow-[0_32px_64px_rgba(22,60,49,0.12)] dark:border-[#2b3a35] dark:from-[#1a2b25] dark:via-[#172622] dark:to-[#12201c] dark:shadow-[0_28px_58px_rgba(0,0,0,0.45)] lg:rounded-3xl">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,255,255,0.5),transparent_55%),radial-gradient(ellipse_at_80%_70%,rgba(207,229,220,0.55),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_30%_20%,rgba(126,181,166,0.22),transparent_58%),radial-gradient(ellipse_at_80%_70%,rgba(34,197,94,0.14),transparent_52%)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 top-1/4 h-56 w-56 rounded-full bg-[#c8e8dd]/40 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-12 -left-8 h-48 w-48 rounded-full bg-[#dff2ec]/50 blur-3xl"
      />

      <div
        className={cn(
          "relative w-full",
          compactHeight
            ? "aspect-5/4 min-h-50 sm:min-h-60 lg:aspect-auto lg:min-h-[min(56dvh,480px)]"
            : "aspect-4/3 min-h-60 sm:aspect-5/4 sm:min-h-70 lg:aspect-auto lg:min-h-[min(640px,calc(100vh-11rem))]"
        )}
      >
        {layers.map((item, index) => (
          <motion.div
            key={`${variant}-${index}`}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: item.delay, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "absolute overflow-hidden rounded-2xl border border-white/70 bg-white/30 ring-1 ring-white/50 dark:border-white/15 dark:bg-white/5 dark:ring-white/10",
              item.className
            )}
          >
            <div className="relative h-full w-full">
              <Image src={item.src} alt={item.alt} fill className="object-cover" sizes="(max-width: 1024px) 90vw, 40vw" />
            </div>
          </motion.div>
        ))}

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="absolute bottom-5 left-5 right-5 z-6 sm:left-6 sm:right-6 sm:bottom-6 lg:bottom-8 lg:left-8 lg:right-8"
        >
          <div className="rounded-2xl border border-white/45 bg-white/55 px-5 py-4 shadow-[0_12px_32px_rgba(19,56,47,0.12)] backdrop-blur-md dark:border-white/15 dark:bg-[#12201c]/75 dark:shadow-[0_12px_28px_rgba(0,0,0,0.42)] sm:px-6 sm:py-5">
            <p className="font-heading text-sm font-semibold leading-snug tracking-tight text-[#14392f] dark:text-[#ebf4f1] sm:text-[15px]">
              &ldquo;{quote}&rdquo;
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.12em] text-[#4f7a6c] dark:text-[#9db7ae]">
              {tagline ?? defaultTagline}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
