import { CalendarClock } from "lucide-react";
import { useScopedI18n } from "@/i18n/provider";

type ScheduleItem = {
  title: string;
  at: string;
  tone?: "green" | "blue" | "amber";
};

type ScheduleCardProps = {
  items: ScheduleItem[];
  title?: string;
  subtitle?: string;
  emptyText?: string;
};

const toneClassMap: Record<NonNullable<ScheduleItem["tone"]>, string> = {
  green: "bg-emerald-500",
  blue: "bg-sky-500",
  amber: "bg-amber-500",
};

export function ScheduleCard({ items, title, subtitle, emptyText }: ScheduleCardProps) {
  const t = useScopedI18n("admin");
  const titleText = title ?? t.t("pendingActions");
  const subtitleText = subtitle ?? t.t("pendingActionsDesc");
  const emptyTextFinal = emptyText ?? t.t("noPendingActions");
  return (
    <section className="flex h-full min-h-80 flex-col rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{titleText}</h3>
          <p className="text-sm text-zinc-500">{subtitleText}</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700">
          <CalendarClock className="h-4 w-4" />
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const toneClass = toneClassMap[item.tone ?? "green"];
          return (
            <article
              key={`${item.title}-${item.at}`}
              className="grid min-h-16.5 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-zinc-100 px-3 py-2.5"
            >
              <span className={`h-2.5 w-2.5 rounded-full ${toneClass}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold leading-5 text-zinc-900">{item.title}</p>
                <p className="text-xs leading-4 text-zinc-500">{item.at}</p>
              </div>
            </article>
          );
        })}
        {items.length === 0 ? <p className="rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-4 text-sm text-zinc-500">{emptyTextFinal}</p> : null}
      </div>
    </section>
  );
}
