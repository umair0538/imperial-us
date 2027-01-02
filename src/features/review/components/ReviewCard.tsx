import StarRating from "./StarRating";

import { ProductReview } from "../types/review";

interface Props {
  review: ProductReview;
}

export default function ReviewCard({
  review,
}: Props) {

  return (

    <div className="rounded-xl border p-8">

      <div className="flex items-center justify-between">

        <StarRating
          value={review.rating}
        />

        <span className="text-sm">

          {new Date(
            review.created_at
          ).toLocaleDateString()}

        </span>

      </div>

      <div className="mt-3 sm:mt-5">

        <h3 className="text-lg font-semibold">

          {review.reviewer_name.trim().split(/\s+/)[0]}

        </h3>

      </div>

      {review.title && (

        <h4 className="mt-3 text-lg font-medium sm:mt-5">

          {review.title}

        </h4>

      )}

      <p className="mt-2 whitespace-pre-line leading-7 sm:mt-3">

        {review.comment}

      </p>

    </div>

  );

}