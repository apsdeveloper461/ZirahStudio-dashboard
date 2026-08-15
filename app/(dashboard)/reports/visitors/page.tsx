import type { Metadata } from "next";
import VisitorsPage from "@/app/components/dashboard/VisitorsPage";

export const metadata: Metadata = {
  title: "Website Visitors",
};

export default function VisitorsRoute() {
  return <VisitorsPage />;
}
