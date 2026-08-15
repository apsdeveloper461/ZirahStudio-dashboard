import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SettingsPage from "@/app/components/dashboard/SettingsPage";
import { settingTabs } from "@/app/data/settings";

const titles: Record<string, string> = Object.fromEntries(
  settingTabs.map((tab) => [tab.id, tab.label]),
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  return { title: titles[section] || "Settings" };
}

export default async function SettingsSectionRoute({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const allowed = settingTabs.some((tab) => tab.id === section && tab.id !== "general");
  if (!allowed) notFound();
  return <SettingsPage />;
}
