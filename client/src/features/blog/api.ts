import type { BlogPost } from "./types";

type BlogQuery = {
  q?: string;
  status?: "all" | "draft" | "published";
  limit?: number;
};

async function parse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) throw new Error(data?.message || "Request failed");
  return data;
}

export const getBlogPostsApi = async (query?: BlogQuery) => {
  const params = new URLSearchParams();
  if (query?.q) params.set("q", query.q);
  if (query?.status && query.status !== "all") params.set("status", query.status);
  if (query?.limit) params.set("limit", String(query.limit));

  const res = await fetch(`/api/blog${params.toString() ? `?${params.toString()}` : ""}`, {
    cache: "no-store",
    credentials: "include",
  });

  return parse<BlogPost[]>(res);
};

export const getBlogPostByIdApi = async (id: string) => {
  const res = await fetch(`/api/blog/${id}`, {
    cache: "no-store",
    credentials: "include",
  });

  return parse<BlogPost>(res);
};

export const getBlogPostBySlugApi = async (slug: string) => {
  const res = await fetch(`/api/blog/slug/${encodeURIComponent(slug)}`, {
    cache: "no-store",
    credentials: "include",
  });

  return parse<BlogPost>(res);
};
