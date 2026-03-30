"use client";

import { useEffect } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  adminCategorySchema,
  type AdminCategoryFormInput,
  type AdminCategoryInput,
} from "@/lib/validations/admin-category";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useScopedI18n } from "@/i18n/provider";

type CreateCategoryDrawerProps = {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  onSubmitCategory: (values: AdminCategoryInput) => Promise<void>;
};

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function CreateCategoryDrawer({ open, onOpenChange, onSubmitCategory }: CreateCategoryDrawerProps) {
  const t = useScopedI18n("admin");
  const {
    register,
    setValue,
    watch,
    setError,
    clearErrors,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AdminCategoryFormInput, unknown, AdminCategoryInput>({
    resolver: zodResolver(adminCategorySchema),
    defaultValues: {
      name: "",
      slug: "",
      icon: "",
      description: "",
      status: "active",
      featured: false,
      image: "",
    },
  });

  const name = watch("name");
  const slug = watch("slug");
  const featured = watch("featured");

  useEffect(() => {
    if (!name) return;
    if (!slug || slug === slugify(name)) {
      setValue("slug", slugify(name), { shouldValidate: true });
    }
  }, [name, setValue, slug]);

  const onSubmit = async (values: AdminCategoryInput) => {
    clearErrors("root");
    try {
      await onSubmitCategory(values);
      reset();
      onOpenChange(false);
    } catch (e) {
      const message = e instanceof Error ? e.message : t.t("categoriesPage.errors.create");
      setError("root", { message });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full border-l-zinc-200 bg-[#fbfdfb] p-0 sm:max-w-140">
        <SheetHeader className="border-b border-zinc-200 px-6 py-5">
          <SheetTitle className="flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-zinc-900">
            <Sparkles className="h-5 w-5 text-emerald-600" />
            {t.t("categoriesPage.createCategory")}
          </SheetTitle>
          <SheetDescription>{t.t("categoriesPage.createDescription")}</SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 px-6 py-6">
          <div className="space-y-2">
            <Label htmlFor="category-name">{t.t("categoriesPage.form.name")}</Label>
            <Input id="category-name" placeholder={t.t("categoriesPage.form.namePlaceholder")} className="gm-input h-11" {...register("name")} />
            {errors.name ? <p className="text-xs text-rose-600">{errors.name.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-slug">{t.t("categoriesPage.form.slug")}</Label>
            <Input id="category-slug" placeholder={t.t("categoriesPage.form.slugPlaceholder")} className="gm-input h-11" {...register("slug")} />
            {errors.slug ? <p className="text-xs text-rose-600">{errors.slug.message}</p> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category-icon">{t.t("categoriesPage.form.icon")}</Label>
              <Input id="category-icon" placeholder="🌿" className="gm-input h-11" maxLength={16} {...register("icon")} />
              {errors.icon ? <p className="text-xs text-rose-600">{errors.icon.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label>{t.t("categoriesPage.form.status")}</Label>
              <Select defaultValue="active" onValueChange={(value) => setValue("status", value as "active" | "hidden", { shouldValidate: true })}>
                <SelectTrigger className="gm-input h-11">
                  <SelectValue placeholder={t.t("categoriesPage.form.selectStatus")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{t.t("statuses.active")}</SelectItem>
                  <SelectItem value="hidden">{t.t("categoriesPage.hidden")}</SelectItem>
                </SelectContent>
              </Select>
              {errors.status ? <p className="text-xs text-rose-600">{errors.status.message}</p> : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-description">{t.t("categoriesPage.form.description")}</Label>
            <Textarea
              id="category-description"
              placeholder={t.t("categoriesPage.form.descriptionPlaceholder")}
              className="gm-input min-h-27.5"
              maxLength={240}
              {...register("description")}
            />
            {errors.description ? <p className="text-xs text-rose-600">{errors.description.message}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-image">{t.t("categoriesPage.form.image")}</Label>
            <Input id="category-image" placeholder="https://..." className="gm-input h-11" {...register("image")} />
            {errors.image ? <p className="text-xs text-rose-600">{errors.image.message}</p> : null}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-3">
            <div>
              <p className="text-sm font-medium text-zinc-900">{t.t("categoriesPage.form.featured")}</p>
              <p className="text-xs text-zinc-500">{t.t("categoriesPage.form.featuredHint")}</p>
            </div>
            <Switch checked={Boolean(featured)} onCheckedChange={(checked) => setValue("featured", checked)} />
          </div>

          {errors.root?.message ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{errors.root.message}</p> : null}

          <div className="flex items-center justify-end gap-3 border-t border-zinc-200 pt-4">
            <Button type="button" variant="outline" className="rounded-xl" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              {t.t("shared.cancel")}
            </Button>
            <Button type="submit" className="gm-btn-primary min-w-37.5" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isSubmitting ? t.t("shared.creating") : t.t("categoriesPage.createCategory")}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
