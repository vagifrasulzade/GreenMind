"use client";

import { useCallback, useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/user/UserAvatar";
import { uploadAvatar } from "@/lib/account-api";
import { getInitials } from "@/lib/initials";
import { avatarFileSchema } from "@/lib/validations/profile";
import { cn } from "@/lib/utils";

type AvatarUploadProps = {
  name: string;
  currentUrl?: string | null;
  onUploaded: (url: string) => void;
  onRemove?: () => void;
  disabled?: boolean;
};

export function AvatarUpload({ name, currentUrl, onUploaded, onRemove, disabled }: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const displayUrl = preview || currentUrl || null;
  const initials = getInitials(name);

  const handleFile = useCallback(
    async (file: File | null) => {
      setError(null);
      if (!file) return;
      const parsed = avatarFileSchema.safeParse({ file });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Invalid file");
        return;
      }
      setPreview(URL.createObjectURL(file));
      setUploading(true);
      try {
        const url = await uploadAvatar(file);
        onUploaded(url);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
        setPreview(null);
      } finally {
        setUploading(false);
      }
    },
    [onUploaded]
  );

  return (
    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsPreviewOpen(true)}
          disabled={disabled}
          className="group rounded-full"
          aria-label="Open profile image preview"
        >
          <UserAvatar
            name={name}
            imageUrl={displayUrl}
            size="lg"
            className="size-24 text-lg ring-2 ring-[#dcefe8] transition-shadow group-hover:ring-[#b8e0d4] sm:size-28"
          />
        </button>
        {uploading ? (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70">
            <Loader2 className="size-8 animate-spin text-[#163c31]" />
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            disabled={disabled || uploading}
            onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
          />
          <Button
            type="button"
            variant="outline"
            className={cn("rounded-xl border-[#d6e8e3]")}
            disabled={disabled || uploading}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="size-4" />
            {currentUrl || preview ? "Replace image" : "Upload image"}
          </Button>
          {(currentUrl || preview) && onRemove ? (
            <Button
              type="button"
              variant="ghost"
              className="rounded-xl text-[#8b3a3a] hover:bg-[#fff5f5]"
              disabled={disabled || uploading}
              onClick={() => {
                setPreview(null);
                onRemove();
              }}
            >
              <Trash2 className="size-4" />
              Remove
            </Button>
          ) : null}
        </div>
        <p className="text-xs text-[#6b9084]">JPG, PNG, WebP or GIF — max 10MB.</p>
        {error ? <p className="text-xs text-[#c24d4d]">{error}</p> : null}
      </div>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-[min(92vw,34rem)] rounded-2xl border border-[#d8ebe4] bg-white p-6 shadow-[0_24px_48px_rgba(19,55,45,0.18)] sm:p-7">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-lg font-semibold text-[#163c31]">Profile photo</DialogTitle>
            <DialogDescription className="text-sm text-[#5f7f74]">
              Preview and manage your account photo.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-center">
            <div className="relative h-64 w-64 overflow-hidden rounded-2xl border border-[#d4e8e1] bg-[#f5fbf9] shadow-[0_10px_28px_rgba(18,62,50,0.14)] sm:h-72 sm:w-72">
              {displayUrl ? (
                <img
                  src={displayUrl}
                  alt={`${name} profile photo`}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-[#eef9f4] to-[#d9eee7] text-5xl font-semibold text-[#1a473a]">
                  {initials}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:justify-center">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl border-[#d6e8e3]"
              disabled={disabled || uploading}
              onClick={() => {
                setIsPreviewOpen(false);
                inputRef.current?.click();
              }}
            >
              <Upload className="size-4" />
              Change photo
            </Button>

            {(currentUrl || preview) && onRemove ? (
              <Button
                type="button"
                variant="ghost"
                className="rounded-xl text-[#8b3a3a] hover:bg-[#fff5f5]"
                disabled={disabled || uploading}
                onClick={() => {
                  setPreview(null);
                  onRemove();
                }}
              >
                <Trash2 className="size-4" />
                Remove photo
              </Button>
            ) : null}

            <DialogClose asChild>
              <Button type="button" variant="outline" className="rounded-xl border-[#d6e8e3]">
                Close
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
