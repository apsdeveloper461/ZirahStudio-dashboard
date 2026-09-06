import type { Metadata } from "next";
import ProfitPage from "@/app/components/dashboard/ProfitPage";

export const metadata: Metadata = {
  title: "Profit",
};

export default function ProfitRoute() {
  return <ProfitPage />;
}
