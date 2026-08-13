import type { Metadata } from "next";
import AddProductPage from "@/app/components/dashboard/AddProductPage";

export const metadata: Metadata = {
  title: "Add New Product",
};

export default function AddNewProductRoute() {
  return <AddProductPage />;
}
