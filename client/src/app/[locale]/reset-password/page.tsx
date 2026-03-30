import { redirect } from "next/navigation";

export default async function LegacyResetPasswordRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale } = await params;
  const { token } = await searchParams;
  if (token) {
    redirect(`/${locale}/auth/reset-password?token=${encodeURIComponent(token)}`);
  }
  redirect(`/${locale}/auth/reset-password`);
}
