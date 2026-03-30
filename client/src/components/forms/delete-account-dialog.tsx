"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { PremiumInput } from "@/components/auth/premium-input";
import { authFieldLabelClassName } from "@/components/auth/premium-input";
import { deleteAccount } from "@/lib/account-api";
import { deleteAccountSchema } from "@/lib/validations/settings";
import { useAuthStore } from "@/store/auth.store";

type DeleteAccountDialogProps = {
  locale: string;
};

export function DeleteAccountDialog({ locale }: DeleteAccountDialogProps) {
  const router = useRouter();
  const { logout } = useAuthStore();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { confirmation: "" },
  });

  const onSubmit = async (values: { confirmation: string }) => {
    try {
      await deleteAccount();
      await Promise.allSettled([logout(), signOut({ redirect: false })]);
      toast.success("Your account was deleted");
      setOpen(false);
      router.push(`/${locale}/login`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete account");
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" className="rounded-xl border-[#e8c9c9] text-[#8b3a3a] hover:bg-[#fff5f5]">
          Delete account
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="rounded-2xl border-[#e8f2ee]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[#163c31]">Delete your account?</AlertDialogTitle>
          <AlertDialogDescription className="text-[#56756c]">
            This permanently removes your profile, addresses, and order history linked to this account. This cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="confirmation"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel className={authFieldLabelClassName}>Type DELETE to confirm</FormLabel>
                  <FormControl>
                    <PremiumInput {...field} autoComplete="off" aria-invalid={fieldState.invalid} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction asChild>
                <Button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="rounded-xl bg-[#8b3a3a] hover:bg-[#722f2f]"
                >
                  {form.formState.isSubmitting ? "Deleting…" : "Delete forever"}
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </form>
        </Form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
