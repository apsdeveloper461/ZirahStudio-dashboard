"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { quickActions } from "@/app/data/dashboard";
import {
  fetchAdminNotifications,
  fetchAdminOrders,
  fetchAdminReports,
  fetchAdminVisitors,
  type AdminNotification,
  type AdminOrder,
  type AdminReports,
  type AdminVisitors,
} from "@/app/lib/api";
import { NavIcon } from "./icons";
import LineChart from "./LineChart";

const toneStyles = {
  pink: "bg-fb-pink-wash text-fb-pink",
  purple: "bg-violet-50 text-fb-purple",
  orange: "bg-orange-50 text-fb-orange",
  green: "bg-emerald-50 text-fb-green",
};

const activityTone: Record<string, string> = {
  order: "bg-fb-pink-wash text-fb-pink",
  product: "bg-violet-50 text-fb-purple",
  coupon: "bg-orange-50 text-fb-orange",
  customer: "bg-emerald-50 text-fb-green",
  user: "bg-emerald-50 text-fb-green",
  review: "bg-sky-50 text-sky-600",
  contact: "bg-sky-50 text-sky-600",
};

const actionHrefs: Record<string, string> = {
  "Add Product": "/products/new",
  "Add Category": "/categories/new",
  "Create Coupon": "/coupons/new",
  "Manage Orders": "/orders",
  "View Website": process.env.NEXT_PUBLIC_FRONTEND_URL || "https://www.femalebazaar.com",
  "Sales & Offers": "/sales",
  "Website Traffic": "/reports/visitors",
  Settings: "/settings",
};

function pkr(value: number) {
  return `Rs. ${Math.round(value).toLocaleString("en-PK")}`;
}

function statusClass(status: string) {
  if (status === "Delivered") return "bg-emerald-50 text-emerald-700";
  if (status === "Cancelled" || status === "Refunded") return "bg-red-50 text-red-600";
  if (status === "New") return "bg-fb-pink-wash text-fb-pink";
  return "bg-orange-50 text-orange-700";
}

