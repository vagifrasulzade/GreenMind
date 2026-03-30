"use client";

import { useState } from "react";
import { MoreHorizontal, Trash2 } from "lucide-react";

import { updateAdminOrderStatusApi } from "@/features/admin/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { OrderItem } from "@/components/admin/admin-data";
import { useScopedI18n } from "@/i18n/provider";

type OrdersTableProps = {
  orders: OrderItem[];
  onDelete?: (order: OrderItem) => Promise<void>;
};

export function OrdersTable({ orders, onDelete }: OrdersTableProps) {
  const t = useScopedI18n("admin");
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);

  const updateStatus = async (order: OrderItem, status: string) => {
    if (!order.rawId) return;
    setPendingOrderId(order.rawId);
    try {
      await updateAdminOrderStatusApi(order.rawId, { status });
    } catch {
      // Silent fail for demo mode.
    } finally {
      setPendingOrderId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-(--gm-border-soft) bg-white p-5 shadow-(--gm-shadow-sm)">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold tracking-[-0.01em] text-zinc-900">{t.t("ordersTable.title")}</h3>
          <p className="text-xs text-zinc-500">{t.t("ordersTable.subtitle")}</p>
        </div>
        <Button variant="outline" className="rounded-xl border-zinc-200 bg-zinc-50 hover:bg-white">
          {t.t("shared.viewAll")}
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t.t("ordersTable.columns.orderId")}</TableHead>
            <TableHead>{t.t("ordersTable.columns.customer")}</TableHead>
            <TableHead>{t.t("ordersTable.columns.status")}</TableHead>
            <TableHead>{t.t("ordersTable.columns.total")}</TableHead>
            <TableHead>{t.t("ordersTable.columns.date")}</TableHead>
            <TableHead className="text-right">{t.t("ordersTable.columns.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-semibold text-zinc-900">{order.id}</TableCell>
              <TableCell>{order.customer}</TableCell>
              <TableCell>
                <StatusBadge status={order.status} />
              </TableCell>
              <TableCell>{order.total}</TableCell>
              <TableCell className="text-zinc-500">{order.date}</TableCell>
              <TableCell className="text-right">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-2xl">
                    <DialogHeader>
                      <DialogTitle>{order.id}</DialogTitle>
                      <DialogDescription>{t.t("ordersTable.quickPreview")}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-2 text-sm text-zinc-600">
                      <p>
                        <span className="font-medium text-zinc-900">{t.t("ordersTable.columns.customer")}:</span> {order.customer}
                      </p>
                      <p>
                        <span className="font-medium text-zinc-900">{t.t("ordersTable.columns.total")}:</span> {order.total}
                      </p>
                      <p>
                        <span className="font-medium text-zinc-900">{t.t("ordersTable.columns.date")}:</span> {order.date}
                      </p>
                      <div className="pt-1">
                        <StatusBadge status={order.status} />
                      </div>

                      <div className="pt-2">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">{t.t("ordersTable.updateStatus")}</p>
                        <Select onValueChange={(value) => void updateStatus(order, value)}>
                          <SelectTrigger className="h-10 rounded-xl border-zinc-200">
                            <SelectValue placeholder={t.t("ordersTable.chooseStatus")} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="processing">{t.t("statuses.processing")}</SelectItem>
                            <SelectItem value="shipped">{t.t("ordersTable.shipped")}</SelectItem>
                            <SelectItem value="delivered">{t.t("statuses.delivered")}</SelectItem>
                            <SelectItem value="cancelled">{t.t("statuses.cancelled")}</SelectItem>
                          </SelectContent>
                        </Select>
                        {pendingOrderId === order.rawId ? <p className="mt-2 text-xs text-zinc-500">{t.t("shared.updating")}</p> : null}
                      </div>

                      {onDelete ? (
                        <div className="pt-3">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50"
                            onClick={() => void onDelete(order)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t.t("ordersTable.deleteOrder")}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </DialogContent>
                </Dialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
