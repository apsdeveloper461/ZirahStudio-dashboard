import type { Metadata } from "next";
import AddProductPage from "@/app/components/dashboard/AddProductPage";

export const metadata: Metadata = {
  title: "Edit Product",
};

export default async function EditProductRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AddProductPage productId={id} />;
}
