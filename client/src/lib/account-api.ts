/** Same-origin BFF under `/api/*` (forwards cookies to Express). */

async function parseJson<T>(res: Response): Promise<T> {
  return (await res.json().catch(() => ({}))) as T;
}

async function tryOAuthBackendSync() {
  try {
    await fetch("/api/auth/oauth-sync", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    // Best-effort only.
  }
}

async function fetchWithOAuthRetry(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  let res = await fetch(input, init);
  if (res.status !== 401) return res;

  // OAuth users may have NextAuth session but miss backend token cookie.
  await tryOAuthBackendSync();
  res = await fetch(input, init);
  return res;
}

export async function patchProfile(body: {
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  dateOfBirth?: string;
  country?: string;
  city?: string;
  address?: string;
  avatarUrl?: string;
}) {
  const res = await fetchWithOAuthRetry("/api/users/profile", {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{ message?: string }>(res);
  if (!res.ok) throw new Error(data.message || "Could not update profile");
  return data;
}

export async function uploadAvatar(file: File) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload/cloudinary", {
    method: "POST",
    credentials: "include",
    body: fd,
  });
  const data = await parseJson<{ url?: string; message?: string }>(res);
  if (!res.ok) throw new Error(data.message || "Upload failed");
  if (!data.url) throw new Error("No image URL returned");
  return data.url;
}

export async function patchPassword(body: { currentPassword: string; newPassword: string }) {
  const res = await fetchWithOAuthRetry("/api/users/password", {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{ message?: string }>(res);
  if (!res.ok) throw new Error(data.message || "Could not update password");
  return data;
}

export async function patchPreferences(body: Record<string, unknown>) {
  const res = await fetchWithOAuthRetry("/api/users/preferences", {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{ message?: string }>(res);
  if (!res.ok) throw new Error(data.message || "Could not save preferences");
  return data;
}

export async function deleteAccount() {
  const res = await fetchWithOAuthRetry("/api/users/account", {
    method: "DELETE",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ confirmation: "DELETE" }),
  });
  const data = await parseJson<{ message?: string }>(res);
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error(
        "Unauthorized: OAuth session is active, but backend account token is missing. Sign in with email/password account to delete this backend profile."
      );
    }
    throw new Error(data.message || "Could not delete account");
  }
  return data;
}

export async function getAddresses() {
  const res = await fetchWithOAuthRetry("/api/users/addresses", { credentials: "include", cache: "no-store" });
  const data = await parseJson<unknown>(res);
  if (!res.ok) throw new Error("Could not load addresses");
  return data;
}

export async function postAddress(body: Record<string, unknown>) {
  const res = await fetchWithOAuthRetry("/api/users/addresses", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{ message?: string }>(res);
  if (!res.ok) throw new Error(data.message || "Could not save address");
  return data;
}

export async function patchAddress(id: string, body: Record<string, unknown>) {
  const res = await fetchWithOAuthRetry(`/api/users/addresses/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await parseJson<{ message?: string }>(res);
  if (!res.ok) throw new Error(data.message || "Could not update address");
  return data;
}

export async function deleteAddress(id: string) {
  const res = await fetchWithOAuthRetry(`/api/users/addresses/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  const data = await parseJson<{ message?: string }>(res);
  if (!res.ok) throw new Error(data.message || "Could not remove address");
  return data;
}

export async function markAllNotificationsRead() {
  const res = await fetchWithOAuthRetry("/api/notifications/read-all", {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  if (!res.ok) throw new Error("Could not mark all read");
}

export async function deleteNotification(id: string) {
  const res = await fetchWithOAuthRetry(`/api/notifications/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Could not delete notification");
}
