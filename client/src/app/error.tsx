"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertCircle, Home, RefreshCcw } from "lucide-react";
import { motion } from "framer-motion";
import Container from "@/components/layout/Container";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative overflow-hidden bg-white py-16 sm:py-24">
      <div className="pointer-events-none absolute left-[-7rem] top-[-7rem] h-72 w-72 rounded-full bg-[#DCEFEA] blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-9rem] right-[-9rem] h-80 w-80 rounded-full bg-[#CFE5E0] blur-3xl" />

      <Container>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto max-w-3xl rounded-3xl border border-black/5 bg-white p-8 text-center shadow-[0_20px_42px_rgba(0,0,0,0.07)] sm:p-12"
        >
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#DCEFEA]">
            <AlertCircle className="h-8 w-8 text-black" />
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight text-black sm:text-5xl">Something went wrong</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-gray-600 sm:text-base">
            We could not load this page right now. Please try again, or return home and continue browsing GreenMind.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6D8CF] focus-visible:ring-offset-2"
            >
              <RefreshCcw className="h-4 w-4 text-white" />
              <span className="text-white">Try Again</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#F3FAF8]"
            >
              <Home className="h-4 w-4" /> Go Home
            </Link>
          </div>
        </motion.div>
      </Container>
    </div>
  );
}
