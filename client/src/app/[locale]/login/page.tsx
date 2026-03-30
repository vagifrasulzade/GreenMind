import { redirect } from "next/navigation";

export default async function LegacyLoginRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  const { next } = await searchParams;
  if (next) {
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(next)}`);
  }
  redirect(`/${locale}/auth/login`);
}
