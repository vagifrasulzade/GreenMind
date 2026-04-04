"use client";

import { useMemo, useState } from "react";
import { CreditCard, Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { CheckoutPaymentSelection, NewCardDraft } from "@/features/checkout/types";
import type { SavedCard } from "@/features/payments/cards/types";
import { createCardApi } from "@/features/payments/cards/api";
import { isValidCardNumberLength } from "@/lib/validations/payment-card";
import { EXPIRY_MONTHS, getExpiryYearOptions } from "@/lib/payment-expiry-options";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useScopedI18n } from "@/i18n/provider";

const cardFormSchema = z
  .object({
    cardholderName: z.string().trim().min(1, "Cardholder name is required").max(80),
    cardNumber: z
      .string()
      .trim()
      .transform((v) => v.replace(/\s+/g, ""))
      .refine((v) => isValidCardNumberLength(v), { message: "Card number must be exactly 16 digits" }),
    expMonth: z.coerce.number().int().min(1).max(12),
    expYear: z.coerce.number().int(),
    cvv: z
      .string()
      .trim()
      .refine((v) => /^\d{3,4}$/.test(v), { message: "Enter a valid CVV" }),
    saveCard: z.boolean().default(false),
    setAsDefault: z.boolean().optional(),
  })
  .superRefine((values, ctx) => {
    const now = new Date();
    const year = values.expYear;
    const month = values.expMonth;
    const isValidExpYear = year >= now.getFullYear() && year <= now.getFullYear() + 25;
    if (!isValidExpYear) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Expiry year is invalid", path: ["expYear"] });
      return;
    }

    // Basic expiry check: month/year should not be in the past
    if (year === now.getFullYear() && month < now.getMonth() + 1) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Card expiry is in the past", path: ["expMonth"] });
    }

    if (!values.saveCard && values.setAsDefault) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "`Set as default` requires `Save this card`",
        path: ["setAsDefault"],
      });
    }
  });

