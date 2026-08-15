import type { Metadata } from "next";
import CategoryPreviewPage from "@/app/components/dashboard/CategoryPreviewPage";

export const metadata: Metadata = {
  title: "Preview Category",
};

export default async function PreviewCategoryRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CategoryPreviewPage categoryId={id} />;
}
