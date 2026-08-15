import type { Metadata } from "next";
import CouponsPage from "@/app/components/dashboard/CouponsPage";

export const metadata: Metadata = {
  title: "Coupons",
};

export default function CouponsRoute() {
  return <CouponsPage />;
}
