import type { Metadata } from "next";
import ReviewsPage from "@/app/components/dashboard/ReviewsPage";

export const metadata: Metadata = {
  title: "Disapproved Reviews",
};

export default function DisapprovedReviewsRoute() {
  return <ReviewsPage initialStatus="Disapproved" />;
}
