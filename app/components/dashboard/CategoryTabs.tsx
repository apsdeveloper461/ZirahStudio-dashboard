"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/categories", label: "All Categories" },
  { href: "/categories/new", label: "Add New" },
  { href: "/categories/order", label: "Category Order" },
  { href: "/subcategories", label: "Subcategories" },
];

export default function CategoryTabs() {
  const pathname = usePathname();

  return (
    <nav className="mt-4 flex gap-1 overflow-x-auto rounded-xl border border-fb-line bg-white p-1">
      {tabs.map((tab) => {
        const active =
          tab.href === "/categories"
            ? pathname === "/categories"
            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`shrink-0 rounded-lg px-3 py-2 text-[12px] font-semibold whitespace-nowrap transition sm:px-4 ${
              active
                ? "bg-fb-pink text-white"
                : "text-fb-mute hover:bg-fb-pink-wash hover:text-fb-pink"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
