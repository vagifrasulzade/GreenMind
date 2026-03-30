"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { PremiumInput, authFieldLabelClassName } from "@/components/auth/premium-input";
import { CountrySelect } from "@/components/forms/country-select";
import { PhoneNumberInput } from "@/components/forms/phone-number-input";
import type { SavedAddress } from "@/components/sections/address-list";
import {
  buildPhoneForApi,
  countryCodeToName,
  countryNameOrLegacyToCode,
  parseStoredPhone,
} from "@/lib/address-form-utils";
import { addressFormSchema, type AddressFormInput } from "@/lib/validations/address";
import { patchAddress, postAddress } from "@/lib/account-api";
import { useScopedI18n } from "@/i18n/provider";

type AddressFormProps = {
  defaultValues?: Partial<AddressFormInput> & Partial<SavedAddress> & { _id?: string };
  onDone?: () => void;
};

function getAddressFormDefaults(
  dv?: Partial<AddressFormInput> & Partial<SavedAddress> & { _id?: string },
  defaultLabel = "Home"
): AddressFormInput {
  const countryCode = dv?.countryCode ?? countryNameOrLegacyToCode(dv?.country);
  const parsed = parseStoredPhone(dv?.phone);
  return {
    label: dv?.label ?? defaultLabel,
    fullName: dv?.fullName ?? "",
    countryCode,
    phoneCountryCode: dv?.phoneCountryCode ?? parsed.phoneCountryCode,
    phoneLocal: dv?.phoneLocal ?? parsed.phoneLocal,
    state: dv?.state ?? "",
    city: dv?.city ?? "",
    line1: dv?.line1 ?? "",
    line2: dv?.line2 ?? "",
    zip: dv?.zip ?? "",
    isDefault: dv?.isDefault ?? false,
  };
}

export function AddressForm({ defaultValues, onDone }: AddressFormProps) {
  const editingId = defaultValues?._id;
  const t = useScopedI18n("dashboard");

  const formDefaults = useMemo(
    () => getAddressFormDefaults(defaultValues, t.t("addressForm.defaultLabelHome")),
    [defaultValues, t]
  );

  const form = useForm<AddressFormInput>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: formDefaults,
  });

  const onSubmit = async (values: AddressFormInput) => {
    const payload = {
      label: values.label,
      fullName: values.fullName,
      phone: buildPhoneForApi(values.phoneCountryCode, values.phoneLocal),
      country: countryCodeToName(values.countryCode),
      state: values.state,
      city: values.city,
      line1: values.line1,
      line2: values.line2,
      zip: values.zip,
      isDefault: values.isDefault,
    };
    try {
      if (editingId) {
        await patchAddress(editingId, payload as Record<string, unknown>);
        toast.success(t.t("addressForm.addressUpdated"));
      } else {
        await postAddress(payload as Record<string, unknown>);
        toast.success(t.t("addressForm.addressAdded"));
      }
      onDone?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("addressForm.saveFailed"));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="label"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className={authFieldLabelClassName}>{t.t("addressForm.label")}</FormLabel>
              <FormControl>
                <PremiumInput {...field} placeholder={t.t("addressForm.placeholderLabel")} aria-invalid={fieldState.invalid} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="fullName"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className={authFieldLabelClassName}>{t.t("addressForm.fullName")}</FormLabel>
              <FormControl>
                <PremiumInput {...field} aria-invalid={fieldState.invalid} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phoneCountryCode"
          render={({ field }) => <input type="hidden" {...field} />}
        />
        <FormField
          control={form.control}
          name="phoneLocal"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-2">
              <FormControl>
                <PhoneNumberInput
                  compact
                  label={t.t("addressForm.phone")}
                  countryCode={form.watch("phoneCountryCode")}
                  phoneNumber={field.value}
                  invalid={Boolean(fieldState.error)}
                  onCountryChange={(country) => {
                    form.setValue("phoneCountryCode", country.code, { shouldValidate: true });
                  }}
                  onPhoneChange={field.onChange}
                  placeholder={t.t("addressForm.phonePlaceholder")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="countryCode"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-2">
              <FormControl>
                <CountrySelect
                  compact
                  label={t.t("addressForm.country")}
                  value={field.value}
                  invalid={Boolean(fieldState.error)}
                  onChange={(country) => field.onChange(country.code)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="state"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className={authFieldLabelClassName}>{t.t("addressForm.stateRegion")}</FormLabel>
              <FormControl>
                <PremiumInput {...field} aria-invalid={fieldState.invalid} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="city"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className={authFieldLabelClassName}>{t.t("addressForm.city")}</FormLabel>
              <FormControl>
                <PremiumInput {...field} aria-invalid={fieldState.invalid} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="line1"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel className={authFieldLabelClassName}>{t.t("addressForm.addressLine1")}</FormLabel>
              <FormControl>
                <PremiumInput {...field} aria-invalid={fieldState.invalid} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="line2"
          render={({ field, fieldState }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel className={authFieldLabelClassName}>{t.t("addressForm.addressLine2Optional")}</FormLabel>
              <FormControl>
                <PremiumInput {...field} aria-invalid={fieldState.invalid} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="zip"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className={authFieldLabelClassName}>{t.t("addressForm.zipPostalCode")}</FormLabel>
              <FormControl>
                <PremiumInput {...field} aria-invalid={fieldState.invalid} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="isDefault"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center gap-2 space-y-0 sm:col-span-2">
              <FormControl>
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  className="size-4 rounded border-[#bcd9cf] text-[#163c31]"
                />
              </FormControl>
              <FormLabel className="mt-0! font-normal text-[#56756c]">{t.t("addressForm.setDefaultShipping")}</FormLabel>
            </FormItem>
          )}
        />

        <div className="sm:col-span-2">
          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="rounded-full bg-[#163c31] font-semibold text-[#f4fbf8] hover:bg-[#0f3027] hover:text-white"
          >
            {form.formState.isSubmitting ? t.t("addressForm.saving") : editingId ? t.t("addressForm.saveAddress") : t.t("addressForm.addAddress")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
