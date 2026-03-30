import { redirect } from "next/navigation";

export default async function LegacyRegisterRedirect({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale}/auth/register`);
}
