"use client";

import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useScopedI18n } from "@/i18n/provider";

type ProductSettingsSidebarProps = {
  status: "active" | "draft" | "archived";
  isBestSeller: boolean;
  isFeatured: boolean;
  onStatusChange: (value: "active" | "draft" | "archived") => void;
  onBestSellerChange: (value: boolean) => void;
  onFeaturedChange: (value: boolean) => void;
  submitting: boolean;
  loading?: boolean;
  saveLabel?: string;
};

export function ProductSettingsSidebar({
  status,
  isBestSeller,
  isFeatured,
  onStatusChange,
  onBestSellerChange,
  onFeaturedChange,
  submitting,
  loading,
  saveLabel,
}: ProductSettingsSidebarProps) {
  const adminT = useScopedI18n("admin");

  return (
    <section className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
      <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/40 p-3">
        <Label className="text-xs uppercase tracking-[0.14em] text-zinc-500">{adminT.t("productForm.sidebar.status")}</Label>
        <Select value={status} onValueChange={(value) => onStatusChange(value as "active" | "draft" | "archived")}>
          <SelectTrigger className="h-11 rounded-xl border-zinc-200">
            <SelectValue placeholder={adminT.t("productForm.sidebar.selectStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">{adminT.t("productForm.sidebar.active")}</SelectItem>
            <SelectItem value="draft">{adminT.t("productForm.sidebar.draft")}</SelectItem>
            <SelectItem value="archived">{adminT.t("productForm.sidebar.archived")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
        <div>
          <p className="text-sm font-medium text-zinc-900">{adminT.t("productForm.sidebar.bestSeller")}</p>
          <p className="text-xs text-zinc-500">{adminT.t("productForm.sidebar.bestSellerHint")}</p>
        </div>
        <Switch checked={isBestSeller} onCheckedChange={onBestSellerChange} />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
        <div>
          <p className="text-sm font-medium text-zinc-900">{adminT.t("productForm.sidebar.featured")}</p>
          <p className="text-xs text-zinc-500">{adminT.t("productForm.sidebar.featuredHint")}</p>
        </div>
        <Switch checked={isFeatured} onCheckedChange={onFeaturedChange} />
      </div>

      <Button type="submit" disabled={submitting || Boolean(loading)} className="h-11 w-full rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
        <Save className="mr-2 h-4 w-4" />
        {submitting ? adminT.t("productForm.sidebar.saving") : loading ? adminT.t("productForm.sidebar.loading") : saveLabel || adminT.t("productsPage.saveProduct")}
      </Button>
    </section>
  );
}