export function CheckoutPaymentStep({
  paymentSelection,
  onPaymentSelectionChange,
  savedCards,
  cardsLoading,
  onRefreshCards,
}: {
  paymentSelection: CheckoutPaymentSelection | null;
  onPaymentSelectionChange: (next: CheckoutPaymentSelection) => void;
  savedCards: SavedCard[];
  cardsLoading: boolean;
  onRefreshCards: () => Promise<void>;
}) {
  const t = useScopedI18n("checkout");
  const defaultCard = useMemo(() => savedCards.find((c) => c.isDefault) ?? savedCards[0] ?? null, [savedCards]);
  const selectedSavedCardId = paymentSelection?.type === "saved-card" ? paymentSelection.cardId : null;

  const [addOpen, setAddOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  const cardForm = useForm<{
    cardholderName: string;
    cardNumber: string;
    expMonth: number;
    expYear: number;
    cvv: string;
    saveCard: boolean;
    setAsDefault: boolean;
  }>({
    resolver: zodResolver(cardFormSchema),
    defaultValues: {
      cardholderName: "",
      cardNumber: "",
      expMonth: new Date().getMonth() + 1,
      expYear: new Date().getFullYear(),
      cvv: "",
      saveCard: true,
      setAsDefault: false,
    },
  });

  const onSubmitCard = async (values: {
    cardholderName: string;
    cardNumber: string;
    expMonth: number;
    expYear: number;
    cvv: string;
    saveCard: boolean;
    setAsDefault: boolean;
  }) => {
    try {
      setSubmitLoading(true);
      const normalizedNumber = values.cardNumber.replace(/\s+/g, "");
      const draft: NewCardDraft = {
        cardholderName: values.cardholderName,
        cardNumber: normalizedNumber,
        expMonth: values.expMonth,
        expYear: values.expYear,
        cvv: values.cvv,
        saveCard: values.saveCard,
        setAsDefault: values.saveCard ? values.setAsDefault : undefined,
      };

      if (values.saveCard) {
        const created = await createCardApi({
          cardholderName: values.cardholderName,
          cardNumber: normalizedNumber,
          expMonth: values.expMonth,
          expYear: values.expYear,
          cvv: values.cvv,
          isDefault: values.setAsDefault,
        });
        await onRefreshCards();
        onPaymentSelectionChange({ type: "saved-card", cardId: created._id });
      } else {
        // Still let user complete checkout (paymentMethod will be sent without a stored cardId)
        onPaymentSelectionChange({ type: "new-card", draft });
      }

      setAddOpen(false);
      toast.success(t.t("paymentStep.methodReady"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("paymentStep.couldNotSaveCard"));
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5b7a6e]">{t.t("steps.payment.title")}</p>
        <h2 className="text-xl font-semibold tracking-tight text-[#1f3f33]">{t.t("paymentStep.title")}</h2>
        <p className="text-sm text-[#5d776b]">{t.t("paymentStep.description")}</p>
      </div>

      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className={cn(
              "flex items-center gap-3 rounded-2xl border bg-white p-4 text-left shadow-[0_3px_10px_rgba(21,56,43,0.05)] transition-shadow hover:shadow-[0_6px_14px_rgba(21,56,43,0.07)]",
              paymentSelection?.type === "cod" ? "border-[#95b9a9] ring-4 ring-[#e3f0e9]/80" : "border-[#dce8e1]"
            )}
            onClick={() => onPaymentSelectionChange({ type: "cod" })}
          >
            <ShieldCheck className="size-5 text-[#1f5a45]" />
            <div>
              <p className="font-semibold text-[#163c31]">{t.t("paymentStep.cashOnDelivery")}</p>
              <p className="text-sm text-[#5f7f74]">{t.t("paymentStep.payOnDelivery")}</p>
            </div>
          </button>

          <button
            type="button"
            className={cn(
              "flex items-center gap-3 rounded-2xl border bg-white p-4 text-left shadow-[0_3px_10px_rgba(21,56,43,0.05)] transition-shadow hover:shadow-[0_6px_14px_rgba(21,56,43,0.07)]",
              paymentSelection?.type !== "cod" ? "border-[#95b9a9] ring-4 ring-[#e3f0e9]/80" : "border-[#dce8e1]"
            )}
            onClick={() => {
              if (defaultCard) onPaymentSelectionChange({ type: "saved-card", cardId: defaultCard._id });
              else onPaymentSelectionChange({ type: "new-card", draft: { cardholderName: "", cardNumber: "", expMonth: null, expYear: null, cvv: "", saveCard: true } });
            }}
          >
            <CreditCard className="size-5 text-[#1f5a45]" />
            <div>
              <p className="font-semibold text-[#163c31]">{t.t("paymentStep.cardPayment")}</p>
              <p className="text-sm text-[#5f7f74]">{t.t("paymentStep.cardPaymentHint")}</p>
            </div>
          </button>
        </div>

        {paymentSelection?.type === "saved-card" || paymentSelection?.type === "new-card" ? (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#163c31]">{t.t("paymentStep.savedCards")}</p>
                <p className="text-sm text-[#5f7f74]">{t.t("paymentStep.savedCardsHint")}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="rounded-full border-[#d5e2db] text-[#234739] hover:bg-[#edf4ef]"
                onClick={() => setAddOpen(true)}
              >
                <Plus className="mr-2 size-4" />
                {t.t("paymentStep.addNewCard")}
              </Button>
            </div>

            {cardsLoading ? <div className="h-28 animate-pulse rounded-2xl border border-[#dce8e1] bg-white" /> : null}

            {cardsLoading ? null : savedCards.length === 0 ? (
              <div className="flex items-center justify-between rounded-2xl border border-dashed border-[#d6e3dc] bg-[#f8fbf8] px-6 py-8">
                <div>
                  <p className="font-semibold text-[#163c31]">No saved cards yet</p>
                  <p className="text-sm text-[#56756c]">{t.t("paymentStep.noSavedCardsHint")}</p>
                </div>
                <Button
                  type="button"
                  className="rounded-full bg-[#1f5a45] font-semibold text-white hover:bg-[#184a39]"
                  onClick={() => setAddOpen(true)}
                >
                  {t.t("paymentStep.addCard")}
                </Button>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {savedCards.map((c) => {
                  const isSelected = c._id === selectedSavedCardId;
                  return (
                    <button
                      key={c._id}
                      type="button"
                      className={cn(
                        "group relative rounded-2xl border bg-white p-4 text-left shadow-[0_3px_10px_rgba(21,56,43,0.05)] transition-shadow hover:shadow-[0_6px_14px_rgba(21,56,43,0.07)]",
                        isSelected ? "border-[#95b9a9] ring-4 ring-[#e3f0e9]/80" : "border-[#dce8e1]"
                      )}
                      onClick={() => onPaymentSelectionChange({ type: "saved-card", cardId: c._id })}
                    >
                      {c.isDefault ? (
                        <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#e8f5f0] px-2 py-0.5 text-[11px] font-semibold text-[#21463a]">
                          {t.t("paymentStep.default")}
                        </span>
                      ) : null}

                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#163c31]">{c.brand.toUpperCase()}</p>
                          <p className="mt-1 text-sm text-[#5f7f74]">•••• {c.last4}</p>
                          <p className="mt-1 text-xs text-[#56756c]">
                            {t.t("paymentStep.exp", { value: `${String(c.expMonth).padStart(2, "0")}/${c.expYear}` })}
                          </p>
                          <p className="mt-2 truncate text-sm font-medium text-[#163c31]">{c.cardholderName}</p>
                        </div>
                        <CreditCard className={cn("size-5", isSelected ? "text-[#1f5a45]" : "text-[#8aa096]")} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}

        {paymentSelection?.type === "new-card" ? (
          <div className="rounded-2xl border border-[#dce8e1] bg-white p-4">
            <p className="text-sm font-semibold text-[#163c31]">New card</p>
            <p className="mt-1 text-sm text-[#5f7f74]">{t.t("paymentStep.useAddNewCard")}</p>
          </div>
        ) : null}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#dce8e1] bg-white text-[#356b5a] shadow-lg sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-[#2d6b58]">{t.t("paymentStep.addNewCard")}</DialogTitle>
          </DialogHeader>

          <Form {...cardForm}>
            <form onSubmit={cardForm.handleSubmit(onSubmitCard)} className="space-y-4">
              <FormField
                control={cardForm.control}
                name="cardholderName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#5f7f74]">{t.t("paymentStep.cardholderName")}</FormLabel>
                    <FormControl>
                      <Input className="h-12 rounded-2xl border-[#cfe0d7] bg-white text-[#163c31] focus-visible:border-[#2a6a52] focus-visible:ring-[#d8ebe2]" placeholder={t.t("paymentStep.placeholderCardholder")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={cardForm.control}
                name="cardNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#5f7f74]">{t.t("paymentStep.cardNumber16")}</FormLabel>
                    <FormControl>
                      <Input
                        className="h-12 rounded-2xl border-[#cfe0d7] bg-white text-[#163c31] focus-visible:border-[#2a6a52] focus-visible:ring-[#d8ebe2]"
                        inputMode="numeric"
                        placeholder={t.t("paymentStep.placeholderCardNumber")}
                        maxLength={19}
                        {...field}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
                          const grouped = raw.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
                          field.onChange(grouped);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={cardForm.control}
                  name="expMonth"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-[#5f7f74]">{t.t("paymentStep.expiryMonth")}</FormLabel>
                      <Select
                        value={String(field.value)}
                        onValueChange={(v) => field.onChange(Number(v))}
                      >
                        <FormControl>
                          <SelectTrigger
                            className={cn(
                              "h-12 w-full rounded-2xl border border-[#cfe0d7] bg-white px-4 text-[15px] text-[#163c31]",
                              "focus-visible:border-[#7eb5a6] focus-visible:ring-[3px] focus-visible:ring-[#d4ece6]/90 focus-visible:outline-none",
                              fieldState.invalid && "border-[#d76c6c]"
                            )}
                          >
                            <SelectValue placeholder={t.t("paymentStep.month")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="z-300 max-h-60 rounded-2xl border-[#d6e8e3]">
                          {EXPIRY_MONTHS.map((m) => (
                            <SelectItem key={m} value={String(m)}>
                              {String(m).padStart(2, "0")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={cardForm.control}
                  name="expYear"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-[#5f7f74]">{t.t("paymentStep.expiryYear")}</FormLabel>
                      <Select
                        value={String(field.value)}
                        onValueChange={(v) => field.onChange(Number(v))}
                      >
                        <FormControl>
                          <SelectTrigger
                            className={cn(
                              "h-12 w-full rounded-2xl border border-[#cfe0d7] bg-white px-4 text-[15px] text-[#163c31]",
                              "focus-visible:border-[#7eb5a6] focus-visible:ring-[3px] focus-visible:ring-[#d4ece6]/90 focus-visible:outline-none",
                              fieldState.invalid && "border-[#d76c6c]"
                            )}
                          >
                            <SelectValue placeholder={t.t("paymentStep.year")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="z-300 max-h-60 rounded-2xl border-[#d6e8e3]">
                          {getExpiryYearOptions().map((y) => (
                            <SelectItem key={y} value={String(y)}>
                              {y}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={cardForm.control}
                name="cvv"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#5f7f74]">{t.t("paymentStep.cvv")}</FormLabel>
                    <FormControl>
                      <Input
                        className="h-12 rounded-2xl border-[#cfe0d7] bg-white text-[#163c31] focus-visible:border-[#2a6a52] focus-visible:ring-[#d8ebe2]"
                        inputMode="numeric"
                        placeholder={t.t("paymentStep.placeholderCvv")}
                        autoComplete="off"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value.replace(/[^\d]/g, ""))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2 rounded-2xl border border-[#dce8e1] bg-[#f8fbf8] p-4">
                <FormField
                  control={cardForm.control}
                  name="saveCard"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start gap-3">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                      </FormControl>
                      <div className="space-y-0.5">
                        <FormLabel className="mt-0! text-[#163c31]">{t.t("paymentStep.saveThisCard")}</FormLabel>
                        <p className="text-xs text-[#56756c]">{t.t("paymentStep.saveThisCardHint")}</p>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={cardForm.control}
                  name="setAsDefault"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start gap-3">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={(v) => field.onChange(Boolean(v))}
                          disabled={!cardForm.watch("saveCard")}
                        />
                      </FormControl>
                      <div className="space-y-0.5">
                        <FormLabel className="mt-0! text-[#163c31]">{t.t("paymentStep.setAsDefault")}</FormLabel>
                        <p className="text-xs text-[#56756c]">{t.t("paymentStep.setAsDefaultHint")}</p>
                      </div>
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                className="h-12 w-full rounded-2xl bg-[#1f5a45] text-[15px] font-semibold text-white hover:bg-[#184a39]"
                disabled={submitLoading}
              >
                {submitLoading ? t.t("paymentStep.saving") : t.t("paymentStep.useThisCard")}
              </Button>
            </form>
          </Form>

          <p className="mt-3 text-xs text-[#56756c]">
            {t.t("paymentStep.note")}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}

