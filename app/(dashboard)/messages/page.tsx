import type { Metadata } from "next";
import MessagesPage from "@/app/components/dashboard/MessagesPage";

export const metadata: Metadata = {
  title: "Messages",
};

export default function MessagesRoute() {
  return <MessagesPage />;
}
