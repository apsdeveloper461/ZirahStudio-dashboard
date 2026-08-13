import type { Metadata } from "next";
import CategoryOrderPage from "@/app/components/dashboard/CategoryOrderPage";

export const metadata: Metadata = {
  title: "Category Order",
};

export default function CategoryOrderRoute() {
  return <CategoryOrderPage />;
}
