"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AuthDivider } from "@/components/auth/auth-divider";
import { authFieldLabelClassName, PremiumInput } from "@/components/auth/premium-input";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { CountrySelect } from "@/components/forms/country-select";
import { PasswordInput } from "@/components/forms/password-input";
import { PhoneNumberInput } from "@/components/forms/phone-number-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { DEFAULT_COUNTRY } from "@/data/countries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { registerSchema, type FieldErrors, type RegisterInput } from "@/lib/validations/auth";
import { useScopedI18n } from "@/i18n/provider";

interface ApiErrorResponse {
  message?: string;
  fieldErrors?: FieldErrors;
}

interface RegisterFormProps {
  locale: string;
}

const authCheckboxClass =
  "mt-0.5 size-[18px] shrink-0 rounded-[6px] border-[#bcd9cf] data-checked:border-[#163c31] data-checked:bg-[#163c31] data-checked:text-white focus-visible:ring-2 focus-visible:ring-[#c5e5dc] dark:border-[#466157] dark:data-checked:border-[#63b59a] dark:data-checked:bg-[#63b59a] dark:focus-visible:ring-[#2e4d42]";

export function RegisterForm({ locale }: RegisterFormProps) {
  const t = useScopedI18n("forms");
  const router = useRouter();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: {
      fullName: "",
      country: DEFAULT_COUNTRY.code,
      phoneNumber: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false
    }
  });

  const onSubmit = async (values: RegisterInput) => {
    form.clearErrors();

    const response = await fetch("/api/auth/register", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as ApiErrorResponse;

      if (payload.fieldErrors) {
        Object.entries(payload.fieldErrors).forEach(([field, errors]) => {
          form.setError(field as keyof RegisterInput, { type: "server", message: errors[0] });
        });
      }

      if (payload.message) {
        form.setError("root", { type: "server", message: payload.message });
      }

      return;
    }

    const data = (await response.json().catch(() => ({}))) as { user?: { id: string; name: string; email: string; role: "user" | "admin" } };
    if (data.user) {
      useAuthStore.setState({ user: data.user });
      // Re-sync against real session cookie.
      await useAuthStore.getState().me();
    }

    router.push(`/${locale}/profile`);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3" noValidate>
        <FormField
          control={form.control}
          name="fullName"
          render={({ field, fieldState }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className={authFieldLabelClassName}>{t.t("fullName")}</FormLabel>
              <FormControl>
                <PremiumInput
                  {...field}
                  autoComplete="name"
                  placeholder={t.t("placeholderFullName")}
                  aria-invalid={fieldState.invalid}
                  className="h-12 rounded-xl px-3.5 text-[14px]"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* <FormField
          control={form.control}
          name="country"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormControl>
                <CountrySelect
                  compact
                  label="Country"
                  value={field.value}
                  invalid={Boolean(fieldState.error)}
                  onChange={(country) => field.onChange(country.code)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        /> */}

        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormControl>
                <PhoneNumberInput
                  compact
                  label={t.t("phoneNumber")}
                  countryCode={form.watch("country")}
                  phoneNumber={field.value}
                  invalid={Boolean(fieldState.error)}
                  onCountryChange={(country) => form.setValue("country", country.code, { shouldValidate: true })}
                  onPhoneChange={field.onChange}
                  placeholder={t.t("placeholderPhone")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className={authFieldLabelClassName}>{t.t("email")}</FormLabel>
              <FormControl>
                <PremiumInput
                  {...field}
                  type="email"
                  autoComplete="email"
                  placeholder={t.t("placeholderEmail")}
                  aria-invalid={fieldState.invalid}
                  className="h-12 rounded-xl px-3.5 text-[14px]"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className={authFieldLabelClassName}>{t.t("password")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  placeholder={t.t("placeholderStrongPassword")}
                  className={cn(
                    "h-12 rounded-xl px-3.5 text-[14px]",
                    fieldState.error && "border-[#d76c6c] focus-visible:border-[#d76c6c] focus-visible:ring-[#f3d1d1]"
                  )}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <FormItem className="space-y-1.5">
              <FormLabel className={authFieldLabelClassName}>{t.t("confirmPassword")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  placeholder={t.t("placeholderRepeatPassword")}
                  className={cn(
                    "h-12 rounded-xl px-3.5 text-[14px]",
                    fieldState.error && "border-[#d76c6c] focus-visible:border-[#d76c6c] focus-visible:ring-[#f3d1d1]"
                  )}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="acceptTerms"
          render={({ field }) => (
            <FormItem className="space-y-0 pt-0.5">
              <div className="flex gap-3">
                <FormControl>
                  <Checkbox
                    id="accept-terms"
                    checked={field.value}
                    onCheckedChange={(v) => field.onChange(v === true)}
                    className={authCheckboxClass}
                  />
                </FormControl>
                <div className="space-y-1.5 leading-snug">
                  <FormLabel
                    htmlFor="accept-terms"
                    className="cursor-pointer text-[13px] font-normal text-[#4a6358] peer-disabled:cursor-not-allowed dark:text-[#b7ccc5]"
                  >
                    {t.t("termsAgreePrefix")} {" "}
                    <Link
                      href={`/${locale}/terms`}
                      className="font-semibold text-[#2f6b59] underline-offset-2 hover:underline dark:text-[#8ed2bb]"
                    >
                      {t.t("terms")}
                    </Link>{" "}
                    and {" "}
                    <Link
                      href={`/${locale}/privacy-policy`}
                      className="font-semibold text-[#2f6b59] underline-offset-2 hover:underline dark:text-[#8ed2bb]"
                    >
                      {t.t("privacyPolicy")}
                    </Link>
                    .
                  </FormLabel>
                  <FormMessage />
                </div>
              </div>
            </FormItem>
          )}
        />

        {form.formState.errors.root?.message ? (
          <p className="text-sm text-[#c24d4d] dark:text-[#f59a9a]">{form.formState.errors.root.message}</p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={form.formState.isSubmitting}
          className="h-12 w-full rounded-full bg-[#163c31] text-[14px] font-semibold text-white shadow-[0_14px_28px_rgba(22,60,49,0.24)] transition-all hover:bg-[#0f3027] hover:shadow-[0_18px_34px_rgba(22,60,49,0.28)] active:scale-[0.99]"
        >
          {form.formState.isSubmitting ? t.t("creatingAccount") : t.t("createAccount")}
        </Button>

        <AuthDivider />
        <SocialAuthButtons />

        <p className="text-center text-[13px] text-[#58776d] dark:text-[#abc0b9] sm:text-left">
          {t.t("alreadyHave")} {" "}
          <Link
            href={`/${locale}/login`}
            className="font-semibold text-[#2f6b59] underline-offset-2 transition-colors hover:text-[#21493d] hover:underline dark:text-[#8ed2bb] dark:hover:text-[#bcebdc]"
          >
            {t.t("signInLink")}
          </Link>
        </p>
      </form>
    </Form>
  );
}
