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

  const totalSteps = steps.length;

  return (
    <div className="rounded-[2rem] border border-[#dbe8e1] bg-[#f6f8f4] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between border-b border-[#d9e3dd] pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5b7a6e]">Progress</p>
          <p className="text-[1.15rem] font-semibold text-[#1f3f33]">Checkout Journey</p>
        </div>
        <div className="rounded-full border border-[#cfddd5] bg-[#edf4ef] px-3 py-1 text-sm font-semibold text-[#2a5b48]">
          {currentStep}/{totalSteps}
        </div>
      </div>

      <ol className="grid gap-2.5 md:grid-cols-5" aria-label={t.t("stepsAriaLabel")}>
        {steps.map((s) => {
          const status = s.step < currentStep ? "done" : s.step === currentStep ? "active" : "upcoming";
          return (
            <li
              key={s.step}
              className={cn(
                "rounded-3xl border px-3 py-3",
                status === "done" && "border-[#c8ddd2] bg-[#eaf3ed]",
                status === "active" && "border-[#9abfad] bg-[#eef5f0]",
                status === "upcoming" && "border-[#dbe4df] bg-[#f4f7f5]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                    status === "done" && "border-[#a5c6b6] bg-[#dff0e8] text-[#1f5a45]",
                    status === "active" && "border-[#2f6b54] bg-white text-[#1f5a45]",
                    status === "upcoming" && "border-[#cbd8d1] bg-[#f9fbfa] text-[#89a095]"
                  )}
                >
                  {status === "done" ? <Check className="size-4" /> : <span>{s.step}</span>}
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                    status === "done" && "bg-[#dff0e8] text-[#1f5a45]",
                    status === "active" && "bg-[#d8e9df] text-[#1f5a45]",
                    status === "upcoming" && "bg-[#ebefec] text-[#7e9489]"
                  )}
                >
                  {status === "done" ? "Done" : status === "active" ? "Now" : "Next"}
                </span>
              </div>

              <p className={cn("mt-2 truncate text-[1rem] font-semibold", status === "upcoming" ? "text-[#7a8f84]" : "text-[#1f3f33]")}>{s.title}</p>
              <p className={cn("text-sm leading-snug", status === "upcoming" ? "text-[#8ca093]" : "text-[#587568]")}>{s.subtitle}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

