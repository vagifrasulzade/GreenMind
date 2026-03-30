"use client";

import { MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useScopedI18n } from "@/i18n/provider";

export type SavedAddress = {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  country: string;
  state?: string;
  city: string;
  line1: string;
  line2?: string;
  zip: string;
  isDefault?: boolean;
};

type AddressListProps = {
  addresses: SavedAddress[];
  onEdit: (a: SavedAddress) => void;
  onDelete: (id: string) => void;
};

export function AddressList({ addresses, onEdit, onDelete }: AddressListProps) {
  const t = useScopedI18n("dashboard");
  if (addresses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6e8e3] bg-[#f9fdfb] px-6 py-14 text-center">
        <MapPin className="mb-3 size-12 text-[#a8c9be]" strokeWidth={1.5} />
        <p className="font-medium text-[#163c31]">{t.t("addressList.emptyTitle")}</p>
        <p className="mt-1 text-sm text-[#56756c]">{t.t("addressList.emptySubtitle")}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {addresses.map((a) => (
        <div
          key={a._id}
          className={cn(
            "relative rounded-2xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md",
            a.isDefault ? "border-[#b8e0d4]" : "border-[#e8f2ee]"
          )}
        >
          {a.isDefault ? (
            <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#e8f5f0] px-2 py-0.5 text-[11px] font-semibold text-[#21463a]">
              <Star className="size-3" />
              {t.t("addressList.defaultBadge")}
            </span>
          ) : null}
          <p className="font-semibold text-[#163c31]">{a.label}</p>
          <p className="mt-1 text-sm text-[#56756c]">{a.fullName}</p>
          <p className="text-sm text-[#56756c]">{a.phone}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#163c31]">
            {a.line1}
            {a.line2 ? `, ${a.line2}` : ""}
            <br />
            {a.city}
            {a.state ? `, ${a.state}` : ""} {a.zip}
            <br />
            {a.country}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" className="rounded-xl border-[#d6e8e3]" onClick={() => onEdit(a)}>
              {t.t("addressList.edit")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="rounded-xl text-[#8b3a3a] hover:bg-[#fff5f5]"
              onClick={() => onDelete(a._id)}
            >
              {t.t("addressList.delete")}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
