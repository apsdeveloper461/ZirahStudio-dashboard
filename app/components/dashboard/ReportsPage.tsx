"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LineChart from "./LineChart";
import { fetchAdminReports, type AdminReports } from "@/app/lib/api";
import { buildXlsx, downloadBlob, type SheetRows } from "@/app/lib/xlsx";

export type ReportSection =
  | "sales"
  | "orders"
  | "customers"
  | "products"
  | "coupons"
  | "refunds";

const titles: Record<ReportSection, string> = {
  sales: "Sales Report",
  orders: "Order Report",
  customers: "Customer Report",
  products: "Product Report",
  coupons: "Coupon Report",
  refunds: "Refund Report",
};

function pkr(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

function Donut({
  slices,
}: {
  slices: { name: string; percent: number; color: string; extra?: string }[];
}) {
  if (!slices.length) {
    return <p className="text-[13px] text-fb-mute">No data yet.</p>;
  }
  let start = 0;
  const stops = slices.map((slice) => {
    const from = start;
    start += slice.percent;
    return `${slice.color} ${from}% ${start}%`;
  });
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div
        className="relative h-[120px] w-[120px] shrink-0 rounded-full"
        style={{ background: `conic-gradient(${stops.join(", ")})` }}
      >
        <span className="absolute inset-[26px] rounded-full bg-white" />
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5 text-[12px]">
        {slices.map((slice) => (
          <li key={slice.name} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: slice.color }} />
              <span className="truncate">{slice.name}</span>
            </span>
            <span className="shrink-0 text-fb-mute">
              {slice.extra ? `${slice.extra} · ` : ""}
              {slice.percent}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const emptyReport: AdminReports = {
  range: "Last 7 days",
  kpis: [],
  salesSeries: [],
  ordersSeries: [],
  salesByCategory: [],
  salesByPayment: [],
  topProducts: [],
  orderStatus: [],
  customers: [],
  coupons: [],
  refunds: [],
  refundOrders: [],
  summary: [],
};

export default function ReportsPage({
  section = "sales",
}: {
  section?: ReportSection;
}) {
  const [data, setData] = useState<AdminReports>(emptyReport);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let cancelled = false;
    function load() {
      fetchAdminReports()
        .then((body) => {
          if (cancelled) return;
          setData(body);
          setLoading(false);
        })
        .catch(() => {
          if (!cancelled) setLoading(false);
        });
    }
    load();
    const timer = window.setInterval(load, 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  function exportReport() {
    const sheets: { name: string; rows: SheetRows; widths?: number[] }[] = [
      {
        name: "Summary",
        widths: [28, 22, 16],
        rows: [
          ["Report", titles[section]],
          ["Range", data.range],
          [],
          ["KPI", "Value", "Change"],
          ...data.kpis.map((kpi) => [kpi.title, kpi.value, kpi.change]),
          [],
          ["Label", "Value"],
          ...data.summary.map((item) => [item.label, item.value]),
        ],
      },
    ];

    if (section === "sales") {
      sheets.push(
        {
          name: "Sales by day",
          rows: [
            ["Day", "Sales (PKR)"],
            ...data.salesSeries.map((item) => [item.label, String(item.value)]),
          ],
        },
        {
          name: "By category",
          rows: [
            ["Category", "Sales (PKR)", "Percent"],
            ...data.salesByCategory.map((item) => [
              item.name,
              String(item.value),
              `${item.percent}%`,
            ]),
          ],
        },
        {
          name: "By payment",
          rows: [
            ["Payment", "Sales (PKR)", "Percent"],
            ...data.salesByPayment.map((item) => [
              item.name,
              String(item.value),
              `${item.percent}%`,
            ]),
          ],
        },
      );
    }

    if (section === "orders") {
      sheets.push(
        {
          name: "Orders by day",
          rows: [
            ["Day", "Orders"],
            ...data.ordersSeries.map((item) => [item.label, String(item.value)]),
          ],
        },
        {
          name: "Order status",
          rows: [
            ["Status", "Count", "Percent"],
            ...data.orderStatus.map((item) => [
              item.name,
              String(item.value),
              `${item.percent}%`,
            ]),
          ],
        },
      );
    }

    if (section === "customers") {
      sheets.push({
        name: "Customers",
        rows: [
          ["Metric", "Value", "Change"],
          ...data.customers.map((item) => [item.label, item.value, item.change]),
        ],
      });
    }

    if (section === "products") {
      sheets.push({
        name: "Top products",
        rows: [
          ["Product", "Orders", "Revenue (PKR)"],
          ...data.topProducts.map((item) => [
            item.name,
            String(item.orders),
            String(item.revenue),
          ]),
        ],
      });
    }

    if (section === "coupons") {
      sheets.push({
        name: "Coupons",
        rows: [
          ["Metric", "Value"],
          ...data.coupons.map((item) => [item.label, item.value]),
        ],
      });
    }

    if (section === "refunds") {
      sheets.push(
        {
          name: "Refunds",
          rows: [
            ["Metric", "Value"],
            ...data.refunds.map((item) => [item.label, item.value]),
          ],
        },
        {
          name: "Refund orders",
          rows: [
            ["Order", "Status", "Date", "Amount (PKR)"],
            ...data.refundOrders.map((item) => [
              item.id,
              item.status,
              item.date,
              String(item.total),
            ]),
          ],
        },
      );
    }

    const blob = buildXlsx(sheets);
    downloadBlob(blob, `femalebazaar-${section}-report.xlsx`);
    setToast("Report exported");
    window.setTimeout(() => setToast(""), 2200);
  }

  const salesMax = Math.max(...data.salesSeries.map((item) => item.value), 1);
  const ordersMax = Math.max(...data.ordersSeries.map((item) => item.value), 1);

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            {titles[section]}
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <Link href="/reports" className="hover:text-fb-ink">
              Reports
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">{titles[section]}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="h-10 rounded-lg border border-fb-line px-3 text-[12px] leading-10 text-fb-mute">
            {loading ? "Loading..." : data.range}
          </span>
          <button type="button" className="admin-btn admin-btn-primary" onClick={exportReport}>
            Export Report
          </button>
        </div>
      </div>

      {section === "sales" ? (
        <>
          <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
            {data.kpis.map((kpi) => (
              <article key={kpi.title} className="rounded-[10px] border border-fb-line px-4 py-4">
                <p className="text-[13px] text-fb-mute">{kpi.title}</p>
                <p className="mt-2 text-[20px] leading-none font-bold text-fb-ink">{kpi.value}</p>
                <p className={`mt-2 text-[12px] font-semibold ${kpi.up ? "text-fb-green" : "text-fb-red"}`}>
                  {kpi.change}
                </p>
              </article>
            ))}
          </section>
          <section className="mt-5 grid gap-4 xl:grid-cols-2">
            <article className="rounded-[10px] border border-fb-line p-4">
              <h3 className="mb-3 text-sm font-semibold text-fb-ink">Sales overview</h3>
              <LineChart data={data.salesSeries} maxY={salesMax} />
            </article>
            <article className="rounded-[10px] border border-fb-line p-4">
              <h3 className="mb-4 text-sm font-semibold text-fb-ink">Sales by category</h3>
              <Donut
                slices={data.salesByCategory.map((item) => ({
                  name: item.name,
                  percent: item.percent,
                  color: item.color,
                  extra: pkr(item.value),
                }))}
              />
            </article>
          </section>
          <section className="mt-4">
            <article className="rounded-[10px] border border-fb-line p-4">
              <h3 className="mb-4 text-sm font-semibold text-fb-ink">Sales by payment method</h3>
              <Donut
                slices={data.salesByPayment.map((item) => ({
                  name: item.name,
                  percent: item.percent,
                  color: item.color,
                  extra: pkr(item.value),
                }))}
              />
            </article>
          </section>
        </>
      ) : null}

      {section === "orders" ? (
        <>
          <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
            {data.kpis.slice(0, 4).map((kpi) => (
              <article key={kpi.title} className="rounded-[10px] border border-fb-line px-4 py-4">
                <p className="text-[13px] text-fb-mute">{kpi.title}</p>
                <p className="mt-2 text-[20px] font-bold text-fb-ink">{kpi.value}</p>
                <p className="mt-2 text-[12px] text-fb-mute">{kpi.change}</p>
              </article>
            ))}
          </section>
          <section className="mt-5 grid gap-4 xl:grid-cols-2">
            <article className="rounded-[10px] border border-fb-line p-4">
              <h3 className="mb-3 text-sm font-semibold text-fb-ink">Orders overview</h3>
              <LineChart
                data={data.ordersSeries}
                maxY={ordersMax}
                color="#3b82f6"
                gradientId="ordersFill"
              />
            </article>
            <article className="rounded-[10px] border border-fb-line p-4">
              <h3 className="mb-4 text-sm font-semibold text-fb-ink">Order status</h3>
              <Donut
                slices={data.orderStatus.map((item) => ({
                  name: item.name,
                  percent: item.percent,
                  color: item.color,
                  extra: String(item.value),
                }))}
              />
            </article>
          </section>
        </>
      ) : null}

      {section === "customers" ? (
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {data.customers.map((item) => (
            <article key={item.label} className="rounded-[10px] border border-fb-line p-5">
              <p className="text-[13px] text-fb-mute">{item.label}</p>
              <p className="mt-2 text-[28px] font-bold text-fb-ink">{item.value}</p>
              <p className="mt-2 text-[12px] font-semibold text-fb-green">{item.change}</p>
            </article>
          ))}
        </section>
      ) : null}

      {section === "products" ? (
        <section className="mt-6 overflow-hidden rounded-[10px] border border-fb-line">
          {data.topProducts.length ? (
            <ul className="divide-y divide-fb-line">
              {data.topProducts.map((product) => (
                <li key={product.name} className="flex items-center gap-3 px-4 py-3.5">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                    style={{ backgroundColor: product.tone }}
                  >
                    {product.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-fb-ink">{product.name}</p>
                    <p className="text-[11px] text-fb-mute">{product.orders} sold</p>
                  </div>
                  <p className="text-[13px] font-semibold">{pkr(product.revenue)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-10 text-center text-[13px] text-fb-mute">No product sales yet.</p>
          )}
        </section>
      ) : null}

      {section === "coupons" ? (
        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.coupons.map((item) => (
            <article key={item.label} className="rounded-[10px] border border-fb-line p-5">
              <p className="text-[13px] text-fb-mute">{item.label}</p>
              <p className="mt-2 text-[22px] font-bold text-fb-ink">{item.value}</p>
            </article>
          ))}
        </section>
      ) : null}

      {section === "refunds" ? (
        <>
          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            {data.refunds.map((item) => (
              <article key={item.label} className="rounded-[10px] border border-fb-line p-5">
                <p className="text-[13px] text-fb-mute">{item.label}</p>
                <p className="mt-2 text-[22px] font-bold text-fb-ink">{item.value}</p>
              </article>
            ))}
          </section>
          <section className="mt-4 overflow-hidden rounded-[10px] border border-fb-line">
            {data.refundOrders.length ? (
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-fb-line text-[11px] tracking-wide text-fb-mute uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {data.refundOrders.map((order) => (
                    <tr key={order.id} className="border-b border-fb-line last:border-b-0">
                      <td className="px-4 py-3 font-semibold">{order.id}</td>
                      <td className="px-4 py-3">{order.status}</td>
                      <td className="px-4 py-3 text-fb-mute">{order.date}</td>
                      <td className="px-4 py-3 font-semibold">{pkr(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="px-4 py-10 text-center text-[13px] text-fb-mute">
                No cancelled or refunded orders.
              </p>
            )}
          </section>
        </>
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-fb-ink px-4 py-2 text-[13px] font-medium text-white">
          {toast}
        </div>
      ) : null}
    </main>
  );
}