function timeAgo(value: string) {
  const ms = Date.now() - new Date(value).getTime();
  const mins = Math.max(0, Math.floor(ms / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function trendFromSeries(series: { value: number }[]) {
  if (series.length < 2) return { change: "0%", up: true };
  const mid = Math.max(1, Math.floor(series.length / 2));
  const prev = series.slice(0, mid).reduce((sum, item) => sum + item.value, 0);
  const next = series.slice(mid).reduce((sum, item) => sum + item.value, 0);
  if (!prev && !next) return { change: "0%", up: true };
  if (!prev) return { change: "+100%", up: true };
  const pct = Math.round(((next - prev) / prev) * 1000) / 10;
  return { change: `${pct > 0 ? "+" : ""}${pct}%`, up: pct >= 0 };
}

function pageLabel(path: string) {
  if (path === "/") return "Home";
  if (path.startsWith("/collections") || path.startsWith("/shop")) return "Shop";
  if (path.startsWith("/products")) return "Product Details";
  if (path.startsWith("/categories")) return "Categories";
  if (path.startsWith("/about")) return "About Us";
  if (path.startsWith("/contact")) return "Contact";
  if (path.startsWith("/cart")) return "Cart";
  if (path.startsWith("/checkout")) return "Checkout";
  if (path.startsWith("/account")) return "Account";
  if (path.startsWith("/wishlist")) return "Wishlist";
  return path.replace(/^\//, "") || "Home";
}

function StatIcon({ tone }: { tone: keyof typeof toneStyles }) {
  if (tone === "pink") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M6.5 8h11l-1 11h-9l-1-11z" stroke="currentColor" strokeWidth="1.7" />
        <path d="M9 8V7a3 3 0 016 0v1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  if (tone === "purple") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M12 3v18M7 8h7a3 3 0 010 6H9a3 3 0 000 6h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  if (tone === "orange") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.7" />
        <path d="M3.5 18c1.2-2.5 3.4-3.8 5.5-3.8s4.3 1.3 5.5 3.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="17" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export default function DashboardHome() {
  const [reports, setReports] = useState<AdminReports | null>(null);
  const [visitors, setVisitors] = useState<AdminVisitors | null>(null);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [activity, setActivity] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [reportBody, visitBody, orderBody, noteBody] = await Promise.all([
          fetchAdminReports().catch(() => null),
          fetchAdminVisitors().catch(() => null),
          fetchAdminOrders().catch(() => ({ items: [] as AdminOrder[] })),
          fetchAdminNotifications().catch(() => ({ items: [] as AdminNotification[] })),
        ]);
        if (cancelled) return;
        if (reportBody) setReports(reportBody);
        if (visitBody) setVisitors(visitBody);
        setOrders(orderBody.items || []);
        setActivity((noteBody.items || []).slice(0, 6));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    const timer = window.setInterval(load, 15000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const range = reports?.range || visitors?.range || "Last 7 days";
  const ordersKpi = reports?.kpis.find((item) => item.title === "Total Orders");
  const salesKpi = reports?.kpis.find((item) => item.title === "Total Revenue");
  const customersKpi = reports?.kpis.find((item) => item.title === "Total Customers");
  const visitorsKpi = visitors?.kpis.find((item) => item.title === "Unique Visitors");
  const visitorTrend = trendFromSeries(visitors?.series || []);

  const stats = [
    {
      title: "Total Orders",
      value: ordersKpi?.value || "0",
      change: ordersKpi?.change || "0%",
      up: ordersKpi?.up !== false,
      note: "vs last 7 days",
      tone: "pink" as const,
    },
    {
      title: "Total Sales",
      value: salesKpi?.value || "Rs. 0",
      change: salesKpi?.change || "0%",
      up: salesKpi?.up !== false,
      note: "vs last 7 days",
      tone: "purple" as const,
    },
    {
      title: "Total Customers",
      value: customersKpi?.value || "0",
      change: customersKpi?.change || "0%",
      up: customersKpi?.up !== false,
      note: "vs last 7 days",
      tone: "orange" as const,
    },
    {
      title: "Total Visitors",
      value: visitorsKpi?.value || "0",
      change: visitorTrend.change,
      up: visitorTrend.up,
      note: "vs last 7 days",
      tone: "green" as const,
    },
  ];

  const salesSeries = reports?.salesSeries?.length
    ? reports.salesSeries
    : [{ label: "Today", value: 0 }];
  const visitorsSeries = visitors?.series?.length
    ? visitors.series
    : [{ label: "Today", value: 0 }];
  const salesMax = Math.max(...salesSeries.map((item) => item.value), 1);
  const visitorsMax = Math.max(...visitorsSeries.map((item) => item.value), 1);

  const topProducts = reports?.topProducts || [];
  const recentOrders = orders.slice(0, 6);
  const pageViews = useMemo(() => {
    const pages = visitors?.topPages || [];
    const total = pages.reduce((sum, page) => sum + page.views, 0) || 1;
    return pages.slice(0, 6).map((page) => ({
      name: pageLabel(page.path),
      visitors: page.views,
      percent: Math.round((page.views / total) * 1000) / 10,
    }));
  }, [visitors]);

  return (
    <main className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <div className="mb-5 flex items-end justify-between gap-3 sm:mb-6">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-fb-pink uppercase">
            Overview
          </p>
          <h2 className="mt-1 text-xl font-semibold text-fb-ink sm:text-2xl">
            Dashboard Overview
          </h2>
        </div>
        <span className="inline-flex h-9 items-center rounded-xl border border-fb-line bg-white px-3 text-xs font-medium text-fb-mute">
          {loading ? "Loading..." : range}
        </span>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.title} className="admin-card p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${toneStyles[stat.tone]}`}
              >
                <StatIcon tone={stat.tone} />
              </div>
              <span
                className={`rounded-full px-2 py-1 text-[11px] font-semibold ${
                  stat.up ? "bg-emerald-50 text-fb-green" : "bg-red-50 text-red-600"
                }`}
              >
                {stat.change}
              </span>
            </div>
            <p className="mt-4 text-sm text-fb-mute">{stat.title}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-fb-ink sm:text-3xl">
              {stat.value}
            </p>
            <p className="mt-2 text-xs text-fb-mute">
              <span className={`font-semibold ${stat.up ? "text-fb-green" : "text-red-600"}`}>
                {stat.change}
              </span>{" "}
              {stat.note}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <article className="admin-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-fb-ink sm:text-base">Sales Overview</h3>
            <span className="rounded-lg border border-fb-line px-2.5 py-1.5 text-[11px] font-medium text-fb-mute">
              Last 7 Days
            </span>
          </div>
          <LineChart data={salesSeries} maxY={salesMax} />
        </article>

        <article className="admin-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-fb-ink sm:text-base">
              Visitors Overview
            </h3>
            <span className="rounded-lg border border-fb-line px-2.5 py-1.5 text-[11px] font-medium text-fb-mute">
              Last 7 Days
            </span>
          </div>
          <LineChart data={visitorsSeries} maxY={visitorsMax} filled />
        </article>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <article className="admin-card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-fb-ink">Top Selling Products</h3>
            <Link href="/reports/products" className="text-xs font-semibold text-fb-pink">
              View All
            </Link>
          </div>
          {topProducts.length ? (
            <ul className="space-y-3">
              {topProducts.map((product) => (
                <li key={product.name} className="flex items-center gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-fb-ink"
                    style={{ backgroundColor: product.tone }}
                  >
                    {product.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-fb-ink">{product.name}</p>
                    <p className="text-xs text-fb-mute">{pkr(product.revenue)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-fb-pink-wash px-2.5 py-1 text-[11px] font-semibold text-fb-pink">
                    {product.orders} sold
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-fb-mute">No sales yet.</p>
          )}
        </article>

        <article className="admin-card overflow-hidden p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-fb-ink">Recent Orders</h3>
            <Link href="/orders" className="text-xs font-semibold text-fb-pink">
              View All
            </Link>
          </div>
          {recentOrders.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[320px] text-left text-sm">
                <thead>
                  <tr className="text-[11px] tracking-wide text-fb-mute uppercase">
                    <th className="pb-2 font-semibold">Order</th>
                    <th className="pb-2 font-semibold">Customer</th>
                    <th className="pb-2 font-semibold">Price</th>
                    <th className="pb-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-t border-fb-line/80">
                      <td className="py-2.5 font-medium text-fb-ink">{order.orderNumber}</td>
                      <td className="py-2.5 text-fb-mute">{order.customerName || "Guest"}</td>
                      <td className="py-2.5 font-medium text-fb-ink">{pkr(order.total)}</td>
                      <td className="py-2.5">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-fb-mute">No orders yet.</p>
          )}
        </article>

        <article className="admin-card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-fb-ink">Store Activity</h3>
            <Link href="/orders" className="text-xs font-semibold text-fb-pink">
              View All
            </Link>
          </div>
          {activity.length ? (
            <ul className="space-y-3">
              {activity.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      activityTone[item.type] || activityTone.order
                    }`}
                  >
                    <span className="text-xs">●</span>
                  </span>
                  <div className="min-w-0">
                    <Link href={item.href} className="text-sm font-medium text-fb-ink hover:text-fb-pink">
                      {item.title}
                    </Link>
                    <p className="text-xs text-fb-mute">{timeAgo(item.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-fb-mute">No recent activity.</p>
          )}
        </article>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="admin-card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-fb-ink">Top Pages (by Visitors)</h3>
            <Link href="/reports/visitors" className="text-xs font-semibold text-fb-pink">
              View Full Report
            </Link>
          </div>
          {pageViews.length ? (
            <ul className="space-y-3.5">
              {pageViews.map((page) => (
                <li key={page.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-fb-ink">{page.name}</span>
                    <span className="text-xs text-fb-mute">
                      {page.visitors.toLocaleString()} ({page.percent}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-fb-pink-mist">
                    <div
                      className="h-full rounded-full bg-fb-pink"
                      style={{ width: `${Math.min(100, page.percent)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-fb-mute">No visitor data yet.</p>
          )}
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h3 className="mb-4 text-sm font-semibold text-fb-ink">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
            {quickActions.map((action) => {
              const href = actionHrefs[action.label] || "/";
              const external = href.startsWith("http");
              const className =
                "flex flex-col items-center justify-center gap-2 rounded-2xl border border-fb-line bg-fb-cream/50 px-3 py-4 text-center transition hover:border-fb-pink/40 hover:bg-fb-pink-wash";
              const inner = (
                <>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-fb-pink shadow-sm">
                    <NavIcon name={action.icon} />
                  </span>
                  <span className="text-[11px] font-semibold text-fb-ink sm:text-xs">
                    {action.label}
                  </span>
                </>
              );
              return external ? (
                <a key={action.label} href={href} target="_blank" rel="noreferrer" className={className}>
                  {inner}
                </a>
              ) : (
                <Link key={action.label} href={href} className={className}>
                  {inner}
                </Link>
              );
            })}
          </div>
        </article>
      </section>
    </main>
  );
}
