"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Mail, MapPin, Phone, Clock3 } from "lucide-react";
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import Reveal from "./Reveal";
import PhoneNumberInput from "./PhoneNumberInput";

type ContactContent = {
  details: {
    phoneLabel: string;
    phoneValue: string;
    emailLabel: string;
    emailValue: string;
    locationLabel: string;
    locationValue: string;
    hoursLabel: string;
    hoursValue: string;
    followUs: string;
  };
  form: {
    title: string;
    subtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    phoneCountryAria: string;
    phoneSearchPlaceholder: string;
    phoneCountryListAria: string;
    phoneNoCountries: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    send: string;
    sending: string;
  };
  feedback: {
    failed: string;
    success: string;
  };
  validation: {
    fullNameRequired: string;
    fullNameTooLong: string;
    emailRequired: string;
    emailTooLong: string;
    subjectRequired: string;
    subjectTooLong: string;
    messageMin: string;
    messageTooLong: string;
    phoneTooLong: string;
    companyTooLong: string;
  };
};

function createContactSchema(validation: ContactContent["validation"]) {
  return z.object({
    fullName: z.string().trim().min(2, validation.fullNameRequired).max(120, validation.fullNameTooLong),
    email: z.string().trim().email(validation.emailRequired).max(180, validation.emailTooLong),
    subject: z.string().trim().min(2, validation.subjectRequired).max(180, validation.subjectTooLong),
    message: z.string().trim().min(8, validation.messageMin).max(3000, validation.messageTooLong),
    phone: z.string().trim().max(40, validation.phoneTooLong).optional(),
    company: z.string().trim().max(120, validation.companyTooLong).optional(),
  });
}

const contactItemConfig = [
  { icon: Phone, titleKey: "phoneLabel", valueKey: "phoneValue" },
  { icon: Mail, titleKey: "emailLabel", valueKey: "emailValue" },
  { icon: MapPin, titleKey: "locationLabel", valueKey: "locationValue" },
  { icon: Clock3, titleKey: "hoursLabel", valueKey: "hoursValue" },
] as const;

type ContactFormValues = {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
  company?: string;
};

