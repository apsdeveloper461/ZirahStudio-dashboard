import type { Metadata } from "next";
import CustomersPage from "@/app/components/dashboard/CustomersPage";

export const metadata: Metadata = {
  title: "Customers",
};

export default function CustomersRoute() {
  return <CustomersPage />;
}
