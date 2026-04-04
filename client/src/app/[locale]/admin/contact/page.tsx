"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, MailOpen, Reply, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  deleteAdminContactMessageApi,
  getAdminContactMessageByIdApi,
  getAdminContactMessagesApi,
  updateAdminContactMessageStatusApi,
} from "@/features/admin/api";
import type { AdminContactMessage, AdminContactStatus } from "@/features/admin/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebounce } from "@/hooks/useDebounce";
import { useScopedI18n } from "@/i18n/provider";

const statusTone: Record<AdminContactStatus, string> = {
  new: "bg-emerald-100 text-emerald-700",
  read: "bg-sky-100 text-sky-700",
  replied: "bg-amber-100 text-amber-700",
  archived: "bg-zinc-100 text-zinc-700",
};

export default function AdminContactMessagesPage() {
  const t = useScopedI18n("admin");
  const [items, setItems] = useState<AdminContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 350);
  const [statusFilter, setStatusFilter] = useState<"all" | AdminContactStatus>("all");
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [viewOpen, setViewOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeMessage, setActiveMessage] = useState<AdminContactMessage | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const tRef = useRef(t);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const formatDateLocal = (value?: string) => {
    if (!value) return "-";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "-";
    return parsed.toLocaleDateString(t.locale, { month: "short", day: "numeric", year: "numeric" });
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminContactMessagesApi({ q: debouncedQuery, status: statusFilter });
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setItems([]);
      setError(err instanceof Error ? err.message : tRef.current.t("messagesPage.errors.load"));
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, statusFilter]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const summary = useMemo(() => {
    const counts = { total: items.length, new: 0, read: 0, replied: 0, archived: 0 };
    for (const item of items) {
      counts[item.status] += 1;
    }
    return counts;
  }, [items]);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const paginatedItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, page]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);
  const startItem = items.length === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, items.length);

  const openDetail = async (id: string) => {
    setActiveId(id);
    setViewOpen(true);
    setLoadingDetail(true);
    try {
      const detail = await getAdminContactMessageByIdApi(id);
      setActiveMessage(detail);
    } catch (err) {
      setActiveMessage(null);
      toast.error(err instanceof Error ? err.message : t.t("messagesPage.errors.loadDetail"));
    } finally {
      setLoadingDetail(false);
    }
  };

  const updateStatus = async (id: string, status: AdminContactStatus) => {
    try {
      const updated = await updateAdminContactMessageStatusApi(id, status);
      setItems((prev) => prev.map((item) => (item._id === id ? updated : item)));
      if (activeMessage?._id === id) setActiveMessage(updated);
      toast.success(t.t("messagesPage.statusUpdated", { status: t.t(`statuses.${status}`) }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.t("messagesPage.errors.updateStatus"));
    }
  };

  const removeMessage = async (id: string) => {
    const confirmed = window.confirm(t.t("messagesPage.confirmDelete"));
    if (!confirmed) return;

    try {
      await deleteAdminContactMessageApi(id);
      setItems((prev) => prev.filter((item) => item._id !== id));
      if (activeMessage?._id === id) {
        setActiveMessage(null);
        setViewOpen(false);
      }
      toast.success(t.t("messagesPage.deleted"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.t("messagesPage.errors.delete"));
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("messagesPage.inbox")}</p>
          <h2 className="text-2xl font-bold text-zinc-900">{t.t("messagesPage.title")}</h2>
          <p className="text-sm text-zinc-500">{t.t("messagesPage.subtitle")}</p>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.t("messagesPage.searchPlaceholder")}
              className="h-10 rounded-xl border-zinc-200 pl-9"
            />
          </div>

          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as "all" | AdminContactStatus)}>
            <SelectTrigger className="h-10 rounded-xl border-zinc-200">
              <SelectValue placeholder={t.t("shared.filterByStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.t("shared.allStatuses")}</SelectItem>
              <SelectItem value="new">{t.t("statuses.new")}</SelectItem>
              <SelectItem value="read">{t.t("statuses.read")}</SelectItem>
              <SelectItem value="replied">{t.t("statuses.replied")}</SelectItem>
              <SelectItem value="archived">{t.t("statuses.archived")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-4 grid gap-2 text-sm text-zinc-600 sm:grid-cols-5">
          <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">{t.t("messagesPage.total")}: <span className="font-semibold text-zinc-900">{summary.total}</span></p>
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">{t.t("statuses.new")}: <span className="font-semibold text-emerald-800">{summary.new}</span></p>
          <p className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2">{t.t("statuses.read")}: <span className="font-semibold text-sky-800">{summary.read}</span></p>
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">{t.t("statuses.replied")}: <span className="font-semibold text-amber-800">{summary.replied}</span></p>
          <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">{t.t("statuses.archived")}: <span className="font-semibold text-zinc-800">{summary.archived}</span></p>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        {error ? <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.t("messagesPage.columns.sender")}</TableHead>
              <TableHead>{t.t("messagesPage.columns.email")}</TableHead>
              <TableHead>{t.t("messagesPage.columns.subject")}</TableHead>
              <TableHead>{t.t("messagesPage.columns.date")}</TableHead>
              <TableHead>{t.t("messagesPage.columns.status")}</TableHead>
              <TableHead className="text-right">{t.t("messagesPage.columns.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-zinc-500">{t.t("messagesPage.loading")}</TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-zinc-500">{t.t("messagesPage.empty")}</TableCell>
              </TableRow>
            ) : paginatedItems.map((item) => (
              <TableRow key={item._id}>
                <TableCell className="font-semibold text-zinc-900">{item.fullName}</TableCell>
                <TableCell>{item.email}</TableCell>
                <TableCell>
                  <p className="max-w-65 truncate">{item.subject}</p>
                </TableCell>
                <TableCell>{formatDateLocal(item.createdAt)}</TableCell>
                <TableCell>
                  <Badge className={statusTone[item.status]}>{t.t(`statuses.${item.status}`)}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => void openDetail(item._id)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => void updateStatus(item._id, "read")}>
                      <MailOpen className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => void updateStatus(item._id, "replied")}>
                      <Reply className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 rounded-lg text-xs" onClick={() => void updateStatus(item._id, "archived")}>
                      {t.t("shared.archive")}
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-rose-500" onClick={() => void removeMessage(item._id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {!loading && items.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">{startItem}-{endItem} / {items.length}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-lg border-zinc-200"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                Prev
              </Button>
              {pageNumbers.map((pageNumber) => (
                <Button
                  key={pageNumber}
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`min-w-9 rounded-lg ${pageNumber === page ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-zinc-200 text-zinc-700"}`}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </Button>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-lg border-zinc-200"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}
      </section>

      <Dialog
        open={viewOpen}
        onOpenChange={(open) => {
          setViewOpen(open);
          if (!open) {
            setActiveId(null);
            setActiveMessage(null);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-zinc-200 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t.t("messagesPage.details.title")}</DialogTitle>
            <DialogDescription>
              {activeId ? t.t("messagesPage.details.id", { id: activeId }) : t.t("messagesPage.details.openHint")}
            </DialogDescription>
          </DialogHeader>

          {loadingDetail ? (
            <div className="space-y-2 py-2">
              <div className="h-10 animate-pulse rounded bg-zinc-100" />
              <div className="h-10 animate-pulse rounded bg-zinc-100" />
              <div className="h-40 animate-pulse rounded bg-zinc-100" />
            </div>
          ) : !activeMessage ? (
            <p className="py-4 text-sm text-zinc-600">{t.t("messagesPage.details.notLoaded")}</p>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                  <p className="text-xs text-zinc-500">{t.t("messagesPage.columns.sender")}</p>
                  <p className="font-semibold text-zinc-900">{activeMessage.fullName}</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                  <p className="text-xs text-zinc-500">{t.t("messagesPage.columns.email")}</p>
                  <p className="font-semibold text-zinc-900">{activeMessage.email}</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                  <p className="text-xs text-zinc-500">{t.t("messagesPage.details.phone")}</p>
                  <p className="font-semibold text-zinc-900">{activeMessage.phone || "-"}</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                  <p className="text-xs text-zinc-500">{t.t("messagesPage.details.company")}</p>
                  <p className="font-semibold text-zinc-900">{activeMessage.company || "-"}</p>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 p-3">
                <p className="text-xs text-zinc-500">{t.t("messagesPage.columns.subject")}</p>
                <p className="font-semibold text-zinc-900">{activeMessage.subject}</p>
              </div>

              <div className="rounded-xl border border-zinc-200 p-3">
                <p className="mb-2 text-xs text-zinc-500">{t.t("messagesPage.details.message")}</p>
                <p className="whitespace-pre-wrap text-sm text-zinc-700">{activeMessage.message}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span>{t.t("messagesPage.details.submitted")}: {formatDateLocal(activeMessage.createdAt)}</span>
                  <Badge className={statusTone[activeMessage.status]}>{t.t(`statuses.${activeMessage.status}`)}</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => void updateStatus(activeMessage._id, "read")}>{t.t("messagesPage.markRead")}</Button>
                  <Button variant="outline" size="sm" onClick={() => void updateStatus(activeMessage._id, "replied")}>{t.t("messagesPage.reply")}</Button>
                  <Button variant="outline" size="sm" onClick={() => void updateStatus(activeMessage._id, "archived")}>{t.t("shared.archive")}</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
