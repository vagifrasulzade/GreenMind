"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Heart, Share2, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";

import Container from "@/components/layout/Container";
import { ProductDetailsTabs } from "@/components/product/ProductDetailsTabs";
import { ProductImageGallery } from "@/components/product/ProductImageGallery";
import { ProductQuantitySelector } from "@/components/product/ProductQuantitySelector";
import { ProductTrustStrip } from "@/components/product/ProductTrustStrip";
import { ProductVariantSelector } from "@/components/product/ProductVariantSelector";
import { RelatedProductsSection } from "@/components/product/RelatedProductsSection";
import { Button } from "@/components/ui/button";
import { addCartItemApi } from "@/features/cart/api";
import { getProductBySlug, getRelatedProductsBySlug } from "@/features/products/api";
import { useCartStore } from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";
import { api } from "@/lib/axios";
import { dispatchCartUpdated } from "@/lib/cart-events";
import {
  buildProductVariants,
  findVariantByKey,
  getDefaultVariant,
  getVariantDisplayImages,
  getVariantKey,
  isVariantSelectable,
} from "@/lib/product-variants";
import { useWishlistStore } from "@/store/wishlist.store";
import type { Product, ProductVariant } from "@/types/product";
import { useCurrency } from "@/hooks/useCurrency";

export default function ProductDetailsPage() {
  const params = useParams<{ locale: string; slug: string }>();
  const router = useRouter();
  const locale = params?.locale || "en";
  const slug = params?.slug || "";
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [qty, setQty] = useState(1);
  const [selectedVariantKey, setSelectedVariantKey] = useState<string | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const replaceFromServer = useCartStore((s) => s.replaceFromServer);
  const { user, loading: authLoading } = useAuthStore();
  const ids = useWishlistStore((s) => s.ids);
  const toggleWishlistLocal = useWishlistStore((s) => s.toggle);
  const { formatFromBase } = useCurrency();

  useEffect(() => {
    const load = async () => {
      if (!slug) return;
      setLoading(true);
      setError(null);
      try {
        const productData = await getProductBySlug(slug);
        if (!productData || !productData._id) {
          setError("Product not found");
          setProduct(null);
          setRelated([]);
          return;
        }
        setProduct(productData);
        const relatedData = await getRelatedProductsBySlug(slug, 4);
        setRelated(Array.isArray(relatedData) ? relatedData : []);
      } catch {
        setError("Something went wrong. Product not found.");
        setProduct(null);
        setRelated([]);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [slug]);

  const variants: ProductVariant[] = useMemo(() => buildProductVariants(product), [product]);

  useEffect(() => {
    if (!variants.length) return;
    const selected = findVariantByKey(variants, selectedVariantKey);
    if (selected) return;
    const fallback = getDefaultVariant(variants);
    setSelectedVariantKey(fallback ? getVariantKey(fallback) : null);
  }, [product?._id, variants, selectedVariantKey]);

  useEffect(() => {
    setQty(1);
  }, [selectedVariantKey]);

  if (loading) {
    return (
      <Container>
        <div className="py-14 text-sm text-zinc-500">Loading product...</div>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container>
        <div className="py-14">
          <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error || "Product not found"}</p>
        </div>
      </Container>
    );
  }

  const selectedVariant = findVariantByKey(variants, selectedVariantKey) || getDefaultVariant(variants);
  const normalizedCategory = String(product.category?.name || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
  const isAccessoriesProduct = normalizedCategory === "accessories";
  const isGardeningProduct = normalizedCategory === "gardening";
  const selectedVariantStableKey = selectedVariant ? getVariantKey(selectedVariant) : "none";
  const selectedVariantImageSet = getVariantDisplayImages(product, selectedVariant);
  const displayPrice = Number(selectedVariant?.price ?? product.price ?? 0);
  const displayDiscountPrice = Number(selectedVariant?.discountPrice ?? product.comparePrice ?? 0);
  const displayStock = Number(selectedVariant?.stock ?? product.stock ?? 0);
  const canPurchaseSelectedVariant = Boolean(selectedVariant && isVariantSelectable(selectedVariant));
  const isOutOfStock = !canPurchaseSelectedVariant || displayStock <= 0;
  const variantAvailabilityLabel = !selectedVariant
    ? "No variants available"
    : selectedVariant.isActive === false
      ? "Unavailable"
      : displayStock > 0
        ? `In stock (${displayStock})`
        : "Out of stock";
  const hasDiscount = displayDiscountPrice > displayPrice;
  const discountPercent = hasDiscount ? Math.round(((displayDiscountPrice - displayPrice) / displayDiscountPrice) * 100) : 0;
  const rating = Number(product.rating || 0);
  const reviewCount = Number(product.reviewCount || 0);
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];

  const shareProduct = async () => {
    const sharePayload = { title: product.name, text: product.shortDescription || product.description || product.name, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(sharePayload);
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied");
    } catch {
      toast.error("Could not share product");
    }
  };

  const addToCart = async () => {
    if (!selectedVariant) {
      toast.error("No purchasable variant is available");
      return false;
    }
    if (!isVariantSelectable(selectedVariant)) {
      toast.error("Selected option is unavailable");
      return false;
    }

    const variantId = getVariantKey(selectedVariant);
    const variantSize = String(selectedVariant.size || product.size || "").trim();
    const variantSku = selectedVariant.sku || "";


    if (user) {
      try {
        const nextCart = await addCartItemApi({
          productId: product._id,
          quantity: qty,
          variantId,
          size: variantSize || undefined,
          sku: variantSku,
        });
        replaceFromServer(nextCart);
        dispatchCartUpdated();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not add item to cart");
        return false;
      }
    } else {
      addItem({
        productId: product._id,
        variantId,
        size: variantSize || undefined,
        sku: variantSku,
        slug: product.slug,
        name: product.name,
        image: selectedVariantImageSet[0] || product.images?.[0] || product.image || "",
        price: displayPrice,
        stock: displayStock,
        quantity: qty,
      });
    }

    toast.success("Added to cart");
    return true;
  };

  const submitReview = async (payload: { name: string; email?: string; rating: number; comment: string }) => {
    if (!product?._id) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product._id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error((data as { message?: string })?.message || "Failed to submit review");
      }
      toast.success((data as { message?: string })?.message || "Your review has been submitted and is awaiting approval.");
      const fresh = await getProductBySlug(slug);
      setProduct(fresh);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const badge = product.isBestSeller ? "Best Seller" : product.isFeatured ? "Featured" : "";
  const isInWishlist = ids.includes(product._id);

  return (
    <Container>
      <div className="space-y-8 py-8 md:py-10">
        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <ProductImageGallery key={selectedVariantStableKey} name={product.name} images={selectedVariantImageSet} />

          <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:p-6">
            <div className="space-y-2">
              {badge ? <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{badge}</span> : null}
              {isOutOfStock ? <span className="ml-2 inline-flex rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">Out of Stock</span> : null}
              <h1 className="text-3xl font-semibold tracking-[-0.02em] text-zinc-900">{product.name}</h1>
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <div className="inline-flex items-center gap-1 text-amber-500">
                  <Star className="h-4 w-4 fill-amber-500" />
                  <span className="font-semibold text-zinc-700">{rating.toFixed(1)}</span>
                </div>
                <span>•</span>
                <span>{reviewCount} reviews</span>
              </div>
            </div>

            <div className="flex items-end gap-3">
              <p className="text-3xl font-semibold text-emerald-700">{formatFromBase(displayPrice)}</p>
              {hasDiscount ? <p className="pb-1 text-sm text-zinc-400 line-through">{formatFromBase(displayDiscountPrice)}</p> : null}
              {hasDiscount ? <span className="mb-1 rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white">-{discountPercent}%</span> : null}
            </div>

            <p className="text-sm leading-7 text-zinc-600">{product.shortDescription || product.description}</p>

            {variants.length > 0 && !isAccessoriesProduct ? (
              <ProductVariantSelector
                variants={variants}
                selectedKey={selectedVariantKey || ""}
                label={isGardeningProduct ? "Select Unit" : "Select Size"}
                itemLabel={isGardeningProduct ? "Unit" : "Size"}
                onChange={(key) => {
                  const variant = findVariantByKey(variants, key);
                  if (!variant) return;
                  if (!isVariantSelectable(variant)) return;
                  setSelectedVariantKey(key);
                }}
              />
            ) : null}

            <p className={`text-xs ${canPurchaseSelectedVariant ? "text-emerald-700" : "text-rose-600"}`}>{variantAvailabilityLabel}</p>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-zinc-900">Quantity</p>
              <div className="flex items-center gap-3">
                <ProductQuantitySelector value={qty} max={Math.max(1, displayStock)} onChange={setQty} />
                <p className="text-xs text-zinc-500">Stock: {displayStock}</p>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <Button
                type="button"
                className="h-11 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
                disabled={!canPurchaseSelectedVariant}
                onClick={async () => {
                  const added = await addToCart();
                  if (added) {
                    router.push(`/${locale}/cart`);
                  }
                }}
              >
                {isOutOfStock ? "Out of Stock" : "Buy Now"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl border-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!canPurchaseSelectedVariant}
                onClick={() => void addToCart()}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {isOutOfStock ? "Out of Stock" : "Add to Cart"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className={`h-11 w-11 rounded-xl border-zinc-200 ${
                  isInWishlist ? "border-emerald-200 bg-emerald-50 text-[#163c31]" : "bg-white"
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();

                  if (authLoading) {
                    toast.info("Checking session...");
                    return;
                  }

                  if (!user) {
                    const redirectTo = `/${locale}/product/${product.slug}`;
                    router.push(`/${locale}/login?next=${encodeURIComponent(redirectTo)}`);
                    return;
                  }

                  void (async () => {
                    try {
                      const res = await api.post("/wishlist/toggle", { productId: product._id });
                      const nextProducts = Array.isArray(res.data?.products) ? res.data.products : [];
                      const isInWishlist = nextProducts.some((p: any) => String(p?._id || p) === String(product._id));
                      if (isInWishlist !== ids.includes(product._id)) {
                        toggleWishlistLocal(product._id);
                      }
                      toast.success(isInWishlist ? "Added to wishlist" : "Removed from wishlist");
                    } catch {
                      toast.error("Could not update wishlist");
                    }
                  })();
                }}
              >
                <Heart
                  className={`h-4 w-4 ${isInWishlist ? "text-[#163c31]" : "text-zinc-600"}`}
                  fill={isInWishlist ? "#163c31" : "transparent"}
                />
              </Button>
            </div>

            <div className="space-y-2 border-t border-zinc-200 pt-4 text-sm text-zinc-600">
              <p>SKU: <span className="font-medium text-zinc-900">{selectedVariant?.sku || "-"}</span></p>
              <p>Category: <span className="font-medium text-zinc-900">{product.category?.name || "Plant"}</span></p>
              <p>Tags: <span className="font-medium text-zinc-900">{product.tags?.length ? product.tags.join(", ") : "-"}</span></p>
              <button type="button" onClick={() => void shareProduct()} className="copy-interaction inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800">
                <Share2 className="h-4 w-4" />
                Share this product
              </button>
            </div>
          </div>
        </section>

        <ProductDetailsTabs
          description={product.description}
          careGuide={product.careGuide}
          shippingInfo={product.shippingInfo}
          reviews={reviews}
          rating={rating}
          reviewCount={reviewCount}
          onSubmitReview={submitReview}
          submittingReview={submittingReview}
        />

        <RelatedProductsSection locale={locale} products={related} />

        <ProductTrustStrip />
      </div>
    </Container>
  );
}
