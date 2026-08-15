import type { Metadata } from "next";
import SettingsPage from "@/app/components/dashboard/SettingsPage";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsRoute() {
  return <SettingsPage />;
}
