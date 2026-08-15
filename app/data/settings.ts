export const settingTabs = [
  { id: "general", label: "General Settings", href: "/settings" },
  { id: "store", label: "Store Settings", href: "/settings/store" },
  { id: "payment", label: "Payment Methods", href: "/settings/payment" },
  { id: "shipping", label: "Shipping Settings", href: "/settings/shipping" },
  { id: "tax", label: "Tax Settings", href: "/settings/tax" },
  { id: "email", label: "Email Settings", href: "/settings/email" },
  { id: "sms", label: "SMS Settings", href: "/settings/sms" },
  { id: "social", label: "Social Media", href: "/settings/social" },
  { id: "seo", label: "SEO Settings", href: "/settings/seo" },
] as const;

export type SettingTabId = (typeof settingTabs)[number]["id"];

export function settingTabFromPath(pathname: string): SettingTabId {
  const part = pathname.replace(/^\/settings\/?/, "");
  const match = settingTabs.find((tab) => tab.href === `/settings/${part}` || (part === "" && tab.id === "general"));
  return match?.id ?? "general";
}
