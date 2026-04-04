"use client";

import { useEffect, useState } from "react";
import { MapPin, Pencil, Trash2, Check, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { AddressForm } from "@/components/forms/address-form";
import type { SavedAddress } from "@/components/sections/address-list";
import { deleteAddress } from "@/lib/account-api";
import { useScopedI18n } from "@/i18n/provider";

type AddressCardsStepProps = {
  title: string;
  description?: string;
  addresses: SavedAddress[];
  selectedAddressId: string | null;
  onSelectAddressId: (id: string) => void;
  /** Called after add/edit/delete so parent can re-fetch. */
  onReload: () => Promise<void>;
  /** Whether parent step is billing (different copy/validation feel). */
  tone?: "shipping" | "billing";
};

function AddressLabel({ address }: { address: SavedAddress }) {
  return (
    <div className="space-y-1">
      <p className="truncate font-semibold text-[#163c31]">{address.label}</p>
      <p className="text-sm text-[#5d776b]">
        {address.fullName} · {address.phone}
      </p>
    </div>
  );
}

export function AddressCardsStep({
  title,
  description,
  addresses,
  selectedAddressId,
  onSelectAddressId,
  onReload,
  tone = "shipping",
}: AddressCardsStepProps) {
  const t = useScopedI18n("checkout");
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<SavedAddress | null>(null);

  useEffect(() => {
    // If parent hasn't selected anything yet, default to a card that parent marks default.
    if (selectedAddressId) return;
    const defaultAddress = addresses.find((a) => a.isDefault);
    if (defaultAddress) onSelectAddressId(defaultAddress._id);
    else if (addresses[0]) onSelectAddressId(addresses[0]._id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addresses, selectedAddressId]);

  const onDelete = async (id: string) => {
    try {
      await deleteAddress(id);
      toast.success(t.t("addressStep.removed"));
      await onReload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("addressStep.deleteFailed"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 border-b border-[#dce8e1] pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight text-[#163c31]">{title}</h2>
          {description ? <p className="text-sm text-[#5d776b]">{description}</p> : null}
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            className="rounded-full bg-[#1f5a45] font-semibold text-white hover:bg-[#184a39]"
            onClick={() => setAddOpen(true)}
          >
            {t.t("addressStep.addNew")}
          </Button>
        </div>
      </div>

      {addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6e3dc] bg-[#f8fbf8] px-6 py-14 text-center">
          <MapPin className="mb-3 size-12 text-[#9dbeb1]" strokeWidth={1.5} />
          <p className="font-medium text-[#163c31]">{t.t(tone === "billing" ? "addressStep.noSavedBilling" : "addressStep.noSavedShipping")}</p>
          <p className="mt-1 text-sm text-[#56756c]">{t.t("addressStep.addToContinue")}</p>
        </div>
      ) : null}

      {addresses.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => {
            const isSelected = a._id === selectedAddressId;
            return (
              <div
                key={a._id}
                className={cn(
                  "group relative rounded-2xl border bg-white p-5 shadow-[0_3px_10px_rgba(21,56,43,0.05)] transition-shadow",
                  "hover:shadow-[0_6px_14px_rgba(21,56,43,0.07)]",
                  isSelected ? "border-[#95b9a9] ring-4 ring-[#e3f0e9]/80" : a.isDefault ? "border-[#bfd8cb]" : "border-[#dce8e1]"
                )}
              >
                {a.isDefault ? (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#e7f2eb] px-2 py-0.5 text-[11px] font-semibold text-[#24533f]">
                    <Star className="size-3" />
                    {t.t("addressStep.default")}
                  </span>
                ) : null}

                <div className={cn(a.isDefault ? "pt-6" : "")}>
                  <div className="flex items-start justify-between gap-4">
                    <AddressLabel address={a} />
                    <div className={cn("mt-0.5 flex size-9 items-center justify-center rounded-xl border bg-white", isSelected ? "border-[#95b9a9] text-[#1f5a45]" : "border-[#dce8e1] text-[#8aa096]")}>
                      {isSelected ? <Check className="size-4" /> : <span className="text-sm font-bold"> </span>}
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#163c31]">
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}
                    <br />
                    {a.city}
                    {a.state ? `, ${a.state}` : ""} {a.zip}
                    <br />
                    {a.country}
                  </p>

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        "h-10 rounded-xl border-[#d6e8e3] text-[#21463a] hover:bg-[#f0faf6]",
                        isSelected && "border-[#95b9a9] bg-[#eef5f1]"
                      )}
                      onClick={() => onSelectAddressId(a._id)}
                    >
                      {t.t("addressStep.useThis")}
                    </Button>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-10 w-10 rounded-xl text-[#163c31] hover:bg-[#eef5f1]"
                        onClick={() => setEditing(a)}
                        aria-label={t.t("addressStep.edit")}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-10 w-10 rounded-xl text-[#8b3a3a] hover:bg-[#fff5f5]"
                        onClick={() => void onDelete(a._id)}
                        aria-label={t.t("addressStep.delete")}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#dce8e1] bg-white text-[#356b5a] shadow-lg sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-[#2d6b58]">{t.t("addressStep.new")}</DialogTitle>
          </DialogHeader>
          <AddressForm
            onDone={async () => {
              setAddOpen(false);
              await onReload();
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#dce8e1] bg-white text-[#356b5a] shadow-lg sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-[#2d6b58]">{t.t("addressStep.editAddress")}</DialogTitle>
          </DialogHeader>
          {editing ? (
            <AddressForm
              key={editing._id}
              defaultValues={{ ...editing, _id: editing._id }}
              onDone={async () => {
                setEditing(null);
                await onReload();
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

