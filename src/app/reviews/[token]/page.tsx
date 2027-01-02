import { notFound } from "next/navigation";
import ReviewForm from "@/features/review/components/ReviewForm";
import { ReviewService } from "@/lib/services/review.service";
import { verifyGuestReviewToken } from "@/lib/utils/guest-review-token";

interface Props {
  params: Promise<{
    token: string;
  }>;
}

export default async function GuestReviewPage({ params }: Props) {
  const { token } = await params;
  const verifiedToken = verifyGuestReviewToken(token);
  if (!verifiedToken) {
    notFound();
  }

  const { data, error } = await ReviewService.getGuestReviewContext(
    verifiedToken.orderItemId
  );
  const order = Array.isArray(data?.orders)
    ? data.orders[0]
    : data?.orders;
  if (error || !order || order.status !== "delivered") {
    notFound();
  }

  const { data: existingReview } = await ReviewService.getReviewForOrderItem(
    verifiedToken.orderItemId
  );
  if (existingReview) {
    return (
      <main className="container min-h-screen pt-24 pb-24">
        <div className="mx-auto max-w-3xl rounded-xl border p-8">
          <h1 className="font-serif text-3xl">Thank you for your review</h1>
          <p className="mt-2">A review has already been submitted for this item.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="container min-h-screen pt-24 pb-24">
      <div className="mx-auto max-w-3xl">
        <ReviewForm mode="guest" guestToken={token} />
      </div>
    </main>
  );
}
