"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Search, UserRound } from "lucide-react";

import { StatusBadge } from "@/components/admin/StatusBadge";
import { getAdminUsersApi } from "@/features/admin/api";
import type { AdminUser } from "@/features/admin/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { localizedPath } from "@/lib/routes";
import { useScopedI18n } from "@/i18n/provider";

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  status: "active" | "blocked" | "pending";
  avatar: string;
};

export default function AdminCustomersPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale;
  const t = useScopedI18n("admin");
  const [items, setItems] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    const timeoutId = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);
        const apiUsers = await getAdminUsersApi();
        const rows = (Array.isArray(apiUsers) ? apiUsers : [])
          .filter((user: AdminUser) => user.role !== "admin")
          .map((user: AdminUser) => ({
            id: typeof user._id === "string" ? user._id : "",
            name: user.name || t.t("customersPage.unknown"),
            email: user.email || "-",
            joinedAt: user.createdAt
              ? new Date(user.createdAt).toLocaleDateString(locale || "en", { month: "short", day: "numeric", year: "numeric" })
              : "-",
            status: "active" as const,
            avatar: user.avatarUrl || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80",
          }))
          .filter((row) => Boolean(row.id));
        setItems(rows);
      } catch (e) {
        const msg = e instanceof Error ? e.message : t.t("customersPage.errors.load");
        setError(msg);
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const filtered = useMemo(
    () => items.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase())),
    [items, q]
  );

  useEffect(() => {
    setPage(1);
  }, [q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginatedUsers = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);
  const startItem = filtered.length === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, filtered.length);

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{t.t("customersPage.badge")}</p>
            <h2 className="text-2xl font-bold text-zinc-900">{t.t("customersPage.title")}</h2>
            <p className="text-sm text-zinc-500">{t.t("customersPage.subtitle")}</p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.t("customersPage.searchPlaceholder")} className="h-10 rounded-xl border-zinc-200 pl-9" />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-12 animate-pulse rounded-lg bg-zinc-100" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-zinc-100 bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
            <UserRound className="h-4 w-4" />
            {t.t("customersPage.empty")}
          </div>
        ) : (
          <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.t("customersPage.columns.customer")}</TableHead>
                <TableHead>{t.t("customersPage.columns.email")}</TableHead>
                <TableHead>{t.t("customersPage.columns.joined")}</TableHead>
                <TableHead>{t.t("customersPage.columns.status")}</TableHead>
                <TableHead className="text-right">{t.t("customersPage.columns.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Image src={user.avatar} alt={user.name} width={44} height={44} className="h-10 w-10 rounded-xl object-cover" />
                      <span className="font-semibold text-zinc-900">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.joinedAt}</TableCell>
                  <TableCell>
                    <StatusBadge status={user.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    {user.id ? (
                      <Button asChild variant="outline" size="sm" className="rounded-lg border-zinc-200">
                        <Link href={localizedPath(locale, "admin", "customers", user.id)}>{t.t("shared.view")}</Link>
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="rounded-lg border-zinc-200" disabled>
                        {t.t("shared.view")}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">{startItem}-{endItem} / {filtered.length}</p>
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
          </>
        )}
      </section>
    </div>
  );
}
