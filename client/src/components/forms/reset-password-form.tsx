"use client";

import Link from "next/link";
import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { resetPasswordSchema, type FieldErrors, type ResetPasswordInput } from "@/lib/validations/auth";
import { useScopedI18n } from "@/i18n/provider";

interface ApiErrorResponse {
  message?: string;
  fieldErrors?: FieldErrors;
}

interface ResetPasswordFormProps {
  locale: string;
  token: string;
}

export function ResetPasswordForm({ locale, token }: ResetPasswordFormProps) {
  const formsT = useScopedI18n("forms");
  const valT = useScopedI18n("validation");
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    defaultValues: {
      token,
      password: "",
      confirmPassword: ""
    }
  });

  useEffect(() => {
    form.setValue("token", token);
  }, [form, token]);

  const onSubmit = async (values: ResetPasswordInput) => {
    form.clearErrors();

    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as ApiErrorResponse;

      if (payload.fieldErrors) {
        Object.entries(payload.fieldErrors).forEach(([field, errors]) => {
          form.setError(field as keyof ResetPasswordInput, { type: "server", message: errors[0] });
        });
      }

      form.setError("root", {
        type: "server",
        message: payload.message || valT.t("resetUnable")
      });

      return;
    }

    const payload = (await response.json().catch(() => ({}))) as { message?: string };

    form.reset({ token, password: "", confirmPassword: "" });
    form.setError("root", {
      type: "success",
      message: payload.message || valT.t("resetSuccess")
    });
  };

  const isSuccess = form.formState.errors.root?.type === "success";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className="text-sm font-semibold text-[#294a40] dark:text-[#d3e3de]">{formsT.t("newPassword")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  placeholder={formsT.t("placeholderNewPassword")}
                  className={cn(
                    fieldState.error && "border-[#d76c6c] focus:border-[#d76c6c] focus:ring-[#f3d1d1]"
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
            <FormItem>
              <FormLabel className="text-sm font-semibold text-[#294a40] dark:text-[#d3e3de]">{formsT.t("confirmPassword")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  placeholder={formsT.t("placeholderConfirmNewPassword")}
                  className={cn(
                    fieldState.error && "border-[#d76c6c] focus:border-[#d76c6c] focus:ring-[#f3d1d1]"
                  )}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <p className="text-xs text-[#709087] dark:text-[#9db4ad]">{formsT.t("passwordHint")}</p>

        {form.formState.errors.root?.message ? (
          <p className={cn("text-sm", isSuccess ? "text-[#2f6b59] dark:text-[#8dd3bc]" : "text-[#c24d4d] dark:text-[#f59a9a]")}>{form.formState.errors.root.message}</p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={form.formState.isSubmitting || !token}
          className="h-12 w-full rounded-xl bg-[#163c31] text-base font-semibold text-white shadow-[0_14px_26px_rgba(22,60,49,0.26)] transition-all hover:-translate-y-0.5 hover:bg-[#0f3027]"
        >
          {form.formState.isSubmitting ? formsT.t("updating") : formsT.t("updatePassword")}
        </Button>

        <p className="text-center text-sm text-[#58776d] dark:text-[#abc0b9] sm:text-left">
          {formsT.t("returnToLogin")} {" "}
          <Link href={`/${locale}/login`} className="font-semibold text-[#2f6b59] transition-colors hover:text-[#21493d] dark:text-[#8ed2bb] dark:hover:text-[#bcebdc]">
            {formsT.t("signIn")}
          </Link>
        </p>
      </form>
    </Form>
  );
}
