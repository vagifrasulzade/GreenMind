"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Container from "@/components/layout/Container";
import { testimonials } from "@/components/home/data";
import { useScopedI18n } from "@/i18n/provider";

type TestimonialItem = {
  id: number;
  name: string;
  roleKey: string;
  rating: string;
  image: string;
  reviewKey: string;
};

function chunkTestimonials(items: TestimonialItem[], size: number) {
  const chunks: TestimonialItem[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

export default function TestimonialSection() {
  const prefersReducedMotion = useReducedMotion();
  const t = useScopedI18n("home");
  const [activePage, setActivePage] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [cardsPerView, setCardsPerView] = useState(2);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const onResize = () => setCardsPerView(window.innerWidth >= 1024 ? 2 : 1);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const pages = useMemo(() => chunkTestimonials(testimonials as TestimonialItem[], cardsPerView), [cardsPerView]);
  const safeActivePage = Math.min(activePage, Math.max(pages.length - 1, 0));
  const canNavigate = pages.length > 1;

  useEffect(() => {
    if (!canNavigate || prefersReducedMotion || isPaused) return;

    const intervalId = window.setInterval(() => {
      setDirection(1);
      setActivePage((prev) => (prev + 1) % pages.length);
    }, 6500);

    return () => window.clearInterval(intervalId);
  }, [canNavigate, isPaused, pages.length, prefersReducedMotion]);

  const goNext = () => {
    if (!canNavigate) return;
    setDirection(1);
    setActivePage((prev) => (prev + 1) % pages.length);
  };

  const goPrev = () => {
    if (!canNavigate) return;
    setDirection(-1);
    setActivePage((prev) => (prev - 1 + pages.length) % pages.length);
  };

  const onDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: { offset: { x: number } }) => {
    if (!canNavigate || prefersReducedMotion) return;
    if (info.offset.x < -70) goNext();
    if (info.offset.x > 70) goPrev();
  };

  const currentPage = pages[safeActivePage] ?? [];

  return (
    <motion.section
      className="py-16 sm:py-20"
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: "easeOut" }}
    >
      <Container>
        <div className="flex items-end justify-between gap-6">
          <h2 className="max-w-[15ch] text-4xl font-extrabold leading-tight text-black">{t.t("testimonials.title")}</h2>
          <div className="hidden items-center gap-2 sm:flex">
            {pages.map((_, idx) => {
              const isActive = idx === safeActivePage;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={t.t("testimonials.goToSlide", { slide: idx + 1 })}
                  onClick={() => {
                    setDirection(idx > safeActivePage ? 1 : -1);
                    setActivePage(idx);
                  }}
                  className="inline-flex items-center"
                >
                  <motion.span
                    className={`h-1.5 rounded-full ${isActive ? "bg-[#9fc8bf]" : "bg-black/15"}`}
                    animate={{ width: isActive ? 32 : 8 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: "easeOut" }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="mt-10"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") goNext();
            if (event.key === "ArrowLeft") goPrev();
          }}
        >
          <AnimatePresence custom={direction} mode="wait">
            <motion.div
              key={safeActivePage}
              custom={direction}
              initial={{ opacity: 0, x: prefersReducedMotion ? 0 : direction > 0 ? 34 : -34 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: prefersReducedMotion ? 0 : direction > 0 ? -34 : 34 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: "easeOut" }}
              drag={prefersReducedMotion ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.22}
              onDragEnd={onDragEnd}
              className="grid gap-6 lg:grid-cols-2"
            >
              {currentPage.map((person, idx) => (
                <motion.article
                  key={person.id}
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.36, delay: prefersReducedMotion ? 0 : idx * 0.08 }}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : {
                          y: -4,
                          boxShadow: "0 16px 24px rgba(0,0,0,0.09)",
                        }
                  }
                  className="rounded-2xl border border-[#D3E7E1] bg-linear-to-br from-[#DCEFEA] to-[#EAF7F2] p-6"
                >
                  <p className="text-[15px] leading-relaxed text-gray-700">{t.t(person.reviewKey)}</p>
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Image src={person.image} alt={person.name} width={160} height={160} className="h-16 w-16 rounded-2xl object-cover" loading="lazy" />
                      <div>
                        <h3 className="text-base font-bold text-black">{person.name}</h3>
                        <p className="text-sm text-gray-500">{t.t(person.roleKey)}</p>
                      </div>
                    </div>
                    <p className="inline-flex items-center gap-1 text-sm font-bold text-black">
                      <Star size={14} fill="currentColor" /> {person.rating}
                    </p>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </Container>
    </motion.section>
  );
}
