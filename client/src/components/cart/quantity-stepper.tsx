import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useScopedI18n } from "@/i18n/provider";

type QuantityStepperProps = {
  value: number;
  disabled?: boolean;
  max?: number;
  onChange: (nextValue: number) => void;
};

export function QuantityStepper({ value, disabled = false, max, onChange }: QuantityStepperProps) {
  const t = useScopedI18n("cart");
  const safeMax = typeof max === "number" && Number.isFinite(max) ? Math.max(1, Math.floor(max)) : undefined;
  const atMax = typeof safeMax === "number" ? value >= safeMax : false;
  return (
    <div className="inline-flex items-center rounded-xl border border-[#d5e8e1] bg-white p-1 shadow-sm">
      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={disabled || value <= 1}
        className="size-8 rounded-lg text-[#32584c] hover:bg-[#eef8f4]"
        onClick={() => onChange(value - 1)}
        aria-label={t.t("decreaseQuantity")}
      >
        <Minus className="size-3.5" />
      </Button>

      <span className="inline-flex min-w-8 items-center justify-center text-sm font-semibold text-[#163c31]">{value}</span>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={disabled || atMax}
        className="size-8 rounded-lg text-[#32584c] hover:bg-[#eef8f4]"
        onClick={() => onChange(typeof safeMax === "number" ? Math.min(safeMax, value + 1) : value + 1)}
        aria-label={t.t("increaseQuantity")}
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}