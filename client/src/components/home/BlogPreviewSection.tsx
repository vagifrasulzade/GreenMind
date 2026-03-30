import Link from "next/link";
import Image from "next/image";
import Container from "@/components/layout/Container";
import { getPublishedBlogPosts } from "@/features/blog/server";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default async function BlogPreviewSection({ locale }: { locale: string }) {
  const messages = getMessages(resolveLocale(locale));
  const t = messages.blog;
  const { data: blogPosts, error } = await getPublishedBlogPosts(4);

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-extrabold text-black">{t.title}</h2>
          <p className="mt-3 text-[15px] text-gray-500">{t.subtitle}</p>
        </div>

        {error ? (
          <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-center text-sm text-rose-700">{error}</div>
        ) : blogPosts.length === 0 ? (
          <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-8 text-center text-sm text-zinc-600">{t.empty}</div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {blogPosts.map((post) => (
              <article key={post._id} className="overflow-hidden rounded-2xl border border-[#E3EFEC] bg-white shadow-[0_10px_20px_rgba(0,0,0,0.06)]">
                <Image
                  src={post.coverImage || "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1000&q=80"}
                  alt={post.title}
                  width={800}
                  height={520}
                  className="h-40 w-full object-cover"
                  loading="lazy"
                />
                <div className="p-4">
                  <p className="text-xs text-zinc-500">{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "-"}</p>
                  <h3 className="mt-1 line-clamp-2 text-lg font-bold text-black">{post.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{post.excerpt || t.fallbackExcerpt}</p>
                  <Link href={`/${locale}/blog/${post.slug}`} className="mt-3 inline-flex text-sm font-semibold text-black/70 hover:text-black">
                    {t.readMore}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-6 text-center">
          <Link href={`/${locale}/blog`} className="inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            {t.browseAll}
          </Link>
        </div>
      </Container>
    </section>
  );
}
