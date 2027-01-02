"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";

import StarRating from "./StarRating";

import {
  reviewSchema,
  ReviewFormData,
} from "../validation/review.schema";

import { createGuestReview, createReview } from "../actions/create-review";
import { updateReview } from "../actions/update-review";

const discoverySourceOptions = [
  { label: "Select an option (optional)", value: "" },
  { label: "Facebook (Meta)", value: "Facebook (Meta)" },
  { label: "Instagram", value: "Instagram" },
  { label: "Google", value: "Google" },
  { label: "Through a friend", value: "Through a friend" },
];

interface Props {
  mode: "create" | "edit" | "guest";

  orderItemId?: string;

  reviewId?: string;

  guestToken?: string;

  initialValues?: ReviewFormData;
}

export default function ReviewForm({
  mode,
  orderItemId,
  reviewId,
  guestToken,
  initialValues,
}: Props) {
  const [isPending, startTransition] =
    useTransition();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),

    defaultValues:
      initialValues ?? {
        rating: 5,
        ...(mode === "guest"
          ? { discoverySource: "" }
          : { title: "" }),
        comment: "",
      },
  });

  const rating = watch("rating");

  const onSubmit = (
    data: ReviewFormData
  ) => {
    startTransition(async () => {
      let result: { success: boolean; message?: string };
      if (mode === "create") {
        if (!orderItemId) {
          setIsError(true);
          setMessage("Unable to identify the purchased item.");
          return;
        }
        result = await createReview(orderItemId, data);
      } else if (mode === "guest") {
        if (!guestToken) {
          setIsError(true);
          setMessage("This review link is invalid or has expired.");
          return;
        }
        result = await createGuestReview(guestToken, data);
      } else {
        if (!reviewId) {
          setIsError(true);
          setMessage("Unable to identify this review.");
          return;
        }
        result = await updateReview(reviewId, data);
      }

      setIsError(!result.success);
      setMessage(result.message ?? (
        result.success
          ? "Review submitted successfully."
          : "Unable to submit your review."
      ));
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-8 rounded-xl border border-zinc-800 p-8"
    >
      <div>
        <h2 className="font-serif text-3xl">
          {mode === "edit" ? "Edit Review" : "Write a Review"}
        </h2>

        <p className="mt-2">
          Share your experience with
          other customers.
        </p>
      </div>

      <div>
        <label className="mb-3 block text-sm font-medium">
          Rating
        </label>

        <StarRating
          editable
          value={rating}
          size={28}
          compactOnMobile
          onChange={(value) =>
            setValue("rating", value, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />

        {errors.rating && (
          <p className="mt-2 text-sm text-red-500">
            {errors.rating.message}
          </p>
        )}
      </div>

      {mode !== "guest" && (
        <Input
          label="Title (Optional)"
          error={errors.title?.message}
          {...register("title")}
        />
      )}

      {mode === "guest" && (
        <Select
          label="How did you find us? (Optional)"
          options={discoverySourceOptions}
          error={errors.discoverySource?.message}
          {...register("discoverySource")}
        />
      )}

      <Textarea
        label="Review"
        rows={6}
        placeholder="What do you like about the product?"
        error={errors.comment?.message}
        {...register("comment")}
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="
            rounded-lg
            px-8
            py-3
            font-medium
            transition
            hover:[background-color:var(--gold)]
            disabled:opacity-50
          "
        >
          {isPending
            ? "Saving..."
            : mode !== "edit"
            ? "Submit Review"
            : "Update Review"}
        </button>
      </div>
      {message && (
        <p
          role="status"
          className={`text-sm ${isError ? "text-red-500" : "text-green-600"}`}
        >
          {message}
        </p>
      )}
    </form>
  );
}