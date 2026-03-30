import { redirect } from "next/navigation";

export default async function AdminCreateAliasPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale}/admin/products/create`);
}
