"use client";

import { useEffect, useMemo, useState } from "react";
import { useRef } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { ImagePlus, Loader2, Save, Upload } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { AdminBlogInput } from "@/features/admin/types";
import { useScopedI18n } from "@/i18n/provider";

type BlogFormProps = {
  mode: "create" | "edit";
  title: string;
  description: string;
  initialData?: Partial<AdminBlogInput>;
  loadingInitial?: boolean;
  onSubmit: (values: AdminBlogInput) => Promise<void>;
  saveLabel?: string;
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

const toDatetimeLocal = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
};

export function BlogForm({ mode, title, description, initialData, loadingInitial, onSubmit, saveLabel }: BlogFormProps) {
  const adminT = useScopedI18n("admin");
  const params = useParams<{ locale: string }>();
  const locale = params?.locale || "en";
  const router = useRouter();

  const [values, setValues] = useState<AdminBlogInput>({
    title: initialData?.title || "",
    slug: initialData?.slug || "",
    excerpt: initialData?.excerpt || "",
    content: initialData?.content || "",
    coverImage: initialData?.coverImage || "",
    tags: initialData?.tags || [],
    category: initialData?.category || adminT.t("blogPage.general"),
    author: initialData?.author || adminT.t("blogPage.defaultAuthor"),
    status: initialData?.status || "draft",
    publishedAt: initialData?.publishedAt || null,
    seoTitle: initialData?.seoTitle || "",
    seoDescription: initialData?.seoDescription || "",
  });
  const [tagsInput, setTagsInput] = useState((initialData?.tags || []).join(", "));
  const [publishedAtInput, setPublishedAtInput] = useState(toDatetimeLocal(initialData?.publishedAt));
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!initialData) return;

    setValues((prev) => ({
      ...prev,
      title: initialData.title || "",
      slug: initialData.slug || "",
      excerpt: initialData.excerpt || "",
      content: initialData.content || "",
      coverImage: initialData.coverImage || "",
      tags: initialData.tags || [],
      category: initialData.category || adminT.t("blogPage.general"),
      author: initialData.author || adminT.t("blogPage.defaultAuthor"),
      status: initialData.status || "draft",
      publishedAt: initialData.publishedAt || null,
      seoTitle: initialData.seoTitle || "",
      seoDescription: initialData.seoDescription || "",
    }));
    setTagsInput((initialData.tags || []).join(", "));
    setPublishedAtInput(toDatetimeLocal(initialData.publishedAt));
    setSlugTouched(Boolean(initialData.slug));
  }, [adminT, initialData]);

  const previewLink = useMemo(() => (values.slug ? `/${locale}/blog/${values.slug}` : `/${locale}/blog`), [locale, values.slug]);

  if (loadingInitial) {
    return (
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-10 animate-pulse rounded-lg bg-zinc-100" />
          ))}
        </div>
      </section>
    );
  }

  const updateField = <K extends keyof AdminBlogInput>(key: K, nextValue: AdminBlogInput[K]) => {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
  };

  const handleTitleChange = (nextTitle: string) => {
    updateField("title", nextTitle);
    if (!slugTouched) {
      updateField("slug", slugify(nextTitle));
    }
  };

  const submitWithStatus = async (status: "draft" | "published") => {
    if (!values.title.trim()) {
      toast.error(adminT.t("blogForm.errors.titleRequired"));
      return;
    }
    if (!values.content.trim()) {
      toast.error(adminT.t("blogForm.errors.contentRequired"));
      return;
    }

    setSaving(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);

      await onSubmit({
        ...values,
        slug: slugify(values.slug || values.title),
        tags,
        status,
        publishedAt: status === "published" ? (publishedAtInput ? new Date(publishedAtInput).toISOString() : null) : null,
      });
      toast.success(status === "published" ? adminT.t("blogForm.savedPublished") : adminT.t("blogForm.savedDraft"));
      router.push(`/${locale}/admin/blog`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : adminT.t("blogForm.errors.save"));
    } finally {
      setSaving(false);
    }
  };

  const onImageFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "greenmind/blog");

      const res = await fetch("/api/upload/cloudinary", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.message || adminT.t("blogForm.errors.upload"));
      }

      updateField("coverImage", data.url);
      toast.success(adminT.t("blogForm.coverUploaded"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : adminT.t("blogForm.errors.upload"));
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{adminT.t("blogForm.badge")}</p>
            <h2 className="text-2xl font-bold text-zinc-900">{title}</h2>
            <p className="text-sm text-zinc-500">{description}</p>
          </div>
          <Button asChild variant="outline" className="rounded-xl">
            <a href={previewLink} target="_blank" rel="noreferrer">
              {adminT.t("blogForm.previewPost")}
            </a>
          </Button>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="title">{adminT.t("blogForm.title")}</Label>
            <Input id="title" value={values.title} onChange={(event) => handleTitleChange(event.target.value)} placeholder={adminT.t("blogForm.titlePlaceholder")} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="slug">{adminT.t("blogForm.slug")}</Label>
            <Input
              id="slug"
              value={values.slug}
              onChange={(event) => {
                setSlugTouched(true);
                updateField("slug", slugify(event.target.value));
              }}
              placeholder={adminT.t("blogForm.slugPlaceholder")}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="excerpt">{adminT.t("blogForm.excerpt")}</Label>
            <Textarea id="excerpt" value={values.excerpt} onChange={(event) => updateField("excerpt", event.target.value)} rows={3} placeholder={adminT.t("blogForm.excerptPlaceholder")} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="content">{adminT.t("blogForm.content")}</Label>
            <Textarea id="content" value={values.content} onChange={(event) => updateField("content", event.target.value)} rows={14} placeholder={adminT.t("blogForm.contentPlaceholder")} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="coverImage">{adminT.t("blogForm.coverImage")}</Label>
            <Input id="coverImage" value={values.coverImage || ""} onChange={(event) => updateField("coverImage", event.target.value)} placeholder={adminT.t("blogForm.coverImagePlaceholder")} />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  void onImageFileChange(event.target.files);
                  event.currentTarget.value = "";
                }}
                disabled={uploadingImage || saving}
              />
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                disabled={uploadingImage || saving}
                onClick={() => uploadInputRef.current?.click()}
              >
                {uploadingImage ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                {uploadingImage ? adminT.t("blogForm.uploading") : adminT.t("blogForm.uploadCover")}
              </Button>
            </div>

            {values.coverImage ? (
              <div className="relative mt-3 h-44 w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                <Image src={values.coverImage} alt={adminT.t("blogForm.coverPreviewAlt")} fill className="object-cover" />
              </div>
            ) : (
              <div className="mt-3 flex h-28 w-full max-w-md items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 text-sm text-zinc-500">
                <ImagePlus className="mr-2 h-4 w-4" />
                {adminT.t("blogForm.noCover")}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">{adminT.t("blogForm.category")}</Label>
            <Input id="category" value={values.category} onChange={(event) => updateField("category", event.target.value)} placeholder={adminT.t("blogForm.categoryPlaceholder")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="author">{adminT.t("blogForm.author")}</Label>
            <Input id="author" value={values.author} onChange={(event) => updateField("author", event.target.value)} placeholder={adminT.t("blogForm.authorPlaceholder")} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="tags">{adminT.t("blogForm.tags")}</Label>
            <Input id="tags" value={tagsInput} onChange={(event) => setTagsInput(event.target.value)} placeholder={adminT.t("blogForm.tagsPlaceholder")} />
          </div>

          <div className="space-y-2">
            <Label>{adminT.t("blogForm.status")}</Label>
            <Select value={values.status} onValueChange={(next) => updateField("status", next as "draft" | "published")}>
              <SelectTrigger>
                <SelectValue placeholder={adminT.t("blogForm.selectStatus")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">{adminT.t("blogPage.draft")}</SelectItem>
                <SelectItem value="published">{adminT.t("blogPage.published")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="publishedAt">{adminT.t("blogForm.publishDate")}</Label>
            <Input id="publishedAt" type="datetime-local" value={publishedAtInput} onChange={(event) => setPublishedAtInput(event.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="seoTitle">{adminT.t("blogForm.seoTitle")}</Label>
            <Input id="seoTitle" value={values.seoTitle || ""} onChange={(event) => updateField("seoTitle", event.target.value)} placeholder={adminT.t("blogForm.seoTitlePlaceholder")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="seoDescription">{adminT.t("blogForm.seoDescription")}</Label>
            <Input id="seoDescription" value={values.seoDescription || ""} onChange={(event) => updateField("seoDescription", event.target.value)} placeholder={adminT.t("blogForm.seoDescriptionPlaceholder")} />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button className="rounded-xl bg-zinc-900 text-white hover:bg-zinc-800" disabled={saving} onClick={() => void submitWithStatus("draft")}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {adminT.t("blogForm.saveDraft")}
          </Button>
          <Button className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700" disabled={saving} onClick={() => void submitWithStatus("published")}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {saveLabel || adminT.t("blogForm.publishPost")}
          </Button>
        </div>
      </section>
    </div>
  );
}
