"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navItems } from "@/app/data/dashboard";
import { IconChevronDown, IconHeadset, NavIcon } from "./icons";
import { badgeLabel, useNotifications } from "./NotificationsProvider";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

function isChildActive(pathname: string, href: string, label: string) {
  if (label === "All Products") return pathname === "/products";
  if (label === "Add New Product") return pathname === "/products/new";
  if (label === "All Categories") return pathname === "/categories";
  if (label === "Add New Category") return pathname === "/categories/new";
  if (label === "Category Order") return pathname === "/categories/order";
  if (label === "Subcategories") return pathname.startsWith("/subcategories");
  if (label === "All Coupons") return pathname === "/coupons";
  if (label === "Add New Coupon") return pathname === "/coupons/new";
  if (label === "Usage Report") return pathname === "/coupons/usage";
  if (label === "Sales Report") return pathname === "/reports";
  if (label === "Order Report") return pathname === "/reports/orders";
  if (label === "Customer Report") return pathname === "/reports/customers";
  if (label === "Product Report") return pathname === "/reports/products";
  if (label === "Coupon Report") return pathname === "/reports/coupons";
  if (label === "Refund Report") return pathname === "/reports/refunds";
  if (label === "Website Visitors") return pathname === "/reports/visitors";
  if (label === "General Settings") return pathname === "/settings";
  if (label === "Store Settings") return pathname === "/settings/store";
  if (label === "Payment Methods") return pathname === "/settings/payment";
  if (label === "Shipping Settings") return pathname === "/settings/shipping";
  if (label === "Tax Settings") return pathname === "/settings/tax";
  if (label === "Email Settings") return pathname === "/settings/email";
  if (label === "SMS Settings") return pathname === "/settings/sms";
  if (label === "Social Media") return pathname === "/settings/social";
  if (label === "SEO Settings") return pathname === "/settings/seo";
  if (href.includes("#")) return false;
  return pathname === href.split("#")[0];
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<string | null>(null);
  const { counts } = useNotifications();

  function itemBadge(label: string) {
    if (label === "Orders") return counts.orders;
    if (label === "Customers") return counts.customers;
    if (label === "Coupons") return counts.coupons;
    if (label === "Reviews") return counts.reviews;
    if (label === "Website Users") return counts.users;
    return 0;
  }

  useEffect(() => {
    if (pathname.startsWith("/products")) setExpanded("Products");
    else if (
      pathname.startsWith("/categories") ||
      pathname.startsWith("/subcategories")
    ) {
      setExpanded("Categories");
    } else if (pathname.startsWith("/coupons")) {
      setExpanded("Coupons");
    } else if (pathname.startsWith("/reports")) {
      setExpanded("Reports");
    } else if (pathname.startsWith("/settings")) {
      setExpanded("Settings");
    }
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/25 transition lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col border-r border-[#f3d7e1] bg-fb-sidebar transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-4 pt-5 pb-3">
          <Link href="/" onClick={onClose} className="flex items-center gap-2.5">
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-fb-pink ring-2 ring-white shadow-sm">
              <Image
                src="/logo.png"
                alt="FemaleBazaar"
                fill
                className="object-cover"
                sizes="40px"
                priority
              />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] leading-none font-bold text-fb-ink">
                FemaleBazaar
              </p>
              <p className="mt-1.5 text-[8.5px] font-semibold tracking-[0.14em] text-[#9ca3af] uppercase">
                Innerwear for every you
              </p>
            </div>
          </Link>
        </div>

        <nav className="scrollbar-thin flex-1 overflow-y-auto px-2.5 pb-3">
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const childActive = item.children?.some((child) =>
                isChildActive(pathname, child.href, child.label),
              );
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : Boolean(childActive) ||
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              const isOpen = expanded === item.label;

              return (
                <li key={item.label}>
                  {hasChildren ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setExpanded((current) =>
                            current === item.label ? null : item.label,
                          )
                        }
                        className={`relative flex w-full items-center gap-2.5 rounded-r-lg px-3 py-2.5 text-[13px] font-medium transition ${
                          active
                            ? "bg-[#fce4ec] text-fb-pink"
                            : "text-[#4b5563] hover:bg-white/70 hover:text-fb-pink"
                        }`}
                      >
                        {active ? (
                          <span className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-fb-pink" />
                        ) : null}
                        <NavIcon name={item.icon} />
                        <span className="flex-1 text-left">{item.label}</span>
                        {badgeLabel(itemBadge(item.label)) ? (
                          <span className="mr-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[10px] font-bold text-white">
                            {badgeLabel(itemBadge(item.label))}
                          </span>
                        ) : null}
                        <IconChevronDown
                          className={`text-current transition ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      {isOpen ? (
                        <ul className="mt-0.5 mb-1 ml-5 space-y-0.5 border-l border-[#f0c9d8] pl-3">
                          {item.children?.map((child) => {
                            const childIsActive = isChildActive(
                              pathname,
                              child.href,
                              child.label,
                            );
                            return (
                              <li key={child.label}>
                                <Link
                                  href={child.href}
                                  onClick={onClose}
                                  className={`block rounded-md px-2 py-1.5 text-[12.5px] transition ${
                                    childIsActive
                                      ? "font-semibold text-fb-ink"
                                      : "text-[#6b7280] hover:text-fb-pink"
                                  }`}
                                >
                                  {child.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={`relative flex items-center gap-2.5 rounded-r-lg px-3 py-2.5 text-[13px] font-medium transition ${
                        active
                          ? "bg-[#fce4ec] text-fb-pink"
                          : "text-[#4b5563] hover:bg-white/70 hover:text-fb-pink"
                      }`}
                    >
                      {active ? (
                        <span className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-fb-pink" />
                      ) : null}
                      <NavIcon name={item.icon} />
                      <span className="flex-1">{item.label}</span>
                      {badgeLabel(itemBadge(item.label)) ? (
                        <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ef4444] px-1 text-[10px] font-bold text-white">
                          {badgeLabel(itemBadge(item.label))}
                        </span>
                      ) : null}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-3.5 pt-1">
          <div className="rounded-2xl bg-[#fce4ec] px-3.5 py-4 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-fb-pink">
              <IconHeadset />
            </div>
            <p className="mt-2.5 text-sm font-semibold text-fb-ink">Need Help?</p>
            <p className="mt-0.5 text-[11px] text-fb-mute">Contact support team</p>
            <a
              href="mailto:support@femalebazaar.com"
              className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-full border border-[#111827] bg-white text-[11px] font-semibold text-fb-ink transition hover:bg-fb-ink hover:text-white"
            >
              Contact Support
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
