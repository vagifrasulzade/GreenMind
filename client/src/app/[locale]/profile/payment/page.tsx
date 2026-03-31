"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreditCard, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AccountSectionHeader } from "@/components/account/account-section-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { EXPIRY_MONTHS, getExpiryYearOptions } from "@/lib/payment-expiry-options";
import { isValidCardNumberLength } from "@/lib/validations/payment-card";
import { createCardApi, deleteCardApi, getCardsApi, setDefaultCardApi } from "@/features/payments/cards/api";
import type { SavedCard } from "@/features/payments/cards/types";
import { useScopedI18n } from "@/i18n/provider";

const addCardSchema = z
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
    setAsDefault: z.boolean().optional(),
  })
  .superRefine((values, ctx) => {
    const now = new Date();
    const year = values.expYear;
    const month = values.expMonth;
    if (year < now.getFullYear() || year > now.getFullYear() + 25) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Expiry year is invalid", path: ["expYear"] });
      return;
    }
    if (year === now.getFullYear() && month < now.getMonth() + 1) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Card expiry is in the past", path: ["expMonth"] });
    }
  });

type AddCardFormInput = z.input<typeof addCardSchema>;
type AddCardForm = z.output<typeof addCardSchema>;

export default function ProfilePaymentPage() {
  const { data: session } = useSession();
  const t = useScopedI18n("dashboard");
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [oauthOnlyMode, setOauthOnlyMode] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCardsApi();
      setOauthOnlyMode(false);
      setCards(Array.isArray(data) ? data : []);
    } catch (error) {
      setCards([]);
      const status =
        typeof error === "object" && error !== null && "response" in error
          ? Number((error as { response?: { status?: number } }).response?.status)
          : NaN;

      // OAuth users can be authenticated in NextAuth but still miss backend JWT cookie (`token`).
      if (status === 401 && session?.user?.email) {
        setOauthOnlyMode(true);
        return;
      }

      toast.error(t.t("paymentPage.loadFailed"), { id: "payment-load-failed" });
    } finally {
      setLoading(false);
    }
  }, [session?.user?.email]);

  useEffect(() => {
    void load();
  }, [load]);

  const form = useForm<AddCardFormInput, unknown, AddCardForm>({
    resolver: zodResolver(addCardSchema),
    defaultValues: {
      cardholderName: "",
      cardNumber: "",
      expMonth: new Date().getMonth() + 1,
      expYear: new Date().getFullYear(),
      cvv: "",
      setAsDefault: false,
    },
  });

  const onSubmit = async (values: AddCardForm) => {
    setSubmitting(true);
    try {
      await createCardApi({
        cardholderName: values.cardholderName,
        cardNumber: values.cardNumber,
        expMonth: values.expMonth,
        expYear: values.expYear,
        cvv: values.cvv,
        isDefault: values.setAsDefault,
      });
      toast.success(t.t("paymentPage.cardSaved"));
      setOpen(false);
      form.reset();
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("paymentPage.cardSaveFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const onSetDefault = async (id: string) => {
    try {
      await setDefaultCardApi(id);
      toast.success(t.t("paymentPage.defaultUpdated"));
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("paymentPage.updateFailed"));
    }
  };

  const onDelete = async (id: string) => {
    try {
      await deleteCardApi(id);
      toast.success(t.t("paymentPage.cardRemoved"));
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("paymentPage.removeFailed"));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <AccountSectionHeader
          title={t.t("payment")}
          description={t.t("paymentPage.description")}
        />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              type="button"
              className="rounded-full bg-[#163c31] font-semibold text-[#f4fbf8] hover:bg-[#0f3027] hover:text-white"
            >
              <Plus className="mr-2 size-4" />
              {t.t("addCard")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#e8f2ee] bg-white text-[#356b5a] shadow-xl sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-[#2d6b58]">{t.t("addPaymentCard")}</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-[#56756c]">{t.t("paymentPage.addCardHint")}</p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                <FormField
                  control={form.control}
                  name="cardholderName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[#5f7f74]">{t.t("paymentPage.cardholderName")}</FormLabel>
                      <FormControl>
                        <Input className="gm-input h-14 rounded-2xl" placeholder="Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cardNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[#5f7f74]">{t.t("paymentPage.cardNumber16")}</FormLabel>
                      <FormControl>
                        <Input
                          className="gm-input h-14 rounded-2xl"
                          inputMode="numeric"
                          placeholder="1234 5678 9012 3456"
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
                    control={form.control}
                    name="expMonth"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-[#5f7f74]">{t.t("paymentPage.expiryMonth")}</FormLabel>
                        <Select
                          value={String(field.value)}
                          onValueChange={(v) => field.onChange(Number(v))}
                        >
                          <FormControl>
                            <SelectTrigger
                              className={cn(
                                "h-14 w-full rounded-2xl border border-[#cfe3db] bg-[#fbfefd] px-4 text-[15px] text-[#122d25] shadow-[0_1px_0_rgba(26,62,53,0.04)]",
                                "focus-visible:border-[#7eb5a6] focus-visible:ring-[3px] focus-visible:ring-[#d4ece6]/90 focus-visible:outline-none",
                                fieldState.invalid && "border-[#d76c6c]"
                              )}
                            >
                              <SelectValue placeholder={t.t("paymentPage.month")} />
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
                    control={form.control}
                    name="expYear"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-[#5f7f74]">{t.t("paymentPage.expiryYear")}</FormLabel>
                        <Select
                          value={String(field.value)}
                          onValueChange={(v) => field.onChange(Number(v))}
                        >
                          <FormControl>
                            <SelectTrigger
                              className={cn(
                                "h-14 w-full rounded-2xl border border-[#cfe3db] bg-[#fbfefd] px-4 text-[15px] text-[#122d25] shadow-[0_1px_0_rgba(26,62,53,0.04)]",
                                "focus-visible:border-[#7eb5a6] focus-visible:ring-[3px] focus-visible:ring-[#d4ece6]/90 focus-visible:outline-none",
                                fieldState.invalid && "border-[#d76c6c]"
                              )}
                            >
                              <SelectValue placeholder={t.t("paymentPage.year")} />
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
                  control={form.control}
                  name="cvv"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[#5f7f74]">{t.t("paymentPage.cvv")}</FormLabel>
                      <FormControl>
                        <Input
                          className="gm-input h-14 rounded-2xl"
                          inputMode="numeric"
                          placeholder="123"
                          autoComplete="off"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value.replace(/[^\d]/g, "").slice(0, 4))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="setAsDefault"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start gap-3 rounded-2xl border border-[#e8f2ee] bg-[#fbfefd] p-4">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                      </FormControl>
                      <div className="space-y-0.5">
                        <FormLabel className="mt-0! text-[#163c31]">{t.t("paymentPage.setAsDefault")}</FormLabel>
                        <p className="text-xs text-[#56756c]">{t.t("paymentPage.useFirstAtCheckout")}</p>
                      </div>
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="gm-btn-primary h-14 w-full rounded-2xl text-[15px]"
                  disabled={submitting}
                >
                  {submitting ? t.t("paymentPage.saving") : t.t("paymentPage.saveCard")}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? <p className="text-sm text-[#56756c]">{t.t("paymentPage.loading")}</p> : null}

      {!loading && oauthOnlyMode ? (
        <div className="rounded-2xl border border-[#f1d9b8] bg-[#fff9f0] px-4 py-3 text-sm text-[#7a4e18]">
          {t.t("paymentPage.oauthOnlyNotice")}
        </div>
      ) : null}

      {!loading && cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6e8e3] bg-[#f9fdfb] px-6 py-14 text-center">
          <CreditCard className="mb-3 size-12 text-[#a8c9be]" strokeWidth={1.5} />
          <p className="font-medium text-[#163c31]">{t.t("paymentPage.noSavedCards")}</p>
          <p className="mt-1 text-sm text-[#56756c]">{t.t("paymentPage.addCardToSpeed")}</p>
        </div>
      ) : null}

      {!loading && cards.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((c) => (
            <div
              key={c._id}
              className={cn(
                "relative rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md",
                c.isDefault ? "border-[#b8e0d4]" : "border-[#e8f2ee]"
              )}
            >
              {c.isDefault ? (
                <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#e8f5f0] px-2 py-0.5 text-[11px] font-semibold text-[#21463a]">
                  <Star className="size-3" />
                  {t.t("paymentPage.defaultLabel")}
                </span>
              ) : null}
              <p className="text-sm font-semibold text-[#163c31]">{c.brand.toUpperCase()}</p>
              <p className="mt-1 text-sm text-[#5f7f74]">•••• {c.last4}</p>
              <p className="mt-1 text-xs text-[#56756c]">
                Exp {String(c.expMonth).padStart(2, "0")}/{c.expYear}
              </p>
              <p className="mt-2 truncate text-sm font-medium text-[#163c31]">{c.cardholderName}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {!c.isDefault ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-xl border-[#d6e8e3]"
                    onClick={() => void onSetDefault(c._id)}
                  >
                    {t.t("paymentPage.setDefault")}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="rounded-xl text-[#8b3a3a] hover:bg-[#fff5f5]"
                  onClick={() => void onDelete(c._id)}
                >
                  <Trash2 className="mr-1 size-4" />
                  {t.t("paymentPage.remove")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <Card className="rounded-2xl border-[#e0efe9] bg-[#fafdfc] shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-[#163c31]">{t.t("paymentPage.securityTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[#56756c]">
          {t.t("paymentPage.securityDescription")}
        </CardContent>
      </Card>
    </div>
  );
}
