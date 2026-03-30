type CategoryDistributionItem = {
  label: string;
  value: number;
  tone: string;
};

import { useScopedI18n } from "@/i18n/provider";

type CategoryDistributionCardProps = {
  title?: string;
  subtitle?: string;
  items: CategoryDistributionItem[];
  onClear?: () => void;
};

export function CategoryDistributionCard({
  title,
  subtitle,
  items,
  onClear,
}: CategoryDistributionCardProps) {
  const t = useScopedI18n("admin");
  const titleText = title ?? t.t("categoryDistribution.title");
  const subtitleText = subtitle ?? t.t("categoryDistribution.subtitle");
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="flex h-full min-h-80 flex-col rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
      <div className="mb-3">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{titleText}</h3>
            <p className="text-sm text-zinc-500">{subtitleText}</p>
          </div>
          {onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="ml-3 inline-flex items-center rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700"
            >
              {t.t("shared.clear")}
            </button>
          ) : null}
        </div>
      </div>

      <div className="space-y-3.5">
        {items.map((item) => {
          const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <article key={item.label} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${item.tone}`} />
                  <span className="font-medium text-zinc-700">{item.label}</span>
                </div>
                <span className="font-semibold text-zinc-900">{percentage}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-zinc-100">
                <div className={`h-2.5 rounded-full ${item.tone}`} style={{ width: `${percentage}%` }} />
              </div>
            </article>
          );
        })}
        {items.length === 0 ? (
          <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-4 text-sm text-zinc-500">{t.t("categoryDistribution.empty")}</p>
        ) : null}
      </div>
    </section>
  );
}
