"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import type { ProductReview } from "@/types/product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RatingDisplay } from "@/components/rating/RatingDisplay";
import { RatingInput } from "@/components/rating/RatingInput";
import { reviewFormSchema, type ReviewFormInput } from "@/lib/validations/review";
import { cn } from "@/lib/utils";
import { formatRatingLabel } from "@/lib/rating";

type ProductDetailsTabsProps = {
  description?: string;
  careGuide?: string[];
  shippingInfo?: string;
  reviews?: ProductReview[];
  rating: number;
  reviewCount: number;
  onSubmitReview: (payload: { name: string; email?: string; rating: number; comment: string }) => Promise<void>;
  submittingReview?: boolean;
};

export function ProductDetailsTabs({
  description,
  careGuide = [],
  shippingInfo,
  reviews = [],
  rating,
  reviewCount,
  onSubmitReview,
  submittingReview = false,
}: ProductDetailsTabsProps) {
  const form = useForm<ReviewFormInput>({
    resolver: zodResolver(reviewFormSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      rating: undefined,
      comment: "",
    },
  });

  const reviewRating = form.watch("rating");

  const submitReviewForm = async (values: ReviewFormInput) => {
    await onSubmitReview({
      name: values.name.trim(),
      email: values.email?.trim() || undefined,
      rating: values.rating,
      comment: values.comment.trim(),
    });
    form.reset({ name: "", email: "", rating: undefined, comment: "" });
  };

  const ratingLabel = useMemo(() => formatRatingLabel(reviewRating), [reviewRating]);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:p-6">
      <Tabs defaultValue="description" className="space-y-4">
        <TabsList variant="line" className="h-auto w-full justify-start border-b border-zinc-200 p-0">
          <TabsTrigger value="description" className="h-10 rounded-none px-4 data-active:after:bg-emerald-600">Description</TabsTrigger>
          <TabsTrigger value="reviews" className="h-10 rounded-none px-4 data-active:after:bg-emerald-600">Reviews</TabsTrigger>
          <TabsTrigger value="care" className="h-10 rounded-none px-4 data-active:after:bg-emerald-600">Shipping & Care</TabsTrigger>
        </TabsList>

        <TabsContent value="description" className="text-sm leading-7 text-zinc-700">
          {description ? <p className="whitespace-pre-wrap">{description}</p> : <p className="text-zinc-500">No description available.</p>}
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50/60 px-4 py-3">
            <span className="text-2xl font-semibold text-zinc-900">{rating.toFixed(1)}</span>
            <RatingDisplay value={rating} />
            <span className="text-sm text-zinc-500">({reviewCount} reviews)</span>
          </div>

          {reviews.length === 0 ? (
            <p className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-500">No reviews yet. Be the first to share your experience.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => (
                <article key={review.id} className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-zinc-900">{review.author}</p>
                    <RatingDisplay value={Number(review.rating || 0)} size="sm" />
                  </div>
                  <p className="text-sm text-zinc-700">{review.comment}</p>
                </article>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-[#d8ece5] bg-[linear-gradient(180deg,#fbfefd_0%,#f6fbf9_100%)] p-4 md:p-5">
            <p className="mb-3 text-sm font-semibold text-[#163c31]">Write a review</p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(submitReviewForm)} className="space-y-4" noValidate>
                <div className="grid gap-3 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            id="review-name"
                            placeholder="Your name"
                            className={cn("h-10 rounded-xl border-zinc-200", fieldState.invalid && "border-rose-300 focus-visible:ring-rose-100")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel>Email (optional)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            id="review-email"
                            placeholder="you@email.com"
                            className={cn("h-10 rounded-xl border-zinc-200", fieldState.invalid && "border-rose-300 focus-visible:ring-rose-100")}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel>Rating</FormLabel>
                      <FormControl>
                        <RatingInput
                          value={field.value}
                          onChange={field.onChange}
                          disabled={submittingReview}
                          invalid={fieldState.invalid}
                        />
                      </FormControl>
                      <p className="text-xs text-zinc-500">{ratingLabel}</p>
                      {fieldState.error ? <FormMessage /> : null}
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="comment"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel>Comment</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          id="review-comment"
                          placeholder="Share your experience with this plant..."
                          className={cn("min-h-24 rounded-xl border-zinc-200", fieldState.invalid && "border-rose-300 focus-visible:ring-rose-100")}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div>
                  <Button
                    type="submit"
                    className="h-10 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                    disabled={submittingReview || form.formState.isSubmitting}
                  >
                    {submittingReview || form.formState.isSubmitting ? "Submitting..." : "Submit Review"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </TabsContent>

        <TabsContent value="care" className="space-y-3 text-sm text-zinc-700">
          {careGuide.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5">
              {careGuide.map((item, index) => (
                <li key={`${item}-${index}`}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-zinc-500">Care guide is not available for this product yet.</p>
          )}
          <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-zinc-600">
            {shippingInfo || "Ships in 2-4 business days with secure, climate-safe packaging for healthy plant delivery."}
          </p>
        </TabsContent>
      </Tabs>
    </section>
  );
}
