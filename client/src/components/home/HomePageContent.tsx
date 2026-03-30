import HeroSection from "@/components/home/HeroSection";
import BestSellingSection from "@/components/home/BestSellingSection";
import AboutSection from "@/components/home/AboutSection";
import CategoriesSection from "@/components/home/CategoriesSection";
import TestimonialSection from "@/components/home/TestimonialSection";
import BlogPreviewSection from "@/components/home/BlogPreviewSection";

export default function HomePageContent({ locale }: { locale: string }) {
  return (
    <div className="relative overflow-hidden bg-white pb-6 dark:bg-zinc-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-linear-to-b from-[#EEF8F4] to-transparent dark:from-zinc-900" />
      <HeroSection />
      <BestSellingSection locale={locale} />
      <AboutSection locale={locale} />
      <CategoriesSection locale={locale} />
      <TestimonialSection />
      <BlogPreviewSection locale={locale} />
    </div>
  );
}
