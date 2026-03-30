export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow ? (
        <p className="inline-flex rounded-full bg-[#DCEFEA] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-black/70">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-4 text-3xl font-extrabold leading-tight text-black sm:text-4xl lg:text-5xl">{title}</h2>
      {subtitle ? <p className="mt-4 text-[15px] leading-relaxed text-gray-500 sm:text-base">{subtitle}</p> : null}
    </div>
  );
}
