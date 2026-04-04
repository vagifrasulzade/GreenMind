"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AuthDivider } from "@/components/auth/auth-divider";
import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { authFieldLabelClassName, PremiumInput } from "@/components/auth/premium-input";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { loginFormSchema, type FieldErrors, type LoginFormInput } from "@/lib/validations/auth";
import { dispatchCartUpdated } from "@/lib/cart-events";
import { getGuestCartItemsForSync, syncGuestCartToServerWithFallback } from "@/features/cart/api";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { useScopedI18n } from "@/i18n/provider";

interface ApiErrorResponse {
  message?: string;
  fieldErrors?: FieldErrors;
}

interface LoginFormProps {
  locale: string;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const authCheckboxClass =
  "mt-0.5 size-[18px] shrink-0 rounded-[6px] border-[#bcd9cf] data-checked:border-[#163c31] data-checked:bg-[#163c31] data-checked:text-white focus-visible:ring-2 focus-visible:ring-[#c5e5dc] dark:border-[#466157] dark:data-checked:border-[#63b59a] dark:data-checked:bg-[#63b59a] dark:focus-visible:ring-[#2e4d42]";

export function LoginForm({ locale }: LoginFormProps) {
  const t = useScopedI18n("forms");
  const router = useRouter();
  const searchParams = useSearchParams();

  const form = useForm<LoginFormInput>({
    resolver: zodResolver(loginFormSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false
    }
  });

  const onSubmit = async (values: LoginFormInput) => {
    form.clearErrors();

    const response = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: values.email,
        password: values.password
      })
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as ApiErrorResponse;

      if (payload.fieldErrors) {
        Object.entries(payload.fieldErrors).forEach(([field, errors]) => {
          if (field === "email" || field === "password") {
            form.setError(field, { type: "server", message: errors[0] });
          }
        });
      }

      if (payload.message) {
        form.setError("root", { type: "server", message: payload.message });
      }

      return;
    }

    const data = (await response.json().catch(() => ({}))) as {
      user?: { id: string; name: string; email: string; role: "user" | "admin" };
    };
    if (data.user) {
      useAuthStore.setState({ user: data.user });
      // Re-sync against real session cookie to prevent client/server auth mismatch.
      await useAuthStore.getState().me();

      const guestItems = getGuestCartItemsForSync();
      if (guestItems.length > 0) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const mergedCart = await syncGuestCartToServerWithFallback(guestItems);
            useCartStore.getState().clear();
            useCartStore.getState().replaceFromServer(mergedCart);
            dispatchCartUpdated();
            break;
          } catch {
            if (attempt === 1) break;
            await wait(140);
          }
        }
      }
    }

    // Keep email field clean on next visit (no remembered email auto-fill).
    localStorage.removeItem("gm-remember-email");

    const next = searchParams.get("next");
    const safeNext = next && next.startsWith(`/${locale}/`) ? next : null;
    router.push(safeNext ?? `/${locale}/profile`);
  };

  const next = searchParams.get("next");
  const safeNext = next && next.startsWith(`/${locale}/`) ? next : null;
  const oauthCallbackUrl = safeNext ?? `/${locale}/profile`;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <FormField
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <FormItem className="space-y-2">
              <FormLabel className={authFieldLabelClassName}>{t.t("email")}</FormLabel>
              <FormControl>
                <PremiumInput
                  {...field}
                  type="email"
                  autoComplete="email"
                  placeholder={t.t("placeholderEmail")}
                  aria-invalid={fieldState.invalid}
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
            <FormItem className="space-y-2">
              <FormLabel className={authFieldLabelClassName}>{t.t("password")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="current-password"
                  placeholder={t.t("placeholderPassword")}
                  className={cn(fieldState.error && "border-[#d76c6c] focus-visible:border-[#d76c6c] focus-visible:ring-[#f3d1d1]")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
          <FormField
            control={form.control}
            name="rememberMe"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center space-y-0 space-x-2.5">
                <FormControl>
                  <Checkbox
                    id="remember-me"
                    checked={field.value}
                    onCheckedChange={(v) => field.onChange(v === true)}
                    className={authCheckboxClass}
                  />
                </FormControl>
                <FormLabel htmlFor="remember-me" className="cursor-pointer text-sm font-medium text-[#4a6358] dark:text-[#b7ccc5]">
                  {t.t("rememberMe")}
                </FormLabel>
              </FormItem>
            )}
          />
          <AuthFooterLink href={`/${locale}/forgot-password`}>{t.t("forgotPassword")}</AuthFooterLink>
        </div>

        {form.formState.errors.root?.message ? (
          <p className="text-sm text-[#c24d4d] dark:text-[#f59a9a]">{form.formState.errors.root.message}</p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={form.formState.isSubmitting}
          className="h-14 w-full rounded-full bg-[#163c31] text-[15px] font-semibold text-white shadow-[0_18px_36px_rgba(22,60,49,0.28)] transition-all hover:bg-[#0f3027] hover:shadow-[0_22px_40px_rgba(22,60,49,0.32)] active:scale-[0.99]"
        >
          {form.formState.isSubmitting ? t.t("signingIn") : t.t("signIn")}
        </Button>

        <AuthDivider />
        <SocialAuthButtons
          onGoogle={() => {
            void signIn("google", { callbackUrl: oauthCallbackUrl });
          }}
          onGitHub={() => {
            void signIn("github", { callbackUrl: oauthCallbackUrl });
          }}
        />

        <p className="pt-1 text-center text-sm text-[#58776d] dark:text-[#abc0b9] sm:text-left">
          {t.t("newTo")} {" "}
          <Link
            href={`/${locale}/register`}
            className="font-semibold text-[#2f6b59] underline-offset-2 transition-colors hover:text-[#21493d] hover:underline dark:text-[#8ed2bb] dark:hover:text-[#bcebdc]"
          >
            {t.t("createAnAccount")}
          </Link>
        </p>
      </form>
    </Form>
  );
}
