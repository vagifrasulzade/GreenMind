"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  deleteAdminBlogPostApi,
  getAdminBlogPostsApi,
  updateAdminBlogPostApi,
} from "@/features/admin/api";
import type { AdminBlogPost } from "@/features/admin/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

function formatDate(value?: string | null, locale?: string) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(locale || "en", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminBlogPage() {
  const adminT = useScopedI18n("admin");
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";

  const [items, setItems] = useState<AdminBlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 350);
  const [status, setStatus] = useState<"all" | "draft" | "published">("all");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const tRef = useRef(adminT);

  useEffect(() => {
    tRef.current = adminT;
  }, [adminT]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminBlogPostsApi({ q: debouncedQ, status, limit: 100 });
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : tRef.current.t("blogPage.errors.load"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, status]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const summary = useMemo(() => {
    const published = items.filter((item) => item.status === "published").length;
    const draft = items.length - published;
    return { total: items.length, published, draft };
  }, [items]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQ, status]);

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const paginatedPosts = useMemo(() => {
    const start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, page]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);
  const startItem = items.length === 0 ? 0 : (page - 1) * perPage + 1;
  const endItem = Math.min(page * perPage, items.length);

  const removePost = async (id: string) => {
    const confirmed = window.confirm(adminT.t("blogPage.confirmDelete"));
    if (!confirmed) return;

    try {
      await deleteAdminBlogPostApi(id);
      toast.success(adminT.t("blogPage.deleted"));
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : adminT.t("blogPage.errors.delete"));
    }
  };

  const togglePublish = async (post: AdminBlogPost) => {
    try {
      const nextStatus = post.status === "published" ? "draft" : "published";
      await updateAdminBlogPostApi(post._id, { status: nextStatus });
      toast.success(nextStatus === "published" ? adminT.t("blogPage.postPublished") : adminT.t("blogPage.postUnpublished"));
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : adminT.t("blogPage.errors.status"));
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{adminT.t("blogPage.badge")}</p>
            <h2 className="text-2xl font-bold text-zinc-900">{adminT.t("blogPage.title")}</h2>
            <p className="text-sm text-zinc-500">{adminT.t("blogPage.subtitle")}</p>
          </div>
          <Link href={`/${locale}/admin/blog/create`}>
            <Button className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
              <Plus className="mr-2 h-4 w-4" />
              {adminT.t("blogPage.newPost")}
            </Button>
          </Link>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_190px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input value={q} onChange={(event) => setQ(event.target.value)} placeholder={adminT.t("blogPage.searchPlaceholder")} className="h-10 rounded-xl border-zinc-200 pl-9" />
          </div>
          <Select value={status} onValueChange={(value) => setStatus(value as "all" | "draft" | "published")}>
            <SelectTrigger className="h-10 rounded-xl border-zinc-200">
              <SelectValue placeholder={adminT.t("blogPage.status")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{adminT.t("blogPage.allStatuses")}</SelectItem>
              <SelectItem value="published">{adminT.t("blogPage.published")}</SelectItem>
              <SelectItem value="draft">{adminT.t("blogPage.draft")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-4 grid gap-2 text-sm text-zinc-600 sm:grid-cols-3">
          <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">{adminT.t("blogPage.total")}: <span className="font-semibold text-zinc-900">{summary.total}</span></p>
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">{adminT.t("blogPage.summaryPublished")}: <span className="font-semibold text-emerald-800">{summary.published}</span></p>
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">{adminT.t("blogPage.summaryDraft")}: <span className="font-semibold text-amber-800">{summary.draft}</span></p>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
        {error ? <p className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{adminT.t("blogPage.cover")}</TableHead>
              <TableHead>{adminT.t("blogPage.tableTitle")}</TableHead>
              <TableHead>{adminT.t("blogPage.category")}</TableHead>
              <TableHead>{adminT.t("blogPage.author")}</TableHead>
              <TableHead>{adminT.t("blogPage.status")}</TableHead>
              <TableHead>{adminT.t("blogPage.publishedAt")}</TableHead>
              <TableHead className="text-right">{adminT.t("blogPage.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-zinc-500">{adminT.t("blogPage.loading")}</TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-zinc-500">{adminT.t("blogPage.empty")}</TableCell>
              </TableRow>
            ) : (
              paginatedPosts.map((post) => (
                <TableRow key={post._id}>
                  <TableCell>
                    <div className="relative h-12 w-16 overflow-hidden rounded-lg bg-zinc-100">
                      <Image
                        src={post.coverImage || "/images/blog/default-blog-cover.jpg"}
                        alt={post.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-0.5">
                      <p className="max-w-[320px] truncate text-sm font-semibold text-zinc-900">{post.title}</p>
                      <p className="max-w-[320px] truncate text-xs text-zinc-500">/{post.slug}</p>
                    </div>
                  </TableCell>
                  <TableCell>{post.category || adminT.t("blogPage.general")}</TableCell>
                  <TableCell>{post.author || adminT.t("blogPage.defaultAuthor")}</TableCell>
                  <TableCell>
                    <Badge className={post.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>
                      {post.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(post.publishedAt, locale)}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/${locale}/blog/${post.slug}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/${locale}/admin/blog/${post._id}/edit`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" className="h-8 rounded-lg text-xs" onClick={() => void togglePublish(post)}>
                        {post.status === "published" ? adminT.t("blogPage.unpublish") : adminT.t("blogPage.publish")}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-rose-500" onClick={() => void removePost(post._id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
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
    </div>
  );
}
