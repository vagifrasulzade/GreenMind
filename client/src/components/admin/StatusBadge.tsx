import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  status: string;
};

const toneMap: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-700/30 dark:text-emerald-100",
  delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-700/30 dark:text-emerald-100",
  processing: "bg-sky-100 text-sky-800 dark:bg-sky-700/30 dark:text-sky-100",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-700/30 dark:text-amber-100",
  cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-700/30 dark:text-rose-100",
  blocked: "bg-rose-100 text-rose-800 dark:bg-rose-700/30 dark:text-rose-100",
  draft: "bg-zinc-100 text-zinc-800 dark:bg-zinc-700/40 dark:text-zinc-100",
  "low-stock": "bg-orange-100 text-orange-800 dark:bg-orange-700/30 dark:text-orange-100",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-black/10 px-2.5 py-1 text-[11px] font-semibold capitalize leading-none shadow-sm dark:border-white/10",
        toneMap[status] ?? "bg-zinc-100 text-zinc-800 dark:bg-zinc-700/40 dark:text-zinc-100"
      )}
    >
      {status.replace("-", " ")}
    </span>
  );
}
