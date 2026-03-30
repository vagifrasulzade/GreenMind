"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CheckoutStep } from "@/features/checkout/types";
import { useScopedI18n } from "@/i18n/provider";

export function CheckoutStepper({ currentStep }: { currentStep: CheckoutStep }) {
  const t = useScopedI18n("checkout");
  const steps: Array<{ step: CheckoutStep; title: string; subtitle: string }> = [
    { step: 1, title: t.t("steps.contact.title"), subtitle: t.t("steps.contact.subtitle") },
    { step: 2, title: t.t("steps.shipping.title"), subtitle: t.t("steps.shipping.subtitle") },
    { step: 3, title: t.t("steps.billing.title"), subtitle: t.t("steps.billing.subtitle") },
    { step: 4, title: t.t("steps.payment.title"), subtitle: t.t("steps.payment.subtitle") },
    { step: 5, title: t.t("steps.review.title"), subtitle: t.t("steps.review.subtitle") },
  ];

  return (
    <ol className="space-y-4" aria-label={t.t("stepsAriaLabel")}>
      {steps.map((s) => {
        const status = s.step < currentStep ? "done" : s.step === currentStep ? "active" : "upcoming";
        return (
          <li key={s.step} className="flex items-start gap-3">
            <div
              className={cn(
                "mt-0.5 flex size-9 items-center justify-center rounded-full border bg-white shadow-sm",
                status === "done" && "border-[#d4ece6] bg-[#f0faf6] text-[#047857]",
                status === "active" && "border-[#7eb5a6] bg-white text-[#047857] ring-4 ring-[#d4ece6]/70",
                status === "upcoming" && "border-[#e8f2ee] text-[#9bb5aa]"
              )}
            >
              {status === "done" ? (
                <Check className="size-4" />
              ) : (
                <span className="text-sm font-bold">{s.step}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className={cn("text-sm font-semibold", status === "upcoming" && "text-[#7ea296]")}>{s.title}</p>
              <p className={cn("text-xs", status === "active" ? "text-[#5f7f74]" : "text-[#8aa096]")}>{s.subtitle}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

