import type { Metadata } from "next";
import AddCustomerPage from "@/app/components/dashboard/AddCustomerPage";

export const metadata: Metadata = {
  title: "Add Customer",
};

export default function AddCustomerRoute() {
  return <AddCustomerPage />;
}
