import { getBackendApiBase } from "@/lib/server-api-base";
import type { BlogPost } from "@/features/blog/types";

type BlogServerResult<T> = {
  data: T;
  error: string | null;
};

async function parseJson<T>(res: Response): Promise<T> {
  return (await res.json().catch(() => ({}))) as T;
}

export async function getPublishedBlogPosts(limit = 12): Promise<BlogServerResult<BlogPost[]>> {
  try {
    const query = new URLSearchParams({ status: "published", limit: String(limit) });
    const res = await fetch(`${getBackendApiBase()}/blog?${query.toString()}`, { cache: "no-store" });
    const payload = await parseJson<BlogPost[] & { message?: string }>(res);

    if (!res.ok) {
      return { data: [], error: payload?.message || "Failed to fetch blog posts" };
    }

    return { data: Array.isArray(payload) ? payload : [], error: null };
  } catch {
    return { data: [], error: "Blog posts are unavailable right now." };
  }
}

export async function getPublishedBlogPostBySlug(slug: string): Promise<BlogServerResult<BlogPost | null>> {
  try {
    const res = await fetch(`${getBackendApiBase()}/blog/slug/${encodeURIComponent(slug)}`, { cache: "no-store" });
    const payload = await parseJson<BlogPost & { message?: string }>(res);

    if (!res.ok) {
      return { data: null, error: payload?.message || "Failed to fetch blog post" };
    }

    return { data: payload || null, error: null };
  } catch {
    return { data: null, error: "Blog post is unavailable right now." };
  }
}
