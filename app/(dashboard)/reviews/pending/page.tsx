import type { Metadata } from "next";
import ReviewsPage from "@/app/components/dashboard/ReviewsPage";

export const metadata: Metadata = {
  title: "Pending Reviews",
};

export default function PendingReviewsRoute() {
  return <ReviewsPage initialStatus="Pending" />;
}
