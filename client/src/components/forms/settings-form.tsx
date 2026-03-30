"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { authFieldLabelClassName } from "@/components/auth/premium-input";
import { patchPreferences } from "@/lib/account-api";
import { settingsPreferencesSchema, type SettingsPreferencesInput } from "@/lib/validations/settings";
import { useAuthStore } from "@/store/auth.store";
import { useCurrencyStore } from "@/store/currency.store";
import { cn } from "@/lib/utils";
import { useScopedI18n } from "@/i18n/provider";

export function SettingsForm() {
  const t = useScopedI18n("dashboard");
  const themes: { value: SettingsPreferencesInput["theme"]; label: string }[] = [
    { value: "light", label: t.t("preferences.themeLight") },
    { value: "dark", label: t.t("preferences.themeDark") },
    { value: "system", label: t.t("preferences.themeSystem") },
  ];

  const currencies: { value: SettingsPreferencesInput["currency"]; label: string }[] = [
    { value: "USD", label: t.t("preferences.currencyUSD") },
    { value: "TRY", label: t.t("preferences.currencyTRY") },
    { value: "AZN", label: t.t("preferences.currencyAZN") },
    { value: "RUB", label: t.t("preferences.currencyRUB") },
  ];

  const { theme, setTheme } = useTheme();
  const setSelectedCurrency = useCurrencyStore((s) => s.setSelectedCurrency);
  const { user, me } = useAuthStore();

  const readPersistedTheme = (): SettingsPreferencesInput["theme"] | null => {
    if (typeof window === "undefined") return null;
    const value = window.localStorage.getItem("greenmind-theme");
    return value === "light" || value === "dark" || value === "system" ? value : null;
  };

  const form = useForm<SettingsPreferencesInput>({
    resolver: zodResolver(settingsPreferencesSchema),
    defaultValues: {
      theme: "system",
      currency: "USD",
      emailNotifications: true,
      marketingEmails: false,
      orderUpdates: true,
    },
  });

  useEffect(() => {
    if (!user?.preferences) return;
    const persistedTheme = readPersistedTheme();
    const syncedTheme = persistedTheme ?? user.preferences.theme;

    form.reset({
      theme: syncedTheme,
      currency: user.preferences.currency || "USD",
      emailNotifications: user.preferences.emailNotifications,
      marketingEmails: user.preferences.marketingEmails,
      orderUpdates: user.preferences.orderUpdates,
    });

    if (persistedTheme === null) {
      setTheme(user.preferences.theme);
    }
  }, [form, setTheme, user?.preferences]);

  useEffect(() => {
    const selected = form.getValues("theme");
    const activeTheme = theme === "light" || theme === "dark" || theme === "system" ? theme : "system";
    if (selected !== activeTheme) {
      form.setValue("theme", activeTheme, { shouldDirty: false, shouldValidate: true });
    }
  }, [form, theme]);

  const onSubmit = async (values: SettingsPreferencesInput) => {
    try {
      await patchPreferences(values);
      setTheme(values.theme);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("greenmind-theme", values.theme);
      }
      form.reset(values);
      await setSelectedCurrency(values.currency, { persistToServer: false });
      await me();
      toast.success(t.t("preferences.saved"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("preferences.saveFailed"));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#163c31] dark:text-zinc-100">{t.t("preferences.appearance")}</h3>
          <FormField
            control={form.control}
            name="theme"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={authFieldLabelClassName}>{t.t("preferences.theme")}</FormLabel>
                <div className="flex flex-wrap gap-2">
                  {themes.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => {
                        field.onChange(t.value);
                        setTheme(t.value);
                        if (typeof window !== "undefined") {
                          window.localStorage.setItem("greenmind-theme", t.value);
                        }
                      }}
                      className={cn(
                        "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                        field.value === t.value
                          ? "border-[#163c31] bg-[#e8f5f0] text-[#163c31] dark:border-emerald-400/60 dark:bg-emerald-900/30 dark:text-emerald-200"
                          : "border-[#d6e8e3] bg-white text-[#56756c] hover:border-[#c5e8dc] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={authFieldLabelClassName}>{t.t("preferences.currency")}</FormLabel>
                <div className="flex flex-wrap gap-2">
                  {currencies.map((currency) => (
                    <button
                      key={currency.value}
                      type="button"
                      onClick={() => field.onChange(currency.value)}
                      className={cn(
                        "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                        field.value === currency.value
                          ? "border-[#163c31] bg-[#e8f5f0] text-[#163c31] dark:border-emerald-400/60 dark:bg-emerald-900/30 dark:text-emerald-200"
                          : "border-[#d6e8e3] bg-white text-[#56756c] hover:border-[#c5e8dc] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                      )}
                    >
                      {currency.value}
                    </button>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-[#163c31] dark:text-zinc-100">{t.t("preferences.notifications")}</h3>
          <FormField
            control={form.control}
            name="emailNotifications"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-xl border border-[#e8f2ee] px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div>
                  <FormLabel className="text-[#163c31]! dark:text-zinc-100!">{t.t("preferences.emailNotifications")}</FormLabel>
                  <p className="text-xs text-[#6b9084] dark:text-zinc-400">{t.t("preferences.emailNotificationsHint")}</p>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="marketingEmails"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-xl border border-[#e8f2ee] px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div>
                  <FormLabel className="text-[#163c31]! dark:text-zinc-100!">{t.t("preferences.marketingEmails")}</FormLabel>
                  <p className="text-xs text-[#6b9084] dark:text-zinc-400">{t.t("preferences.marketingEmailsHint")}</p>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="orderUpdates"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-xl border border-[#e8f2ee] px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div>
                  <FormLabel className="text-[#163c31]! dark:text-zinc-100!">{t.t("preferences.orderUpdates")}</FormLabel>
                  <p className="text-xs text-[#6b9084] dark:text-zinc-400">{t.t("preferences.orderUpdatesHint")}</p>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="rounded-xl border border-zinc-300 bg-white text-black hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-600 dark:bg-white dark:text-black dark:hover:bg-zinc-100"
        >
          {form.formState.isSubmitting ? t.t("preferences.saving") : t.t("preferences.savePreferences")}
        </Button>
      </form>
    </Form>
  );
}
