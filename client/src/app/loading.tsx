import { Leaf } from "lucide-react";
import Container from "@/components/layout/Container";

export default function Loading() {
  return (
    <div className="relative overflow-hidden bg-white py-14 sm:py-20">
      <div className="pointer-events-none absolute left-0 top-0 h-56 w-56 rounded-full bg-[#DCEFEA]/70 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-[#CFE5E0]/70 blur-3xl" />

      <Container>
        <div className="mx-auto max-w-5xl rounded-3xl border border-black/5 bg-white p-6 shadow-[0_20px_40px_rgba(0,0,0,0.06)] sm:p-8 lg:p-10">
          <div className="flex items-center justify-center gap-3 text-black">
            <span className="inline-flex h-10 w-10 animate-pulse items-center justify-center rounded-full bg-[#DCEFEA]">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <p className="text-lg font-bold">Loading GreenMind...</p>
              <p className="text-sm text-gray-500">Preparing your green space...</p>
            </div>
          </div>

          <div className="mt-8 space-y-5">
            <div className="h-64 animate-pulse rounded-3xl bg-[#ECF6F3]" />
            <div className="grid gap-4 md:grid-cols-3">
              <div className="h-52 animate-pulse rounded-2xl bg-[#F2FAF7]" />
              <div className="h-52 animate-pulse rounded-2xl bg-[#F2FAF7]" />
              <div className="h-52 animate-pulse rounded-2xl bg-[#F2FAF7]" />
            </div>
            <div className="h-40 animate-pulse rounded-2xl bg-[#E7F4EF]" />
          </div>
        </div>
      </Container>
    </div>
  );
}
