import type { Metadata } from "next";
import SubcategoriesPage from "@/app/components/dashboard/SubcategoriesPage";

export const metadata: Metadata = {
  title: "Subcategories",
};

export default function SubcategoriesRoute() {
  return <SubcategoriesPage />;
}
