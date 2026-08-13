import type { Metadata } from "next";
import AddCategoryPage from "@/app/components/dashboard/AddCategoryPage";

export const metadata: Metadata = {
  title: "Add New Category",
};

export default function AddNewCategoryRoute() {
  return <AddCategoryPage />;
}
