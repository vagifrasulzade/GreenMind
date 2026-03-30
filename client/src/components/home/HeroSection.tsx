"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import Container from "@/components/layout/Container";
import { useScopedI18n } from "@/i18n/provider";

function AnimatedCount({ value, suffix = "+", duration = 0.9 }: { value: number; suffix?: string; duration?: number }) {
  const prefersReducedMotion = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let raf = 0;
    let start = 0;

    const tick = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(value * eased));

      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [duration, prefersReducedMotion, value]);

  return (
    <span>
      {prefersReducedMotion ? value : count}
      {suffix}
    </span>
  );
}

export default function HeroSection() {
  const t = useScopedI18n("home");
  const prefersReducedMotion = useReducedMotion();
  const router = useRouter();
  const params = useParams<{ locale?: string }>();
  const locale = typeof params?.locale === "string" ? params.locale : "";
  const [searchTerm, setSearchTerm] = useState("");

  const softEase = [0.22, 1, 0.36, 1] as const;

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuery = searchTerm.trim();
    const queryString = trimmedQuery ? `?q=${encodeURIComponent(trimmedQuery)}` : "";
    const productsPath = locale ? `/${locale}/products${queryString}` : `/products${queryString}`;
    router.push(productsPath);
  };

  return (
    <motion.section
      className="pt-8 sm:pt-12"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: softEase }}
    >
      <Container>
        <motion.div
          className="relative overflow-hidden rounded-3xl bg-[#B8D1D1] px-6 py-8 dark:bg-zinc-900 sm:px-10 sm:py-11 lg:px-12 lg:py-12"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.04, ease: softEase }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
            <motion.div
              className="max-w-120"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: softEase }}
            >
              <motion.h1
                className="max-w-[10ch] text-4xl font-extrabold leading-[0.92] text-black dark:text-zinc-100 sm:text-5xl lg:text-[3.35rem]"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.18, ease: softEase }}
              >
                {t.t("heroTitle")}
              </motion.h1>

              <div className="mt-7 flex items-center gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.24, ease: softEase }}
                >
                  <p className="text-4xl font-bold text-black dark:text-zinc-100">
                    <AnimatedCount value={50} />
                  </p>
                  <p className="mt-0.5 text-sm text-black/75 dark:text-zinc-300">{t.t("plantSpecies")}</p>
                </motion.div>
                <div className="h-11 w-px bg-black/25 dark:bg-zinc-700" />
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.3, ease: softEase }}
                >
                  <p className="text-4xl font-bold text-black dark:text-zinc-100">
                    <AnimatedCount value={100} />
                  </p>
                  <p className="mt-0.5 text-sm text-black/75 dark:text-zinc-300">{t.t("customers")}</p>
                </motion.div>
              </div>

              <motion.form
                className="mt-8 flex max-w-md items-center rounded-2xl bg-white px-4 py-2.5 shadow-[0_8px_18px_rgba(0,0,0,0.09)] transition-all duration-300 focus-within:shadow-[0_14px_24px_rgba(0,0,0,0.12)] dark:bg-zinc-800"
                onSubmit={handleSearchSubmit}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.36, ease: softEase }}
              >
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={t.t("searchPlaceholder")}
                  className="w-full border-none bg-transparent text-sm text-black outline-none placeholder:text-gray-400 dark:text-zinc-100 dark:placeholder:text-zinc-400"
                />
                <motion.button
                  type="submit"
                  className="grid h-9 w-9 place-items-center rounded-xl bg-[#D1E8E3] text-black transition-colors hover:bg-[#C2DDD6] dark:bg-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-600"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  aria-label={t.t("searchAria")}
                >
                  <Search size={18} />
                </motion.button>
              </motion.form>
            </motion.div>

            <motion.div
              className="relative mx-auto w-full max-w-92 lg:mx-0 lg:ml-auto"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.2, ease: softEase }}
            >
              <motion.div
                className="absolute right-0 top-3 h-84 w-71 rounded-t-[9.5rem] rounded-b-[9.5rem] bg-[#1f1f22] sm:h-94 sm:w-75"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.24, ease: softEase }}
              />

              <motion.div
                className="relative z-10"
                initial={{ opacity: 0, scale: 0.985 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 1, scale: 1 }
                    : {
                        opacity: 1,
                        scale: 1,
                        y: [0, -4, 0],
                      }
                }
                whileHover={{ scale: 1.01 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.45, delay: 0.3, ease: softEase }
                    : {
                        opacity: { duration: 0.45, delay: 0.3, ease: softEase },
                        scale: { duration: 0.45, delay: 0.3, ease: softEase },
                        y: { duration: 5.5, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" },
                      }
                }
              >
                <Image
                  src="/images/hero/d50940bec736256eb1f7aea1945f94fa8929b37b.png"
                  alt="GreenMind hero plant"
                  width={450}
                  height={530}
                  className="relative z-10 ml-auto mr-2 h-88 w-auto object-contain sm:h-100"
                  priority
                />
              </motion.div>

              <motion.div
                className="absolute -left-14 top-[56%] h-auto w-24 sm:w-28"
                animate={prefersReducedMotion ? { opacity: 1 } : { y: [0, -2, 0], rotate: [0, -1, 0] }}
                transition={prefersReducedMotion ? { duration: 0.2 } : { duration: 6.8, repeat: Infinity, ease: "easeInOut" }}
              >
                <Image
                  src="/images/hero/Vector 186.png"
                  alt="Decorative arrow left"
                  width={110}
                  height={72}
                  className="h-auto w-24 sm:w-28"
                  loading="lazy"
                />
              </motion.div>

              <motion.div
                className="absolute -right-2 top-0 h-auto w-16 sm:w-20"
                animate={prefersReducedMotion ? { opacity: 1 } : { y: [0, 2, 0], rotate: [0, 1, 0] }}
                transition={prefersReducedMotion ? { duration: 0.2 } : { duration: 7.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Image
                  src="/images/hero/Vector 187.png"
                  alt="Decorative arrow right"
                  width={80}
                  height={120}
                  className="h-auto w-16 sm:w-20"
                  loading="lazy"
                />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </Container>
    </motion.section>
  );
}
