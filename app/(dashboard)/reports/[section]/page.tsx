import type { Metadata } from "next";
import ReportsPage, {
  type ReportSection,
} from "@/app/components/dashboard/ReportsPage";
import VisitorsPage from "@/app/components/dashboard/VisitorsPage";
import { notFound } from "next/navigation";

const sections: Record<string, ReportSection> = {
  orders: "orders",
  customers: "customers",
  products: "products",
  coupons: "coupons",
  refunds: "refunds",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const titles: Record<string, string> = {
    orders: "Order Report",
    customers: "Customer Report",
    products: "Product Report",
    coupons: "Coupon Report",
    refunds: "Refund Report",
    visitors: "Website Visitors",
  };
  return { title: titles[section] || "Reports" };
}

export default async function ReportSectionRoute({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "visitors") return <VisitorsPage />;
  const mapped = sections[section];
  if (!mapped) notFound();
  return <ReportsPage section={mapped} />;
}
