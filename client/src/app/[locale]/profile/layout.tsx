import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getSessionUser } from "@/lib/auth/get-user";
import { AccountLayout } from "@/components/account/account-layout";

export default async function ProfileSectionLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [oauthSession, legacyUser] = await Promise.all([
    getServerSession(authOptions),
    getSessionUser(),
  ]);

  if (!oauthSession?.user && !legacyUser) {
    const next = encodeURIComponent(`/${locale}/profile`);
    redirect(`/${locale}/auth/login?next=${next}`);
  }

  return <AccountLayout locale={locale}>{children}</AccountLayout>;
}
