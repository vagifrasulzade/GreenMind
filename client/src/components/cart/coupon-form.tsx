import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useScopedI18n } from "@/i18n/provider";

type CouponFormProps = {
  value: string;
  disabled?: boolean;
  loading?: boolean;
  onChange: (value: string) => void;
  onApply: () => void;
};

export function CouponForm({ value, disabled = false, loading = false, onChange, onApply }: CouponFormProps) {
  const t = useScopedI18n("cart");

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#6a8a7f]">{t.t("couponCode")}</label>
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.t("couponCode")}
          disabled={disabled || loading}
          className="h-11 rounded-xl border-[#d5e8e1] bg-white"
        />
        <Button
          type="button"
          onClick={onApply}
          disabled={disabled || loading}
          className="h-11 rounded-xl bg-[#163c31] px-4 !text-white hover:bg-[#0f3027]"
        >
          {loading ? t.t("applying") : t.t("apply")}
        </Button>
      </div>
    </div>
  );
}