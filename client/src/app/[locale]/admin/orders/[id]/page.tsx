"use client";

import { FormEvent, useState } from "react";
import { useScopedI18n } from "@/i18n/provider";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/axios";

export default function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const t = useScopedI18n("admin");
  const [status, setStatus] = useState("processing");
  const [trackingNumber, setTrackingNumber] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api.patch(`/orders/${params.id}/status`, { status, trackingNumber });
    alert(t.t("shared.updated"));
  };

  return (
    <form onSubmit={submit} className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-zinc-900">{t.t("orderDetailPage.title")}</h2>
        <p className="text-sm text-zinc-500">{t.t("orderDetailPage.orderId", { id: params.id })}</p>
      </section>

      <section className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="space-y-2">
          <Label>{t.t("shared.status")}</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-11 rounded-xl border-zinc-200">
              <SelectValue placeholder={t.t("orderDetailPage.selectStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="processing">{t.t("statuses.processing")}</SelectItem>
              <SelectItem value="shipped">{t.t("ordersTable.shipped")}</SelectItem>
              <SelectItem value="delivered">{t.t("statuses.delivered")}</SelectItem>
              <SelectItem value="cancelled">{t.t("statuses.cancelled")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tracking">{t.t("orderDetailPage.trackingNumber")}</Label>
          <Input
            id="tracking"
            className="h-11 rounded-xl border-zinc-200"
            placeholder={t.t("orderDetailPage.trackingPlaceholder")}
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
          />
        </div>

        <Button className="h-11 rounded-xl bg-emerald-600 px-5 text-white hover:bg-emerald-700">{t.t("shared.saveChanges")}</Button>
      </section>
    </form>
  );
}
