"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { forgotPasswordSchema, type FieldErrors, type ForgotPasswordInput } from "@/lib/validations/auth";
import { useScopedI18n } from "@/i18n/provider";

interface ApiErrorResponse {
  message?: string;
  fieldErrors?: FieldErrors;
}

interface ForgotPasswordFormProps {
  locale: string;
}

export function ForgotPasswordForm({ locale }: ForgotPasswordFormProps) {
  const formsT = useScopedI18n("forms");
  const valT = useScopedI18n("validation");
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
    defaultValues: {
      email: ""
    }
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    form.clearErrors();

    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as ApiErrorResponse;

      if (payload.fieldErrors) {
        Object.entries(payload.fieldErrors).forEach(([field, errors]) => {
          form.setError(field as keyof ForgotPasswordInput, { type: "server", message: errors[0] });
        });
      }

      form.setError("root", {
        type: "server",
        message: payload.message || valT.t("forgotUnable")
      });

      return;
    }

    const payload = (await response.json().catch(() => ({}))) as { message?: string };

    form.setValue("email", values.email);
    form.setError("root", {
      type: "success",
      message: payload.message || valT.t("forgotSuccess")
    });
  };

  const isSuccess = form.formState.errors.root?.type === "success";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className="text-sm font-semibold text-[#294a40] dark:text-[#d3e3de]">{formsT.t("emailAddress")}</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="email"
                  autoComplete="email"
                  placeholder={formsT.t("placeholderAccountEmail")}
                  className={cn(
                    "h-12 rounded-xl border-[#d6e8e3] bg-[#fbfefd] text-[15px] text-[#122d25] placeholder:text-[#8ca8a0] dark:border-[#335048] dark:bg-[#12201c] dark:text-[#ebf3f0] dark:placeholder:text-[#8ca39b]",
                    "focus:border-[#8ab7ac] focus:ring-[#d4ece6] dark:focus:border-[#4f8f7b] dark:focus:ring-[#1e3b34]",
                    fieldState.error && "border-[#d76c6c] focus:border-[#d76c6c] focus:ring-[#f3d1d1]"
                  )}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.formState.errors.root?.message ? (
          <p className={cn("text-sm", isSuccess ? "text-[#2f6b59] dark:text-[#8dd3bc]" : "text-[#c24d4d] dark:text-[#f59a9a]")}>{form.formState.errors.root.message}</p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={form.formState.isSubmitting}
          className="h-12 w-full rounded-xl bg-[#163c31] text-base font-semibold text-white shadow-[0_14px_26px_rgba(22,60,49,0.26)] transition-all hover:-translate-y-0.5 hover:bg-[#0f3027]"
        >
          {form.formState.isSubmitting ? formsT.t("sending") : formsT.t("sendResetLink")}
        </Button>

        <p className="text-center text-sm text-[#58776d] dark:text-[#abc0b9] sm:text-left">
          {formsT.t("rememberedPassword")} {" "}
          <Link href={`/${locale}/login`} className="font-semibold text-[#2f6b59] transition-colors hover:text-[#21493d] dark:text-[#8ed2bb] dark:hover:text-[#bcebdc]">
            {formsT.t("backToLogin")}
          </Link>
        </p>
      </form>
    </Form>
  );
}
