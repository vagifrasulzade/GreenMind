import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import Container from "@/components/layout/Container";
import { getPublishedBlogPostBySlug } from "@/features/blog/server";
import { getMessages, resolveLocale } from "@/i18n/messages";

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default async function BlogDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const resolvedLocale = resolveLocale(locale);
  const messages = getMessages(resolvedLocale);
  const t = messages.blog;
  const { data: post, error } = await getPublishedBlogPostBySlug(slug);

  if (!post && !error) {
    notFound();
  }

  if (!post) {
    return (
      <main className="bg-white py-12">
        <Container>
          <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {error || t.postNotFound}
          </div>
        </Container>
      </main>
    );
  }

  const lines = String(post.content || "").split(/\n{2,}/).filter(Boolean);

  return (
    <main className="bg-white py-12 sm:py-14">
      <Container>
        <article className="mx-auto max-w-4xl">
          <Link href={`/${locale}/blog`} className="text-sm font-medium text-emerald-700 hover:text-emerald-800">
            {t.backToBlog}
          </Link>

          <header className="mt-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">{post.category || t.fallbackCategory}</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
              <span>{t.byAuthor.replace("{author}", post.author || t.fallbackAuthor)}</span>
              <span>•</span>
              <span>{formatDate(post.publishedAt || post.createdAt)}</span>
            </div>
          </header>

          <div className="relative mt-6 h-64 w-full overflow-hidden rounded-2xl bg-zinc-100 sm:h-96">
            <Image
              src={post.coverImage || "https://images.unsplash.com/photo-1463320726281-696a485928c7?auto=format&fit=crop&w=1400&q=80"}
              alt={post.title}
              fill
              className="object-cover"
            />
          </div>

          <div className="mt-8 space-y-5 text-[15px] leading-7 text-zinc-700">
            {lines.length > 0
              ? lines.map((line, idx) => <p key={`${post._id}-${idx}`}>{line}</p>)
              : <p>{post.content}</p>}
          </div>

          {Array.isArray(post.tags) && post.tags.length > 0 ? (
            <div className="mt-8 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  #{tag}
                </span>
              ))}
            </div>
          ) : null}
        </article>
      </Container>
    </main>
  );
}
