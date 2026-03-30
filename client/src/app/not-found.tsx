"use client";

import Link from "next/link";
import { Home, Leaf, Search } from "lucide-react";
import { motion } from "framer-motion";
import Container from "@/components/layout/Container";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden bg-white py-16 sm:py-24">
      <div className="pointer-events-none absolute left-[-8rem] top-[-8rem] h-72 w-72 rounded-full bg-[#DCEFEA] blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-8rem] right-[-8rem] h-80 w-80 rounded-full bg-[#CFE5E0] blur-3xl" />

      <Container>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto max-w-3xl rounded-3xl border border-black/5 bg-white p-8 text-center shadow-[0_20px_42px_rgba(0,0,0,0.07)] sm:p-12"
        >
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-[#DCEFEA]">
            <Leaf className="h-8 w-8 text-black" />
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-black/55">404</p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight text-black sm:text-5xl">Page not found</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-gray-600 sm:text-base">
            Oops, this page could not be found. It may have been moved, renamed, or no longer exists.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6D8CF] focus-visible:ring-offset-2"
            >
              <Home className="h-4 w-4 text-white" />
              <span className="text-white">Back to Home</span>
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#F3FAF8]"
            >
              <Search className="h-4 w-4" /> Explore Products
            </Link>
          </div>
        </motion.div>
      </Container>
    </div>
  );
}
