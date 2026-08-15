import type { Metadata } from "next";
import SalesPage from "@/app/components/dashboard/SalesPage";

export const metadata: Metadata = {
  title: "Sales & Discounts",
};

export default function SalesRoute() {
  return <SalesPage />;
}
