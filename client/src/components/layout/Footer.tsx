import Link from "next/link";
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";
import { useScopedI18n } from "@/i18n/provider";

export default function Footer({ locale = "en" }: { locale?: string }) {
  const t = useScopedI18n("footer");
  const common = useScopedI18n("common");

  return (
    <footer className="mt-24 bg-[#CFE5E0] dark:bg-zinc-900 dark:text-zinc-100">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.5fr_2fr] lg:px-8">
        <div className="max-w-sm">
          <h3 className="text-lg font-extrabold tracking-[0.16em] text-black dark:text-zinc-100">GREENMIND</h3>
          <p className="mt-4 text-sm text-gray-700 dark:text-zinc-200">{t.t("tagline")}</p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-black/20 p-2 text-black transition-colors hover:bg-white/70 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
              aria-label="Facebook"
            >
              <FaFacebook size={16} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-black/20 p-2 text-black transition-colors hover:bg-white/70 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
              aria-label="Instagram"
            >
              <FaInstagram size={16} />
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-black/20 p-2 text-black transition-colors hover:bg-white/70 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
              aria-label="X"
            >
              <FaTwitter size={16} />
            </a>
          </div>
          <p className="mt-8 text-sm text-gray-600 dark:text-zinc-400">
            2026 {t.t("rights")}{" "}
            <Link href={`/${locale}/terms`} className="underline underline-offset-2 hover:text-black dark:hover:text-zinc-100">
              {t.t("terms")}
            </Link>{" "}
            &{" "}
            <Link href={`/${locale}/privacy`} className="underline underline-offset-2 hover:text-black dark:hover:text-zinc-100">
              {t.t("privacy")}
            </Link>
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <h4 className="text-base font-bold text-black dark:text-zinc-100">{t.t("information")}</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-gray-700 dark:text-zinc-200">
              <li>
                <Link href={`/${locale}/about`}>{t.t("about")}</Link>
              </li>
              <li>
                <Link href={`/${locale}/terms`}>{t.t("terms")}</Link>
              </li>
              <li>
                <Link href={`/${locale}/privacy`}>{t.t("privacy")}</Link>
              </li>
              <li>
                <Link href={`/${locale}/products`}>{t.t("product")}</Link>
              </li>
              <li>
                <Link href={`/${locale}/blog`}>{common.t("blog")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-base font-bold text-black dark:text-zinc-100">{t.t("company")}</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-gray-700 dark:text-zinc-200">
              <li>
                <Link href={`/${locale}/community`}>{t.t("community")}</Link>
              </li>
              <li>
                <Link href={`/${locale}/careers`}>{t.t("careers")}</Link>
              </li>
              <li>
                <Link href={`/${locale}/our-story`}>{t.t("ourStory")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-base font-bold text-black dark:text-zinc-100">{t.t("support")}</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-gray-700 dark:text-zinc-200">
              <li>
                <Link href={`/${locale}/getting-started`}>{t.t("gettingStarted")}</Link>
              </li>
              {/* <li>
                <Link href={`/${locale}/pricing`}>Pricing</Link>
              </li> */}
              <li>
                <Link href={`/${locale}/resources`}>{t.t("resources")}</Link>
              </li>
              <li>
                <Link href={`/${locale}/contact`}>{common.t("contact")}</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
