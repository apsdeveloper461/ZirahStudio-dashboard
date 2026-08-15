import type { Metadata } from "next";
import ReviewsPage from "@/app/components/dashboard/ReviewsPage";

export const metadata: Metadata = {
  title: "Approved Reviews",
};

export default function ApprovedReviewsRoute() {
  return <ReviewsPage initialStatus="Approved" />;
}
