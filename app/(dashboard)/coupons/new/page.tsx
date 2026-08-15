import type { Metadata } from "next";
import CouponsPage from "@/app/components/dashboard/CouponsPage";

export const metadata: Metadata = {
  title: "Add New Coupon",
};

export default function AddCouponRoute() {
  return <CouponsPage openNew />;
}
