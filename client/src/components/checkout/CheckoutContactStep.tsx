"use client";

import { z } from "zod";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { CheckoutContact } from "@/features/checkout/types";
import { PhoneNumberInput } from "@/components/forms/phone-number-input";
import { buildPhoneForApi, parseStoredPhone } from "@/lib/address-form-utils";
import { useScopedI18n } from "@/i18n/provider";

type CheckoutContactFormInput = {
  fullName: string;
  email: string;
  phoneCountryCode: string;
  phoneLocal: string;
};

export function CheckoutContactStep({
  initialValues,
  onContinue,
  disabled,
}: {
  initialValues: CheckoutContact;
  onContinue: (values: CheckoutContact) => void | Promise<void>;
  disabled?: boolean;
}) {
  const t = useScopedI18n("checkout");

  const contactSchema = z.object({
    fullName: z.string().trim().min(1, t.t("contact.validation.fullNameRequired")).max(120),
    email: z.string().trim().email(t.t("contact.validation.validEmail")).max(160),
    phoneCountryCode: z.string().trim().min(1, t.t("contact.validation.countryRequired")),
    phoneLocal: z
      .string()
      .trim()
      .min(1, t.t("contact.validation.phoneRequired"))
      .refine((v) => v.replace(/\D/g, "").length >= 6, t.t("contact.validation.minPhoneDigits")),
  });

  const defaults = useMemo(() => {
    const parsed = parseStoredPhone(initialValues.phone);
    return {
      fullName: initialValues.fullName || "",
      email: initialValues.email || "",
      phoneCountryCode: parsed.phoneCountryCode,
      phoneLocal: parsed.phoneLocal,
    };
  }, [initialValues.email, initialValues.fullName, initialValues.phone]);

  const form = useForm<CheckoutContactFormInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: defaults,
    mode: "onChange",
  });

  useEffect(() => {
    // When checkout pre-fills values after auth/profile hydration, sync them into RHF state
    // and run validation so submit button state matches visible field values.
    form.reset(defaults);
    void form.trigger();
  }, [defaults, form]);

  const handleNext = async (values: CheckoutContactFormInput) => {
    try {
      const phone = buildPhoneForApi(values.phoneCountryCode, values.phoneLocal);
      await onContinue({ fullName: values.fullName, email: values.email, phone });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("errors.couldNotContinue"));
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5b7a6e]">{t.t("steps.contact.title")}</p>
        <h2 className="text-xl font-semibold tracking-tight text-[#1f3f33]">{t.t("contact.title")}</h2>
        <p className="text-sm text-[#5d776b]">{t.t("contact.description")}</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleNext)} className="space-y-5 rounded-3xl border border-[#dce8e1] bg-[#f9fcfa] p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold uppercase tracking-wide text-[#547366]">{t.t("contact.fullName")}</FormLabel>
                  <FormControl>
                    <Input className="h-12 rounded-2xl border-[#cfe0d7] bg-white text-[#163c31] focus-visible:border-[#2a6a52] focus-visible:ring-[#d8ebe2]" placeholder={t.t("contact.placeholderFullName")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-semibold uppercase tracking-wide text-[#547366]">{t.t("contact.email")}</FormLabel>
                  <FormControl>
                    <Input className="h-12 rounded-2xl border-[#cfe0d7] bg-white text-[#163c31] focus-visible:border-[#2a6a52] focus-visible:ring-[#d8ebe2]" placeholder={t.t("contact.placeholderEmail")} type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="phoneLocal"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormControl>
                  <div className="rounded-2xl border border-[#d7e5de] bg-white px-3 py-2.5">
                    <PhoneNumberInput
                      compact
                      label={t.t("contact.phone")}
                      countryCode={form.watch("phoneCountryCode") ?? defaults.phoneCountryCode}
                      phoneNumber={field.value}
                      invalid={Boolean(fieldState.error)}
                      onCountryChange={(country) => form.setValue("phoneCountryCode", country.code, { shouldValidate: true })}
                      onPhoneChange={field.onChange}
                      placeholder={t.t("contact.placeholderPhone")}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="border-t border-[#dce8e1] pt-4">
            <Button type="submit" className="h-12 w-full rounded-2xl bg-[#1f5a45] text-[15px] font-semibold text-white hover:bg-[#184a39]" disabled={disabled || form.formState.isSubmitting || !form.formState.isValid}>
              {t.t("contact.continueToShipping")}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

