"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { PremiumInput, authFieldLabelClassName } from "@/components/auth/premium-input";
import { AvatarUpload } from "@/components/forms/avatar-upload";
import { ProfileCompletionCard, type ProfileCompletionData } from "@/components/account/profile-completion-card";
import { patchProfile } from "@/lib/account-api";
import { profileFormSchema, type ProfileFormInput } from "@/lib/validations/profile";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";
import { DEFAULT_COUNTRY } from "@/data/countries";
import { ProfilePhoneInput } from "@/components/forms/profile-phone-input";
import { ProfileCountrySelect } from "@/components/forms/profile-country-select";
import { useScopedI18n } from "@/i18n/provider";

function normalizeDateValue(value?: string | null): string {
  if (!value) return "";
  const text = String(value).trim();
  if (!text) return "";
  return text.includes("T") ? text.split("T")[0] : text;
}

type ProfileFormProps = {
  onSaved?: () => void;
  completionData?: Partial<ProfileCompletionData>;
};

export function ProfileForm({ onSaved, completionData }: ProfileFormProps) {
  const { user, me } = useAuthStore();
  const t = useScopedI18n("dashboardHome");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");

  useEffect(() => {
    setAvatarUrl(user?.avatarUrl ?? "");
  }, [user?.avatarUrl]);

  const form = useForm<ProfileFormInput>({
    resolver: zodResolver(profileFormSchema),
    values: user
      ? {
          name: user.name,
          email: user.email,
          phone: user.phone ?? "",
          dateOfBirth: normalizeDateValue(user.dateOfBirth),
          country: user.country || DEFAULT_COUNTRY.name,
          city: user.city ?? "",
          address: user.address ?? "",
          bio: user.bio ?? "",
        }
      : {
          name: "",
          email: "",
          phone: "",
          dateOfBirth: "",
          country: DEFAULT_COUNTRY.name,
          city: "",
          address: "",
          bio: "",
        },
  });

  const onSubmit = async (values: ProfileFormInput) => {
    try {
      await patchProfile({
        name: values.name,
        email: values.email,
        phone: values.phone || "",
        bio: values.bio || "",
        dateOfBirth: values.dateOfBirth || "",
        country: values.country || "",
        city: values.city || "",
        address: values.address || "",
        avatarUrl: avatarUrl || "",
      });
      await me();
      toast.success(t.t("profileForm.updated"));
      onSaved?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.t("profileForm.errors.save"));
    }
  };

  if (!user) return null;

  const [watchedName, watchedEmail, watchedPhone, watchedDateOfBirth, watchedCountry, watchedCity, watchedAddress] = form.watch([
    "name",
    "email",
    "phone",
    "dateOfBirth",
    "country",
    "city",
    "address",
  ]);

  const completionProfile: ProfileCompletionData = {
    profilePhoto: avatarUrl || user.avatarUrl || completionData?.profilePhoto || "",
    fullName: watchedName || completionData?.fullName || user.name || "",
    email: watchedEmail || completionData?.email || user.email || "",
    phoneNumber: watchedPhone || completionData?.phoneNumber || user.phone || "",
    dateOfBirth: watchedDateOfBirth || completionData?.dateOfBirth || normalizeDateValue(user.dateOfBirth) || "",
    country: watchedCountry || completionData?.country || user.country || "",
    city: watchedCity || completionData?.city || user.city || "",
    address: watchedAddress || completionData?.address || user.address || "",
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <ProfileCompletionCard profile={completionProfile} />

        <AvatarUpload
          name={user.name}
          currentUrl={avatarUrl || user.avatarUrl}
          onUploaded={(url) => setAvatarUrl(url)}
          onRemove={() => setAvatarUrl("")}
          disabled={form.formState.isSubmitting}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel className={authFieldLabelClassName}>{t.t("profileForm.fields.fullName")}</FormLabel>
                <FormControl>
                  <PremiumInput {...field} aria-invalid={fieldState.invalid} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel className={authFieldLabelClassName}>{t.t("profileForm.fields.email")}</FormLabel>
                <FormControl>
                  <PremiumInput {...field} type="email" autoComplete="email" aria-invalid={fieldState.invalid} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel className={authFieldLabelClassName}>{t.t("profileForm.fields.phone")}</FormLabel>
                <FormControl>
                  <ProfilePhoneInput
                    countryName={watchedCountry || ""}
                    phoneNumber={field.value || ""}
                    onPhoneChange={(v) => field.onChange(v)}
                    onCountryNameChange={(v) => form.setValue("country", v, { shouldDirty: true, shouldValidate: true })}
                    invalid={fieldState.invalid}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field, fieldState }) => {
              const selectedDate = field.value ? new Date(`${field.value}T00:00:00`) : undefined;
              return (
                <FormItem>
                  <FormLabel className={authFieldLabelClassName}>{t.t("profileForm.fields.dateOfBirth")}</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          className={cn(
                            "h-11 w-full justify-between rounded-xl border border-[#d6e8e3] bg-white px-4 text-left text-sm font-normal text-[#163c31] shadow-sm hover:bg-[#f8fcfa]",
                            !field.value && "text-[#8aa99e]",
                            fieldState.invalid && "border-[#d76c6c]"
                          )}
                        >
                          {field.value ? format(selectedDate as Date, "PPP") : t.t("profileForm.placeholders.birthDate")}
                          <CalendarIcon className="size-4 text-[#6e8e83]" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto rounded-xl p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => field.onChange(date ? format(date, "yyyy-MM-dd") : "")}
                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                        captionLayout="dropdown"
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <FormField
            control={form.control}
            name="country"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel className={authFieldLabelClassName}>{t.t("profileForm.fields.country")}</FormLabel>
                <FormControl>
                  <ProfileCountrySelect
                    value={field.value || DEFAULT_COUNTRY.name}
                    invalid={fieldState.invalid}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="city"
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel className={authFieldLabelClassName}>{t.t("profileForm.fields.city")}</FormLabel>
                <FormControl>
                  <PremiumInput {...field} placeholder={t.t("profileForm.placeholders.city")} aria-invalid={fieldState.invalid} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="address"
            render={({ field, fieldState }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel className={authFieldLabelClassName}>{t.t("profileForm.fields.address")}</FormLabel>
                <FormControl>
                  <PremiumInput {...field} placeholder={t.t("profileForm.placeholders.address")} aria-invalid={fieldState.invalid} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="bio"
            render={({ field, fieldState }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel className={authFieldLabelClassName}>{t.t("profileForm.fields.bio")}</FormLabel>
                <FormControl>
                  <textarea
                    {...field}
                    rows={4}
                    className={cn(
                      "w-full rounded-xl border border-[#d6e8e3] bg-white px-4 py-3 text-sm text-[#163c31] shadow-sm outline-none transition-colors",
                      "placeholder:text-[#8aa99e] focus-visible:border-[#163c31] focus-visible:ring-2 focus-visible:ring-[#c5e5dc]",
                      fieldState.invalid && "border-[#d76c6c]"
                    )}
                    placeholder={t.t("profileForm.placeholders.bio")}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="rounded-full bg-[#163c31] px-8 font-semibold text-[#f4fbf8] shadow-sm hover:bg-[#0f3027] hover:text-white"
        >
          {form.formState.isSubmitting ? t.t("profileForm.saving") : t.t("profileForm.saveChanges")}
        </Button>
      </form>
    </Form>
  );
}
