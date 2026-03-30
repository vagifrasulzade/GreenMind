export function AuthDivider({ label = "Or continue with" }: { label?: string }) {
  return (
    <div className="relative py-2">
      <div className="absolute inset-0 flex items-center">
        <span className="w-full border-t border-[#d7e8e2] dark:border-[#32443f]" />
      </div>
      <div className="relative flex justify-center">
        <span className="bg-white/90 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6d8a82] backdrop-blur-md dark:bg-[#17221f]/95 dark:text-[#9fb5ad]">
          {label}
        </span>
      </div>
    </div>
  );
}
