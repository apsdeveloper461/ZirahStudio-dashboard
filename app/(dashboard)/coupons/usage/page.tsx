import type { Metadata } from "next";
import CouponUsagePage from "@/app/components/dashboard/CouponUsagePage";

export const metadata: Metadata = {
  title: "Coupon Usage Report",
};

export default function CouponUsageRoute() {
  return <CouponUsagePage />;
}
