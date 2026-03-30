"use client";

import { useCallback, useEffect, useState } from "react";
import { AccountSectionHeader } from "@/components/account/account-section-header";
import { AddressForm } from "@/components/forms/address-form";
import { AddressList, type SavedAddress } from "@/components/sections/address-list";
import { getAddresses, deleteAddress } from "@/lib/account-api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useScopedI18n } from "@/i18n/provider";

export default function ProfileAddressesPage() {
  const t = useScopedI18n("dashboard");
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SavedAddress | null>(null);

  const load = useCallback(async () => {
    try {
      const data = (await getAddresses()) as SavedAddress[];
      setAddresses(Array.isArray(data) ? data : []);
    } catch {
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onDelete = async (id: string) => {
    try {
      await deleteAddress(id);
      toast.success(t.t("addressesPage.addressRemoved"));
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("addressesPage.deleteFailed"));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <AccountSectionHeader
          title={t.t("addresses")}
          description={t.t("addressesPage.description")}
        />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              type="button"
              className="rounded-full bg-[#163c31] font-semibold text-[#f4fbf8] hover:bg-[#0f3027] hover:text-white"
            >
              {t.t("addAddress")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#e8f2ee] bg-white text-[#356b5a] shadow-xl sm:max-w-lg dark:bg-white dark:text-[#356b5a]">
            <DialogHeader>
              <DialogTitle className="text-[#2d6b58]">{t.t("newAddress")}</DialogTitle>
            </DialogHeader>
            <AddressForm onDone={() => { setOpen(false); void load(); }} />
          </DialogContent>
        </Dialog>
      </div>

      {loading ? <p className="text-sm text-[#56756c]">{t.t("addressesPage.loading")}</p> : null}

      {!loading ? (
        <AddressList
          addresses={addresses}
          onEdit={(a) => setEditing(a)}
          onDelete={onDelete}
        />
      ) : null}

      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-[#e8f2ee] bg-white text-[#356b5a] shadow-xl sm:max-w-lg dark:bg-white dark:text-[#356b5a]">
          <DialogHeader>
            <DialogTitle className="text-[#2d6b58]">{t.t("editAddress")}</DialogTitle>
          </DialogHeader>
          {editing ? (
            <AddressForm
              key={editing._id}
              defaultValues={{ ...editing, _id: editing._id }}
              onDone={() => {
                setEditing(null);
                void load();
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Card className="rounded-2xl border-[#e0efe9] bg-[#fafdfc] shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm font-semibold text-[#163c31]">{t.t("addressesPage.tipsTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[#56756c]">
          {t.t("addressesPage.tipsDescription")}
        </CardContent>
      </Card>
    </div>
  );
}
