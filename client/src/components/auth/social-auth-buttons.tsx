"use client";

import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SocialAuthButtonsProps {
  onGoogle?: () => void;
  onGitHub?: () => void;
}

const socialBtn =
  "relative h-[52px] w-full justify-start gap-3 whitespace-normal rounded-2xl border border-[#cfe3db] bg-linear-to-b from-[#fdfffe] to-[#f2f9f6] px-3.5 text-left text-[13px] font-medium tracking-wide text-[#1b3d33] shadow-[0_1px_0_rgba(255,255,255,0.85)_inset,0_1px_3px_rgba(22,60,49,0.06)] dark:border-[#355249] dark:from-[#1a2a24] dark:to-[#15231f] dark:text-[#e7f2ee] dark:shadow-[0_1px_0_rgba(255,255,255,0.03)_inset,0_8px_18px_rgba(0,0,0,0.35)] " +
  "transition-[border-color,box-shadow,background-color,transform] duration-300 ease-out " +
  "hover:-translate-y-px hover:border-[#aecfc4] hover:from-white hover:to-[#f6fbfa] hover:shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_10px_28px_rgba(22,60,49,0.09)] dark:hover:border-[#4d7d6e] dark:hover:from-[#1f312b] dark:hover:to-[#192a25] dark:hover:shadow-[0_10px_24px_rgba(0,0,0,0.42)] " +
  "active:translate-y-0 active:scale-[0.997] " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8d9cd]/90 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fafcfb] dark:focus-visible:ring-[#477565] dark:focus-visible:ring-offset-[#17221f]";

const iconShell = cn(
  "flex size-10 shrink-0 items-center justify-center rounded-xl",
  "bg-white/85 ring-1 ring-[#dceee8] dark:bg-[#22342e] dark:ring-[#365147]",
  "shadow-[0_1px_0_rgba(255,255,255,1)_inset,0_1px_2px_rgba(19,56,47,0.05)] dark:shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_4px_10px_rgba(0,0,0,0.28)]"
);

export function SocialAuthButtons({ onGoogle, onGitHub }: SocialAuthButtonsProps) {
  const handleGoogle = async () => {
    if (onGoogle) {
      onGoogle();
      return;
    }
    await signIn("google", { callbackUrl: "/" });
  };

  const handleGitHub = async () => {
    if (onGitHub) {
      onGitHub();
      return;
    }
    await signIn("github", { callbackUrl: "/" });
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2 sm:gap-3.5">
      <Button type="button" variant="outline" size="lg" onClick={handleGoogle} className={socialBtn}>
        <span className={iconShell} aria-hidden>
          <FcGoogle className="size-4.5" />
        </span>
        <span className="min-w-0 flex-1 leading-snug">
          <span className="hidden text-[13px] sm:inline">Continue with Google</span>
          <span className="sm:hidden">Google</span>
        </span>
      </Button>

      <Button type="button" variant="outline" size="lg" onClick={handleGitHub} className={socialBtn}>
        <span className={iconShell} aria-hidden>
          <FaGithub className="size-4.5 text-[#1a2620] dark:text-[#edf4f1]" />
        </span>
        <span className="min-w-0 flex-1 leading-snug">
          <span className="hidden text-[13px] sm:inline">Continue with GitHub</span>
          <span className="sm:hidden">GitHub</span>
        </span>
      </Button>
    </div>
  );
}
