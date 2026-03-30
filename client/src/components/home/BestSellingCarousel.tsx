"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { BestSellingProductCard } from "./BestSellingProductCard";

type BestSellingItem = {
  id: string;
  slug: string;
  name: string;
  categoryName?: string;
  stock?: number;
  price: number;
  image: string;
};

type BestSellingCarouselProps = {
  locale: string;
  items: BestSellingItem[];
};

function getCardsPerView(width: number): number {
  if (width >= 1280) return 3;
  if (width >= 768) return 2;
  return 1;
}

export function BestSellingCarousel({ locale, items }: BestSellingCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [cardsPerView, setCardsPerView] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const handleResize = () => setCardsPerView(getCardsPerView(window.innerWidth));
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const pages = useMemo(() => {
    const chunked: BestSellingItem[][] = [];
    for (let i = 0; i < items.length; i += cardsPerView) {
      chunked.push(items.slice(i, i + cardsPerView));
    }
    return chunked;
  }, [items, cardsPerView]);

  const safeActivePage = Math.min(activePage, Math.max(pages.length - 1, 0));

  const canNavigate = pages.length > 1;

  const next = () => {
    if (!canNavigate) return;
    setDirection(1);
    setActivePage((prev) => (prev + 1) % pages.length);
  };

  const prev = () => {
    if (!canNavigate) return;
    setDirection(-1);
    setActivePage((prev) => (prev - 1 + pages.length) % pages.length);
  };

  useEffect(() => {
    if (!canNavigate || prefersReducedMotion || isPaused) return;

    const autoplay = window.setInterval(() => {
      setDirection(1);
      setActivePage((prev) => (prev + 1) % pages.length);
    }, 5000);

    return () => window.clearInterval(autoplay);
  }, [canNavigate, isPaused, pages.length, prefersReducedMotion]);

  const onDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: { offset: { x: number } }) => {
    if (!canNavigate || prefersReducedMotion) return;
    if (info.offset.x < -70) next();
    if (info.offset.x > 70) prev();
  };

  const slideVariants = {
    enter: (dir: 1 | -1) => ({ x: prefersReducedMotion ? 0 : dir > 0 ? 40 : -40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: 1 | -1) => ({ x: prefersReducedMotion ? 0 : dir > 0 ? -40 : 40, opacity: 0 }),
  };

  const visibleItems = pages[safeActivePage] ?? [];

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="absolute -top-16 right-0 z-20 flex items-center gap-2 md:-top-20">
        <button
          type="button"
          onClick={prev}
          disabled={!canNavigate}
          aria-label="Previous products"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6E7E2] bg-white text-[#1f7a5a] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          disabled={!canNavigate}
          aria-label="Next products"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6E7E2] bg-white text-[#1f7a5a] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl">
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={safeActivePage}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: "easeOut" }}
            drag={prefersReducedMotion ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={onDragEnd}
            className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {visibleItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.25, delay: prefersReducedMotion ? 0 : idx * 0.06 }}
              >
                <BestSellingProductCard
                  locale={locale}
                  slug={item.slug}
                  name={item.name}
                  categoryName={item.categoryName}
                  stock={item.stock}
                  price={item.price}
                  image={item.image}
                />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {pages.length > 1 ? (
        <div className="mt-5 flex items-center justify-center gap-2">
          {pages.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => {
                setDirection(idx > safeActivePage ? 1 : -1);
                setActivePage(idx);
              }}
              className={`h-2.5 rounded-full transition-all ${idx === safeActivePage ? "w-7 bg-[#1f7a5a]" : "w-2.5 bg-[#C9D8D3] hover:bg-[#a9c1b8]"}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
