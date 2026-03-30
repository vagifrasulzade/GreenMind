import { CalendarDays } from "lucide-react";
import { useScopedI18n } from "@/i18n/provider";

export function DashboardHeader() {
  const t = useScopedI18n("admin");
  return (
    <div className="gm-surface-elevated p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="gm-title text-3xl font-semibold">{t.t("dashboardHeader.title")}</h1>
          <p className="mt-1.5 text-sm text-zinc-500">{t.t("dashboardHeader.subtitle")}</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-white">
          <CalendarDays className="h-4 w-4" />
          {t.t("dashboardHeader.last30Days")}
        </button>
      </div>
    </div>
  );
}
