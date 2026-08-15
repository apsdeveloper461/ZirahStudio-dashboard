import type { Metadata } from "next";
import SalesPage from "@/app/components/dashboard/SalesPage";

export const metadata: Metadata = {
  title: "Add New Sale",
};

export default function AddSaleRoute() {
  return <SalesPage openNew />;
}
