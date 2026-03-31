import Image from "next/image";
import Link from "next/link";

import Container from "@/components/layout/Container";
import { getPublishedBlogPosts } from "@/features/blog/server";
import { getMessages, resolveLocale } from "@/i18n/messages";

const POSTS_PER_PAGE = 6;

function parsePage(value?: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return Math.floor(parsed);
}

function formatDate(value?: string | null, locale = "en") {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" });
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  const { page } = await searchParams;
  const resolvedLocale = resolveLocale(locale);
  const messages = getMessages(resolvedLocale);
  const t = messages.blog;
  const { data: allPosts, error } = await getPublishedBlogPosts(120);

  const totalPages = Math.max(1, Math.ceil(allPosts.length / POSTS_PER_PAGE));
  const currentPage = Math.min(parsePage(page), totalPages);
  const start = (currentPage - 1) * POSTS_PER_PAGE;
  const posts = allPosts.slice(start, start + POSTS_PER_PAGE);

  const prevHref = currentPage <= 2 ? `/${locale}/blog` : `/${locale}/blog?page=${currentPage - 1}`;
  const nextHref = `/${locale}/blog?page=${currentPage + 1}`;

  return (
    <main className="bg-white py-12 sm:py-14">
      <Container>
        <section className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">{t.journal}</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl">{t.heading}</h1>
          <p className="mt-4 text-sm text-zinc-600 sm:text-base">{t.subtitle}</p>
        </section>

        {error ? (
          <section className="mx-auto mt-10 max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {error}
          </section>
        ) : allPosts.length === 0 ? (
          <section className="mx-auto mt-10 max-w-3xl rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-10 text-center text-sm text-zinc-600">
            {t.noPosts}
          </section>
        ) : (
          <>
            <section className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <article key={post._id} className="overflow-hidden rounded-2xl border border-[#E3EFEC] bg-white shadow-[0_10px_20px_rgba(0,0,0,0.06)]">
                  <Link href={`/${locale}/blog/${post.slug}`} className="block">
                    <div className="relative h-52 w-full bg-zinc-100">
                      <Image
                        src={post.coverImage || "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=80"}
                        alt={post.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </Link>
                  <div className="space-y-3 p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                      <span>{post.category || t.fallbackCategory}</span>
                      <span>{formatDate(post.publishedAt || post.createdAt, resolvedLocale)}</span>
                    </div>
                    <h2 className="line-clamp-2 text-lg font-bold text-zinc-900">{post.title}</h2>
                    <p className="line-clamp-3 text-sm text-zinc-600">{post.excerpt || t.fallbackExcerpt}</p>
                    <Link href={`/${locale}/blog/${post.slug}`} className="inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800">
                      {t.readMore}
                    </Link>
                  </div>
                </article>
              ))}
            </section>

            {totalPages > 1 ? (
              <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Blog pagination">
                {currentPage > 1 ? (
                  <Link href={prevHref} className="rounded-lg border border-[#d6e8e3] px-3 py-2 text-sm font-medium text-[#1f5f4e] hover:bg-[#f4fbf8]">
                    {t.paginationPrev}
                  </Link>
                ) : (
                  <span className="rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-400">{t.paginationPrev}</span>
                )}

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => {
                    const href = pageNumber === 1 ? `/${locale}/blog` : `/${locale}/blog?page=${pageNumber}`;
                    const active = pageNumber === currentPage;

                    if (active) {
                      return (
                        <span
                          key={pageNumber}
                          className="rounded-lg border border-[#1f5f4e] bg-[#1f5f4e] px-3 py-2 text-sm font-semibold text-white"
                        >
                          {pageNumber}
                        </span>
                      );
                    }

                    return (
                      <Link
                        key={pageNumber}
                        href={href}
                        className="rounded-lg border border-[#d6e8e3] px-3 py-2 text-sm font-medium text-[#1f5f4e] hover:bg-[#f4fbf8]"
                      >
                        {pageNumber}
                      </Link>
                    );
                  })}
                </div>

                {currentPage < totalPages ? (
                  <Link href={nextHref} className="rounded-lg border border-[#d6e8e3] px-3 py-2 text-sm font-medium text-[#1f5f4e] hover:bg-[#f4fbf8]">
                    {t.paginationNext}
                  </Link>
                ) : (
                  <span className="rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-400">{t.paginationNext}</span>
                )}
              </nav>
            ) : null}
          </>
        )}
      </Container>
    </main>
  );
}