export default function ContactMainSection({ content }: { content: ContactContent }) {
  const [selectedCountry, setSelectedCountry] = useState("az");
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const contactSchema = createContactSchema(content.validation);

  const contactItems = contactItemConfig.map((item) => ({
    icon: item.icon,
    title: content.details[item.titleKey],
    value: content.details[item.valueKey],
  }));

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      email: "",
      subject: "",
      message: "",
      phone: "",
      company: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setFormError(null);
    setFormSuccess(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };

      if (!res.ok) {
        throw new Error(data?.message || content.feedback.failed);
      }

      setFormSuccess(data?.message || content.feedback.success);
      reset({ fullName: "", email: "", subject: "", message: "", phone: "", company: "" });
      setSelectedCountry("az");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : content.feedback.failed);
    }
  };

  return (
    <section className="py-14 sm:py-18">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <Reveal>
          <div className="grid gap-4">
            {contactItems.map((item) => (
              <Card
                key={item.title}
                className="rounded-2xl border border-[#DCEDE8] bg-white/90 shadow-[0_12px_24px_rgba(0,0,0,0.05)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-[#CDE5DE] hover:shadow-[0_16px_28px_rgba(0,0,0,0.07)] dark:border-zinc-700 dark:bg-zinc-900/90"
              >
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br from-[#DCEFEA] to-[#CBE5DD]">
                    <item.icon className="h-5 w-5 text-black" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-black/60 dark:text-zinc-300">{item.title}</p>
                    <p className="mt-1 text-sm font-semibold text-black dark:text-zinc-100">{item.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Card className="rounded-2xl border border-[#DCEDE8] bg-linear-to-br from-[#F5FBF9] to-white dark:border-zinc-700 dark:from-zinc-900 dark:to-zinc-900">
              <CardContent className="p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-black/60 dark:text-zinc-300">{content.details.followUs}</p>
                <div className="mt-3 flex items-center gap-3">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-black/15 p-2 transition-colors hover:bg-white dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <FaInstagram className="h-4 w-4" />
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-black/15 p-2 transition-colors hover:bg-white dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <FaFacebook className="h-4 w-4" />
                  </a>
                  <a href="https://x.com" target="_blank" rel="noreferrer" className="rounded-full border border-black/15 p-2 transition-colors hover:bg-white dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-800">
                    <FaTwitter className="h-4 w-4" />
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <Card className="rounded-2xl border border-[#DCEDE8] bg-white/95 shadow-[0_14px_28px_rgba(0,0,0,0.07)] backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95">
            <CardHeader className="pb-4">
              <CardTitle className="text-black dark:text-zinc-100">{content.form.title}</CardTitle>
              <p className="text-sm text-gray-600 dark:text-zinc-300">{content.form.subtitle}</p>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold text-black/75 dark:text-zinc-200">{content.form.fullNameLabel}</label>
                    <Input id="fullName" autoComplete="name" placeholder={content.form.fullNamePlaceholder} {...register("fullName")} />
                    {errors.fullName ? <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p> : null}
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-black/75 dark:text-zinc-200">{content.form.emailLabel}</label>
                    <Input id="email" type="email" autoComplete="email" placeholder={content.form.emailPlaceholder} {...register("email")} />
                    {errors.email ? <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p> : null}
                  </div>
                </div>

                <div>
                  <label htmlFor="company" className="mb-1.5 block text-sm font-semibold text-black/75 dark:text-zinc-200">{content.form.companyLabel}</label>
                  <Input id="company" placeholder={content.form.companyPlaceholder} {...register("company")} />
                  {errors.company ? <p className="mt-1 text-xs text-rose-600">{errors.company.message}</p> : null}
                </div>

                <div>
                  <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-black/75 dark:text-zinc-200">{content.form.phoneLabel}</label>
                  <Controller
                    control={control}
                    name="phone"
                    render={({ field }) => (
                      <PhoneNumberInput
                        id="phone"
                        name={field.name}
                        phoneNumber={field.value || ""}
                        onPhoneNumberChange={field.onChange}
                        selectedCountry={selectedCountry}
                        onSelectedCountryChange={setSelectedCountry}
                        placeholder={content.form.phonePlaceholder}
                        selectCountryLabel={content.form.phoneCountryAria}
                        searchPlaceholder={content.form.phoneSearchPlaceholder}
                        countryListLabel={content.form.phoneCountryListAria}
                        noCountriesText={content.form.phoneNoCountries}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                  {errors.phone ? <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p> : null}
                </div>

                <div>
                  <label htmlFor="subject" className="mb-1.5 block text-sm font-semibold text-black/75 dark:text-zinc-200">{content.form.subjectLabel}</label>
                  <Input id="subject" placeholder={content.form.subjectPlaceholder} {...register("subject")} />
                  {errors.subject ? <p className="mt-1 text-xs text-rose-600">{errors.subject.message}</p> : null}
                </div>

                <div>
                  <label htmlFor="message" className="mb-1.5 block text-sm font-semibold text-black/75 dark:text-zinc-200">{content.form.messageLabel}</label>
                  <Textarea id="message" placeholder={content.form.messagePlaceholder} {...register("message")} />
                  {errors.message ? <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p> : null}
                </div>

                {formError ? <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{formError}</p> : null}
                {formSuccess ? <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{formSuccess}</p> : null}

                <Button type="submit" className="w-full rounded-xl border border-zinc-300 bg-white text-black hover:bg-zinc-100 dark:border-zinc-600 dark:bg-white dark:text-black dark:hover:bg-zinc-100" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? content.form.sending : content.form.send}
                </Button>
              </form>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
