/** Up to two initials from a full name for avatar fallbacks. */
export function getInitials(name: string, max = 2): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, max).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** First word of a name for compact navbar labels. */
export function shortFirstName(name: string): string {
  const first = name.trim().split(/\s+/)[0];
  return first || name;
}

const avatarGradientPresets = [
  "bg-linear-to-br from-emerald-500 via-emerald-600 to-teal-700",
  "bg-linear-to-br from-sky-500 via-cyan-600 to-emerald-700",
  "bg-linear-to-br from-violet-500 via-indigo-600 to-sky-700",
  "bg-linear-to-br from-amber-500 via-orange-500 to-rose-600",
  "bg-linear-to-br from-zinc-500 via-zinc-600 to-slate-700",
] as const;

/** Stable gradient style based on a user name. */
export function getAvatarGradientClass(name: string): string {
  const input = name.trim().toLowerCase();
  if (!input) return avatarGradientPresets[0];

  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 2147483647;
  }

  return avatarGradientPresets[Math.abs(hash) % avatarGradientPresets.length];
}
