"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

type ProductImageGalleryProps = {
  name: string;
  images?: string[];
};

export function ProductImageGallery({ name, images = [] }: ProductImageGalleryProps) {
  const gallery = useMemo(() => (images.length > 0 ? images : ["/images/products/placeholder.png"]), [images]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = gallery[activeIndex] || gallery[0];

  return (
    <section className="grid gap-3 sm:grid-cols-[88px_minmax(0,1fr)]">
      <div className="order-2 flex gap-2 overflow-x-auto pb-1 sm:order-1 sm:flex-col sm:overflow-visible">
        {gallery.map((image, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-white transition sm:h-22 sm:w-22 ${
                isActive ? "border-emerald-500 ring-2 ring-emerald-100" : "border-zinc-200 hover:border-emerald-300"
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <Image src={image} alt={`${name} thumbnail ${index + 1}`} fill className="object-cover" />
            </button>
          );
        })}
      </div>

      <div className="order-1 relative overflow-hidden rounded-2xl border border-zinc-200 bg-[#f3faf7] sm:order-2">
        <Image src={activeImage} alt={name} width={800} height={700} className="h-[360px] w-full object-cover sm:h-[460px]" priority />
      </div>
    </section>
  );
}
