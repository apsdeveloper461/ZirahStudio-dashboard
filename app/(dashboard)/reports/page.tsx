import type { Metadata } from "next";
import ReportsPage from "@/app/components/dashboard/ReportsPage";

export const metadata: Metadata = {
  title: "Reports",
};

export default function ReportsRoute() {
  return <ReportsPage section="sales" />;
}
