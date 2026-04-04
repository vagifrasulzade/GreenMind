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
      <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5d7d72]">{t.t("couponCode")}</label>
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.t("couponCode")}
          disabled={disabled || loading}
          className="h-11 rounded-xl border-[#cfe0d7] bg-white text-[#163c31] focus-visible:border-[#2a6a52] focus-visible:ring-[#d8ebe2]"
        />
        <Button
          type="button"
          onClick={onApply}
          disabled={disabled || loading}
          className="h-11 rounded-xl bg-[#1f5a45] px-4 text-white hover:bg-[#184a39]"
        >
          {loading ? t.t("applying") : t.t("apply")}
        </Button>
      </div>
    </div>
  );
}