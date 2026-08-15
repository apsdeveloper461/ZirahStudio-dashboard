import type { Metadata } from "next";
import AddCategoryPage from "@/app/components/dashboard/AddCategoryPage";

export const metadata: Metadata = {
  title: "Edit Category",
};

export default async function EditCategoryRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AddCategoryPage categoryId={id} />;
}
