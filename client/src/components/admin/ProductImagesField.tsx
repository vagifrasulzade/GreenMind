"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Eye, Loader2, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useScopedI18n } from "@/i18n/provider";

type ProductImagesFieldProps = {
  images: string[];
  imageUrl: string;
  uploading: boolean;
  onPickFiles: (files: FileList | null) => Promise<void> | void;
  onRemoveImage: (index: number) => void;
  imageInputProps: React.InputHTMLAttributes<HTMLInputElement>;
};

export function ProductImagesField({
  images,
  imageUrl,
  uploading,
  onPickFiles,
  onRemoveImage,
  imageInputProps,
}: ProductImagesFieldProps) {
  const adminT = useScopedI18n("admin");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/40 p-4">
      <div>
        <Label>{adminT.t("productForm.images.title")}</Label>
        <p className="mt-1 text-xs text-zinc-500">{adminT.t("productForm.images.subtitle")}</p>
      </div>
      <div className="grid min-h-24 place-items-center rounded-2xl border border-dashed border-emerald-200 bg-white p-4 text-center">
        <div>
          <p className="text-sm font-medium text-zinc-700">{adminT.t("productForm.images.uploadTitle")}</p>
          <p className="text-xs text-zinc-500">{adminT.t("productForm.images.uploadHint")}</p>
        </div>
      </div>

      <div>
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          multiple
          onChange={(e) => void onPickFiles(e.target.files)}
          disabled={uploading}
        />
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full rounded-xl border-zinc-200 bg-white"
          disabled={uploading}
          onClick={() => uploadInputRef.current?.click()}
        >
          {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
          {uploading ? adminT.t("productForm.images.uploading") : adminT.t("productForm.images.upload")}
        </Button>
      </div>

      <Input className="h-11 rounded-xl border-zinc-200 bg-white" placeholder={adminT.t("productForm.images.primaryImage")} {...imageInputProps} />

      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {images.map((url, index) => (
            <div key={`${url}-${index}`} className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white">
              <Image src={url} alt={adminT.t("productForm.images.productImageAlt", { index: index + 1 })} width={220} height={160} className="h-20 w-full object-cover md:h-24" />
              <button
                type="button"
                onClick={() => setPreviewImage(url)}
                className="absolute left-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onRemoveImage(index)}
                className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {imageUrl ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-3 py-2">
          <p className="truncate text-xs text-emerald-700">{adminT.t("productForm.images.primary", { url: imageUrl })}</p>
        </div>
      ) : null}

      <Dialog open={Boolean(previewImage)} onOpenChange={(open) => !open && setPreviewImage(null)}>
        <DialogContent className="max-w-3xl rounded-2xl">
          <DialogHeader>
            <DialogTitle>{adminT.t("productForm.images.previewTitle")}</DialogTitle>
          </DialogHeader>
          {previewImage ? (
            <div className="relative h-[60vh] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
              <Image src={previewImage} alt={adminT.t("productForm.images.previewAlt")} fill className="object-contain" />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
