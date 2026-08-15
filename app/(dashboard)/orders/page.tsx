import type { Metadata } from "next";
import OrdersPage from "@/app/components/dashboard/OrdersPage";

export const metadata: Metadata = {
  title: "Orders",
};

export default function OrdersRoute() {
  return <OrdersPage />;
}
