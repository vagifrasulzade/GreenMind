"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { PasswordInput } from "@/components/forms/password-input";
import { authFieldLabelClassName } from "@/components/auth/premium-input";
import { patchPassword } from "@/lib/account-api";
import { changePasswordSchema, type ChangePasswordInput } from "@/lib/validations/security";
import { useScopedI18n } from "@/i18n/provider";
import { cn } from "@/lib/utils";

export function SecurityForm() {
  const t = useScopedI18n("dashboard");
  const renderError = (message?: string) => {
    if (!message) return null;
    return <p className="text-xs font-medium text-[#c24d4d]">{t.t(message)}</p>;
  };

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ChangePasswordInput) => {
    try {
      await patchPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success(t.t("securityForm.passwordUpdated"));
      form.reset();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("securityForm.passwordFailed"));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 max-w-md">
        <FormField
          control={form.control}
          name="currentPassword"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className={authFieldLabelClassName}>{t.t("securityForm.currentPassword")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="current-password"
                  className={cn(fieldState.invalid && "border-[#d76c6c]")}
                />
              </FormControl>
              {renderError(fieldState.error?.message)}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="newPassword"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className={authFieldLabelClassName}>{t.t("securityForm.newPassword")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  className={cn(fieldState.invalid && "border-[#d76c6c]")}
                />
              </FormControl>
              {renderError(fieldState.error?.message)}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel className={authFieldLabelClassName}>{t.t("securityForm.confirmNewPassword")}</FormLabel>
              <FormControl>
                <PasswordInput
                  {...field}
                  autoComplete="new-password"
                  className={cn(fieldState.invalid && "border-[#d76c6c]")}
                />
              </FormControl>
              {renderError(fieldState.error?.message)}
            </FormItem>
          )}
        />
        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="rounded-xl bg-[#163c31] hover:bg-[#0f3027]"
        >
          {form.formState.isSubmitting ? t.t("securityForm.updating") : t.t("securityForm.updatePassword")}
        </Button>
      </form>
    </Form>
  );
}
