import type { Metadata } from "next";
import ReviewsPage from "@/app/components/dashboard/ReviewsPage";

export const metadata: Metadata = {
  title: "Reviews",
};

export default function ReviewsRoute() {
  return <ReviewsPage />;
}
