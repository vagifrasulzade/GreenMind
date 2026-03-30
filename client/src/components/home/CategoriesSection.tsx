import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Container from "@/components/layout/Container";
import { categories } from "@/components/home/data";
import { getMessages, resolveLocale } from "@/i18n/messages";

export default function CategoriesSection({ locale }: { locale: string }) {
  const messages = getMessages(resolveLocale(locale));
  const t = messages.home;

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-extrabold text-black">{t.categories.title}</h2>
          <p className="mt-3 text-[15px] text-gray-500">{t.categories.subtitle}</p>
        </div>
      </Container>

      <div className="mt-12 bg-linear-to-r from-[#CFE5E0] via-[#D9ECE7] to-[#CFE5E0] px-4 py-12 sm:px-8 sm:py-16">
        <Container>
          <div className="grid gap-6 md:grid-cols-3">
            {categories.map((category, index) => {
              const categoryTitle = (t.categories?.items && t.categories.items[index]) || category.title;
              return (
                <article key={category.title} className={index === 1 ? "md:-mt-8" : ""}>
                  <Image
                    src={category.image}
                    alt={categoryTitle}
                    width={900}
                    height={1200}
                    className="h-88 w-full rounded-3xl object-cover shadow-[0_12px_20px_rgba(0,0,0,0.07)]"
                    loading="lazy"
                  />
                  <h3 className="mt-5 text-center text-xl font-bold text-black">{categoryTitle}</h3>
                  {index === 1 ? (
                    <>
                      <p className="mx-auto mt-3 max-w-xs text-center text-sm text-gray-500">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                      <div className="mt-5 flex justify-center">
                        <Link href={`/${locale}/products`} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black">
                          {t.categories.explore} <ArrowRight size={15} />
                        </Link>
                      </div>
                    </>
                  ) : null}
                </article>
              );
            })}
          </div>
        </Container>
      </div>
    </section>
  );
}
