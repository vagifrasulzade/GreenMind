import { ArrowUpRight } from "lucide-react";
import { useScopedI18n } from "@/i18n/provider";

type WeeklyPerformanceCardProps = {
  title?: string;
  subtitle?: string;
  value: string;
  trend: string;
  bars: number[];
};

export function WeeklyPerformanceCard({
  title,
  subtitle,
  value,
  trend,
  bars,
}: WeeklyPerformanceCardProps) {
  const t = useScopedI18n("admin");
  const titleText = title ?? t.t("weeklyPerformance.title");
  const subtitleText = subtitle ?? t.t("weeklyPerformance.subtitle");
  const max = Math.max(...bars, 1);

  return (
    <section className="rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{titleText}</h3>
          <p className="text-sm text-zinc-500">{subtitleText}</p>
        </div>
        <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{trend}</span>
      </div>

      <p className="text-3xl font-semibold tracking-[-0.02em] text-zinc-900">{value}</p>
      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
        <ArrowUpRight className="h-3.5 w-3.5" />
        {t.t("weeklyPerformance.strongerThanLastWeek")}
      </p>

      <div className="mt-5 grid grid-flow-col auto-cols-fr items-end gap-1.5 overflow-hidden">
        {bars.map((valuePoint, index) => (
          <span
            key={index}
            className="min-w-0 rounded-md bg-linear-to-t from-emerald-200 to-emerald-400/75"
            style={{ height: `${Math.max(16, (valuePoint / max) * 76)}px` }}
          />
        ))}
      </div>
    </section>
  );
}
