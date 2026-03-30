"use client";

import { useEffect, useState } from "react";
import { MonitorCog, MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { getAdminSettingsApi, updateAdminPasswordApi, updateAdminSettingsApi } from "@/features/admin/api";
import {
  adminSettingsSchema,
  type AdminSettingsFormInput,
  type AdminSettingsInput,
} from "@/lib/validations/admin-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useScopedI18n } from "@/i18n/provider";
import { useCurrencyStore } from "@/store/currency.store";

export default function AdminSettingsPage() {
  const adminT = useScopedI18n("admin");
  const { theme, setTheme } = useTheme();
  const setSelectedCurrency = useCurrencyStore((s) => s.setSelectedCurrency);
  const [mounted, setMounted] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminSettingsFormInput, unknown, AdminSettingsInput>({
    resolver: zodResolver(adminSettingsSchema),
    defaultValues: {
      fullName: "",
      email: "",
      orderUpdates: true,
      stockAlerts: true,
      theme: "system",
      currency: "USD",
    },
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedTheme: "light" | "dark" | "system" =
    theme === "light" || theme === "dark" || theme === "system" ? theme : "system";

  useEffect(() => {
    if (!mounted) return;
    setValue("theme", selectedTheme);
  }, [mounted, selectedTheme, setValue]);

  useEffect(() => {
    if (!mounted) return;

    const load = async () => {
      try {
        const settings = await getAdminSettingsApi();
        setValue("fullName", settings.fullName);
        setValue("email", settings.email);
        setValue("orderUpdates", settings.orderUpdates);
        setValue("stockAlerts", settings.stockAlerts);
        setValue("currency", settings.currency || "USD");

        // Keep next-themes/localStorage as source of truth after first user choice.
        // Only hydrate from backend if there is no persisted local theme yet.
        const persistedTheme = window.localStorage.getItem("greenmind-theme");
        if (!persistedTheme && (settings.theme === "light" || settings.theme === "dark" || settings.theme === "system")) {
          setTheme(settings.theme);
          setValue("theme", settings.theme);
        }
      } catch {
        // keep defaults
      }
    };

    void load();
  }, [mounted, setTheme, setValue]);

  const saveSettings = async (values: AdminSettingsInput) => {
    setInfoMessage("");
    try {
      const res = await updateAdminSettingsApi(values);
      await setSelectedCurrency(values.currency, { persistToServer: false });
      setInfoMessage(res.message);
    } catch (error) {
      setInfoMessage(error instanceof Error ? error.message : adminT.t("settingsPage.errors.saveFailed"));
    }
  };

  const changePassword = async () => {
    setPasswordMessage("");
    try {
      const res = await updateAdminPasswordApi({ currentPassword, newPassword });
      setPasswordMessage(res.message || adminT.t("settingsPage.passwordUpdated"));
      setCurrentPassword("");
      setNewPassword("");
    } catch (error) {
      setPasswordMessage(error instanceof Error ? error.message : adminT.t("settingsPage.errors.passwordFailed"));
    }
  };

  return (
    <form onSubmit={handleSubmit(saveSettings)} className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-zinc-900">{adminT.t("settingsPage.title")}</h2>
        <p className="text-sm text-zinc-500">{adminT.t("settingsPage.subtitle")}</p>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-zinc-900">{adminT.t("settingsPage.profileTitle")}</h3>
          <div className="space-y-2">
            <Label htmlFor="fullName">{adminT.t("settingsPage.fullName")}</Label>
            <Input id="fullName" className="h-10 rounded-xl border-zinc-200" {...register("fullName")} />
            {errors.fullName ? <p className="text-xs text-rose-500">{errors.fullName.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{adminT.t("settingsPage.email")}</Label>
            <Input id="email" className="h-10 rounded-xl border-zinc-200" {...register("email")} />
            {errors.email ? <p className="text-xs text-rose-500">{errors.email.message}</p> : null}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-zinc-900">{adminT.t("settingsPage.notificationsTitle")}</h3>
          <div className="flex items-center justify-between rounded-xl border border-zinc-200 p-3">
            <div>
              <p className="text-sm font-medium text-zinc-900">{adminT.t("settingsPage.orderUpdates")}</p>
              <p className="text-xs text-zinc-500">{adminT.t("settingsPage.orderUpdatesHint")}</p>
            </div>
            <Switch checked={Boolean(watch("orderUpdates"))} onCheckedChange={(checked) => setValue("orderUpdates", checked)} />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-zinc-200 p-3">
            <div>
              <p className="text-sm font-medium text-zinc-900">{adminT.t("settingsPage.stockAlerts")}</p>
              <p className="text-xs text-zinc-500">{adminT.t("settingsPage.stockAlertsHint")}</p>
            </div>
            <Switch checked={Boolean(watch("stockAlerts"))} onCheckedChange={(checked) => setValue("stockAlerts", checked)} />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-zinc-900">{adminT.t("settingsPage.themeTitle")}</h3>
          <p className="text-sm text-zinc-500">{adminT.t("settingsPage.themeHint")}</p>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-2 dark:border-zinc-700 dark:bg-zinc-900/60">
            <div className="grid grid-cols-3 gap-2">
              {([
                { key: "light", label: adminT.t("settingsPage.themeLight"), icon: SunMedium },
                { key: "system", label: adminT.t("settingsPage.themeSystem"), icon: MonitorCog },
                { key: "dark", label: adminT.t("settingsPage.themeDark"), icon: MoonStar },
              ] as const).map((item) => {
                const selected = mounted ? selectedTheme === item.key : false;
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={!mounted}
                    onClick={() => {
                      setValue("theme", item.key, { shouldDirty: true, shouldValidate: true });
                      setTheme(item.key);
                    }}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-all ${
                      selected
                        ? "border-emerald-300 bg-emerald-50 font-semibold text-emerald-700 shadow-sm dark:border-emerald-400/45 dark:bg-emerald-500/20 dark:text-emerald-100 dark:shadow-[0_0_0_1px_rgba(52,211,153,0.12)]"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-emerald-200 hover:bg-emerald-50/50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:border-emerald-400/35 dark:hover:bg-zinc-700"
                    }`}
                  >
                    <item.icon className={`h-4 w-4 ${selected ? "text-emerald-700 dark:text-emerald-100" : "text-zinc-600 dark:text-zinc-200"}`} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="text-xs text-zinc-500">{adminT.t("settingsPage.themeSystemHelp")}</p>

          <div className="space-y-2 pt-2">
            <Label htmlFor="currency">{adminT.t("settingsPage.displayCurrency")}</Label>
            <select
              id="currency"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              value={watch("currency")}
              onChange={(e) => setValue("currency", e.target.value as AdminSettingsInput["currency"], { shouldDirty: true, shouldValidate: true })}
            >
              <option value="USD">USD</option>
              <option value="TRY">TRY</option>
              <option value="AZN">AZN</option>
              <option value="RUB">RUB</option>
            </select>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-zinc-900">{adminT.t("settingsPage.securityTitle")}</h3>
          <Input value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} type="password" placeholder={adminT.t("settingsPage.currentPassword")} className="h-10 rounded-xl border-zinc-200" />
          <Input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" placeholder={adminT.t("settingsPage.newPassword")} className="h-10 rounded-xl border-zinc-200" />
          <Button type="button" variant="outline" className="w-full rounded-xl border-zinc-200 justify-start" onClick={() => void changePassword()}>
            {adminT.t("settingsPage.updatePassword")}
          </Button>
          {passwordMessage ? <p className="text-xs text-zinc-500">{passwordMessage}</p> : null}
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting} className="rounded-xl bg-emerald-600 px-6 text-white hover:bg-emerald-700">
          {isSubmitting ? adminT.t("settingsPage.saving") : adminT.t("settingsPage.savePreferences")}
        </Button>
      </div>

      {infoMessage ? <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-900/35 dark:text-emerald-200">{infoMessage}</p> : null}
    </form>
  );
}
