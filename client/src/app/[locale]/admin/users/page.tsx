"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { User } from "lucide-react";
import { Search, ShieldCheck } from "lucide-react";

import { StatusBadge } from "@/components/admin/StatusBadge";
import { getAdminUsersApi, updateAdminUserApi } from "@/features/admin/api";
import type { AdminUser } from "@/features/admin/types";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAvatarGradientClass, getInitials } from "@/lib/initials";
import { useScopedI18n } from "@/i18n/provider";

export default function AdminUsersPage() {
  const t = useScopedI18n("admin");
  const [items, setItems] = useState<Array<{ id: string; name: string; email: string; role: "Admin" | "Customer"; joinedAt: string; status: "active"; avatar: string }>>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const apiUsers = await getAdminUsersApi();
      if (Array.isArray(apiUsers)) {
        setItems(
          apiUsers.map((user: AdminUser) => ({
            id: user._id,
            name: user.name || t.t("usersPage.unknown"),
            email: user.email || "-",
            role: user.role === "admin" ? "Admin" : "Customer",
            joinedAt: user.createdAt
              ? new Date(user.createdAt).toLocaleDateString(t.locale, { month: "short", day: "numeric", year: "numeric" })
              : "-",
            status: "active",
            avatar: user.avatarUrl || "",
          }))
        );
      } else {
        setItems([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t.t("usersPage.errors.load"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const filtered = useMemo(
    () => items.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase())),
    [items, q]
  );

  const toggleRole = async (id: string, currentRole: string) => {
    try {
      await updateAdminUserApi(id, { role: currentRole === "Admin" ? "user" : "admin" });
      await load();
    } catch {
      // no-op in demo fallback mode
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900">{t.t("usersPage.title")}</h2>
            <p className="text-sm text-zinc-500">{t.t("usersPage.subtitle")}</p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.t("usersPage.searchPlaceholder")} className="h-10 rounded-xl border-zinc-200 pl-9" />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        {error ? <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.t("usersPage.columns.user")}</TableHead>
              <TableHead>{t.t("usersPage.columns.email")}</TableHead>
              <TableHead>{t.t("usersPage.columns.role")}</TableHead>
              <TableHead>{t.t("usersPage.columns.joined")}</TableHead>
              <TableHead>{t.t("usersPage.columns.status")}</TableHead>
              <TableHead className="text-right">{t.t("usersPage.columns.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-zinc-500">{t.t("usersPage.loading")}</TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-zinc-500">{t.t("usersPage.empty")}</TableCell>
              </TableRow>
            ) : filtered.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 rounded-xl ring-1 ring-zinc-200/80">
                      {user.avatar ? <AvatarImage src={user.avatar} alt={user.name} className="rounded-xl object-cover" /> : null}
                      <AvatarFallback className={`rounded-xl font-semibold text-white ${getAvatarGradientClass(user.name)}`}>
                        {user.name.trim() ? getInitials(user.name) : <User className="h-4 w-4" />}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-zinc-900">{user.name}</span>
                  </div>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.role === "Admin" ? t.t("usersPage.adminRole") : t.t("usersPage.customerRole")}</TableCell>
                <TableCell>{user.joinedAt}</TableCell>
                <TableCell>
                  <StatusBadge status={user.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => void toggleRole(user.id, user.role)}>
                    <ShieldCheck className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
