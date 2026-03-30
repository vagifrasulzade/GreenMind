import { useScopedI18n } from "@/i18n/provider";

type ProfileCompletionData = {
  profilePhoto?: string | null;
  fullName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  dateOfBirth?: string | null;
  country?: string | null;
  city?: string | null;
  address?: string | null;
};

type ProfileCompletionCardProps = {
  profile: ProfileCompletionData;
  helperText?: string;
  showChecklist?: boolean;
};

type CompletionField = {
  key: keyof ProfileCompletionData;
};

const COMPLETION_FIELDS: CompletionField[] = [
  { key: "profilePhoto" },
  { key: "fullName" },
  { key: "email" },
  { key: "phoneNumber" },
  { key: "dateOfBirth" },
  { key: "country" },
  { key: "city" },
  { key: "address" },
];

function isValueFilled(value: string | null | undefined): boolean {
  return Boolean(value && value.trim().length > 0);
}

export function ProfileCompletionCard({
  profile,
  helperText,
  showChecklist = true,
}: ProfileCompletionCardProps) {
  const t = useScopedI18n("dashboardHome");
  const completedCount = COMPLETION_FIELDS.filter((field) => isValueFilled(profile[field.key])).length;
  const totalCount = COMPLETION_FIELDS.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  const missingFields = COMPLETION_FIELDS.filter((field) => !isValueFilled(profile[field.key]));
  const stepsLeft = totalCount - completedCount;
  const helperTextValue = helperText || t.t("profileCompletion.helperText");

  return (
    <section className="rounded-2xl border border-[#dcece6] bg-[linear-gradient(160deg,#ffffff_0%,#f4fbf8_72%,#eef8f3_100%)] p-5 shadow-[0_10px_30px_rgba(20,77,61,0.08)] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold tracking-[-0.01em] text-[#163c31] sm:text-lg">{t.t("profileCompletion.title")}</h3>
        <span className="rounded-full border border-[#cfe5dd] bg-white px-3 py-1 text-sm font-semibold text-[#1f5e4d] shadow-sm">
          {percentage}%
        </span>
      </div>

      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#dfede7]">
        <div
          className="h-full rounded-full bg-linear-to-r from-[#256a57] to-[#1f5e4d] transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.t("profileCompletion.ariaLabel")}
        />
      </div>

      <p className="mt-3 text-sm text-[#4e7266]">{helperTextValue}</p>

      {stepsLeft > 0 ? (
        <p className="mt-3 inline-flex rounded-full border border-[#d6e8e1] bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.08em] text-[#2f6b59]">
          {stepsLeft === 1
            ? t.t("profileCompletion.stepsLeftSingle", { count: stepsLeft })
            : t.t("profileCompletion.stepsLeftPlural", { count: stepsLeft })}
        </p>
      ) : (
        <p className="mt-3 inline-flex rounded-full border border-[#cfe7de] bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.08em] text-[#1f5e4d]">
          {t.t("profileCompletion.complete")}
        </p>
      )}

      {showChecklist && missingFields.length > 0 ? (
        <ul className="mt-4 grid gap-2 text-sm text-[#234c40] sm:grid-cols-2">
          {missingFields.slice(0, 4).map((field) => (
            <li key={field.key} className="flex items-center gap-2 rounded-xl bg-white/75 px-3 py-2">
              <span className="size-1.5 rounded-full bg-[#2f6b59]" aria-hidden="true" />
              <span>{t.t(`profileCompletion.fields.${field.key}`)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export type { ProfileCompletionData };
