import type { Metadata } from "next";
import CategoriesPage from "@/app/components/dashboard/CategoriesPage";

export const metadata: Metadata = {
  title: "Categories",
};

export default function CategoriesRoute() {
  return <CategoriesPage />;
}
