"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/initials";

type UserAvatarProps = {
  name: string;
  imageUrl?: string | null;
  size?: "sm" | "default" | "lg";
  className?: string;
};

export function UserAvatar({ name, imageUrl, size = "default", className }: UserAvatarProps) {
  const initials = getInitials(name);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  const shouldShowImage = Boolean(imageUrl) && failedImageUrl !== imageUrl;

  return (
    <Avatar
      size={size === "sm" ? "sm" : size === "lg" ? "lg" : "default"}
      className={cn(
        "overflow-hidden ring-2 ring-[#dcefe8] ring-offset-2 ring-offset-white transition-shadow hover:ring-[#b8e0d4] [&:after]:hidden",
        className
      )}
    >
      {shouldShowImage ? (
        <AvatarImage
          key={imageUrl ?? "avatar"}
          src={imageUrl ?? ""}
          alt={`${name} avatar`}
          className="h-full w-full object-cover object-center"
          onError={() => setFailedImageUrl(imageUrl ?? "")}
        />
      ) : null}
      {!shouldShowImage ? (
        <AvatarFallback
          className="bg-linear-to-br from-[#e8f7f2] to-[#c5e8dc] text-[0.65rem] font-semibold text-[#163c31] sm:text-xs"
          delayMs={0}
        >
          {initials}
        </AvatarFallback>
      ) : null}
    </Avatar>
  );
}
