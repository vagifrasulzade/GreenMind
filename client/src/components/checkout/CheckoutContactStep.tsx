"use client";

import { z } from "zod";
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

  const parsed = parseStoredPhone(initialValues.phone);

  const form = useForm<CheckoutContactFormInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: initialValues.fullName,
      email: initialValues.email,
      phoneCountryCode: parsed.phoneCountryCode,
      phoneLocal: parsed.phoneLocal,
    },
    mode: "onChange",
  });

  const handleNext = async (values: CheckoutContactFormInput) => {
    try {
      const phone = buildPhoneForApi(values.phoneCountryCode, values.phoneLocal);
      await onContinue({ fullName: values.fullName, email: values.email, phone });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("errors.couldNotContinue"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-extrabold tracking-tight text-[#163c31]">{t.t("contact.title")}</h2>
        <p className="text-sm text-[#5f7f74]">{t.t("contact.description")}</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleNext)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-[#5f7f74]">{t.t("contact.fullName")}</FormLabel>
                  <FormControl>
                    <Input className="gm-input h-14 rounded-2xl" placeholder={t.t("contact.placeholderFullName")} {...field} />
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
                  <FormLabel className="text-[#5f7f74]">{t.t("contact.email")}</FormLabel>
                  <FormControl>
                    <Input className="gm-input h-14 rounded-2xl" placeholder={t.t("contact.placeholderEmail")} type="email" {...field} />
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
                  <div className="space-y-1">
                    <PhoneNumberInput
                      compact
                      label={t.t("contact.phone")}
                      countryCode={form.watch("phoneCountryCode") ?? parsed.phoneCountryCode}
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

          <div className="flex items-center justify-end pt-2">
            <Button type="submit" className="gm-btn-primary h-14 w-full rounded-2xl text-[15px]" disabled={disabled || form.formState.isSubmitting || !form.formState.isValid}>
              {t.t("contact.continueToShipping")}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

