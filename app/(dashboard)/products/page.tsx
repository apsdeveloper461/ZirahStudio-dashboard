import type { Metadata } from "next";
import ProductsPage from "@/app/components/dashboard/ProductsPage";

export const metadata: Metadata = {
  title: "Products",
};

export default function ProductsRoute() {
  return <ProductsPage />;
}
