import { getBackendApiBase } from "@/lib/server-api-base";
import type { BlogPost } from "@/features/blog/types";
import { fallbackPublishedBlogPosts } from "@/features/blog/fallback-posts";

type BlogServerResult<T> = {
  data: T;
  error: string | null;
};

async function parseJson<T>(res: Response): Promise<T> {
  return (await res.json().catch(() => ({}))) as T;
}

function ensureMinimumBlogPosts(posts: BlogPost[], limit: number) {
  const target = Math.min(limit, 6);
  if (posts.length >= target) return posts.slice(0, limit);

  const existingSlugs = new Set(posts.map((post) => post.slug));
  const extras = fallbackPublishedBlogPosts.filter((post) => !existingSlugs.has(post.slug));
  return [...posts, ...extras].slice(0, limit);
}

function getFallbackPostBySlug(slug: string) {
  return fallbackPublishedBlogPosts.find((post) => post.slug === slug) ?? null;
}

export async function getPublishedBlogPosts(limit = 12): Promise<BlogServerResult<BlogPost[]>> {
  try {
    const query = new URLSearchParams({ status: "published", limit: String(limit) });
    const res = await fetch(`${getBackendApiBase()}/blog?${query.toString()}`, { cache: "no-store" });
    const payload = await parseJson<BlogPost[] & { message?: string }>(res);

    if (!res.ok) {
      return { data: fallbackPublishedBlogPosts.slice(0, limit), error: null };
    }

    const posts = Array.isArray(payload) ? payload : [];
    return { data: ensureMinimumBlogPosts(posts, limit), error: null };
  } catch {
    return { data: fallbackPublishedBlogPosts.slice(0, limit), error: null };
  }
}

export async function getPublishedBlogPostBySlug(slug: string): Promise<BlogServerResult<BlogPost | null>> {
  try {
    const res = await fetch(`${getBackendApiBase()}/blog/slug/${encodeURIComponent(slug)}`, { cache: "no-store" });
    const payload = await parseJson<BlogPost & { message?: string }>(res);

    if (!res.ok) {
      const fallback = getFallbackPostBySlug(slug);
      if (fallback) {
        return { data: fallback, error: null };
      }
      if (res.status === 404) {
        return { data: null, error: null };
      }
      return { data: null, error: payload?.message || "Failed to fetch blog post" };
    }

    return { data: payload || null, error: null };
  } catch {
    const fallback = getFallbackPostBySlug(slug);
    if (fallback) {
      return { data: fallback, error: null };
    }
    return { data: null, error: "Blog post is unavailable right now." };
  }
}
