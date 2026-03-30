import { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AuthCardProps {
  children: ReactNode;
  className?: string;
}

export function AuthCard({ children, className }: AuthCardProps) {
  return (
    <Card
      className={cn(
        "w-full rounded-3xl border border-[#d0e7df] bg-white/92 p-7 shadow-[0_32px_64px_rgba(15,46,37,0.1)] backdrop-blur-md dark:border-[#2b3a35] dark:bg-[#17221f]/92 dark:shadow-[0_28px_60px_rgba(0,0,0,0.38)] sm:p-8 lg:p-9",
        className
      )}
    >
      {children}
    </Card>
  );
}
