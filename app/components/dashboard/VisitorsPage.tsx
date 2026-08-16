"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LineChart from "./LineChart";
import { fetchAdminVisitors, type AdminVisitors } from "@/app/lib/api";
import { buildXlsx, downloadBlob } from "@/app/lib/xlsx";

function Donut({
  slices,
}: {
  slices: { name: string; percent: number; color: string }[];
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
            <span className="shrink-0 text-fb-mute">{slice.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const empty: AdminVisitors = {
  range: "Last 7 days",
  kpis: [],
  series: [],
  sources: [],
  devices: [],
  countries: [],
  newVsReturning: [],
  topPages: [],
  days: [],
  live: { count: 0, pages: [], pulse: [] },
};

export default function VisitorsPage() {
  const [data, setData] = useState<AdminVisitors>(empty);
  const [toast, setToast] = useState("");
  const maxViews = Math.max(...data.topPages.map((page) => page.views), 1);
  const maxPulse = Math.max(...data.live.pulse, 1);

  useEffect(() => {
    let cancelled = false;
    function load() {
      fetchAdminVisitors()
        .then((body) => {
          if (!cancelled) setData(body);
        })
        .catch(() => undefined);
    }
    load();
    const timer = window.setInterval(load, 15000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  function exportReport() {
    const blob = buildXlsx([
      {
        name: "Summary",
        widths: [28, 18, 14],
        rows: [
          ["Range", data.range],
          ["Live visitors", String(data.live.count)],
          [],
          ["KPI", "Value", "Change"],
          ...data.kpis.map((kpi) => [kpi.title, kpi.value, kpi.change]),
        ],
      },
      {
        name: "By day",
        rows: [
          ["Day", "Visitors"],
          ...data.series.map((item) => [item.label, String(item.value)]),
        ],
      },
      {
        name: "Daily stats",
        rows: [
          [
            "Date",
            "Visitors",
            "Unique",
            "Sessions",
            "Page views",
            "Duration",
            "Bounce",
            "New",
            "Returning",
          ],
          ...data.days.map((day) => [
            day.date,
            String(day.visitors),
            String(day.unique),
            String(day.sessions),
            String(day.pageViews),
            day.duration,
            day.bounce,
            String(day.newVisitors),
            String(day.returning),
          ]),
        ],
      },
      {
        name: "Sources",
        rows: [
          ["Source", "Percent"],
          ...data.sources.map((item) => [item.name, `${item.percent}%`]),
        ],
      },
      {
        name: "Devices",
        rows: [
          ["Device", "Percent"],
          ...data.devices.map((item) => [item.name, `${item.percent}%`]),
        ],
      },
      {
        name: "Countries",
        rows: [
          ["Country", "Visitors", "Percent"],
          ...data.countries.map((item) => [
            item.name,
            String(item.visitors),
            `${item.percent}%`,
          ]),
        ],
      },
      {
        name: "New vs returning",
        rows: [
          ["Type", "Percent"],
          ...data.newVsReturning.map((item) => [item.name, `${item.percent}%`]),
        ],
      },
      {
        name: "Top pages",
        rows: [
          ["Page", "Views"],
          ...data.topPages.map((item) => [item.path, String(item.views)]),
        ],
      },
    ]);
    downloadBlob(blob, "femalebazaar-visitors.xlsx");
    setToast("Visitor report exported");
    window.setTimeout(() => setToast(""), 2200);
  }

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Website Visitors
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
            <span className="text-fb-ink">Website Visitors</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="h-10 rounded-lg border border-fb-line px-3 text-[12px] leading-10 text-fb-mute">
            {data.range}
          </span>
          <button type="button" className="admin-btn admin-btn-primary" onClick={exportReport}>
            Export Report
          </button>
        </div>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-6">
        {data.kpis.map((kpi) => (
          <article key={kpi.title} className="rounded-[10px] border border-fb-line px-4 py-4">
            <p className="text-[12px] text-fb-mute">{kpi.title}</p>
            <p className="mt-2 text-[20px] leading-none font-bold text-fb-ink">{kpi.value}</p>
            <p className={`mt-2 text-[12px] font-semibold ${kpi.up ? "text-fb-green" : "text-fb-red"}`}>
              {kpi.change}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <article className="rounded-[10px] border border-fb-line p-4">
          <h3 className="mb-3 text-sm font-semibold text-fb-ink">Visitors overview</h3>
          <LineChart
            data={data.series}
            maxY={Math.max(...data.series.map((item) => item.value), 1)}
            filled
            gradientId="visitorsFill"
          />
        </article>
        <article className="rounded-[10px] border border-fb-line p-4">
          <h3 className="mb-4 text-sm font-semibold text-fb-ink">Visitors by source</h3>
          <Donut slices={data.sources} />
        </article>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3">
        <article className="rounded-[10px] border border-fb-line p-4">
          <h3 className="mb-3 text-sm font-semibold text-fb-ink">Top pages</h3>
          {data.topPages.length ? (
            <ul className="space-y-3">
              {data.topPages.map((page) => (
                <li key={page.path}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-[13px]">
                    <span className="truncate font-medium text-fb-ink">{page.path}</span>
                    <span className="shrink-0 text-fb-mute">{page.views.toLocaleString()}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-fb-pink-mist">
                    <div
                      className="h-full rounded-full bg-fb-pink"
                      style={{ width: `${(page.views / maxViews) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-fb-mute">No page views yet. Open the shop website.</p>
          )}
        </article>
        <article className="rounded-[10px] border border-fb-line p-4">
          <h3 className="mb-3 text-sm font-semibold text-fb-ink">Visitors by country</h3>
          {data.countries.length ? (
            <ul className="space-y-2.5">
              {data.countries.map((country) => (
                <li key={country.name}>
                  <div className="mb-1 flex items-center justify-between text-[13px]">
                    <span>{country.name}</span>
                    <span className="text-fb-mute">
                      {country.percent}% · {country.visitors.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#f3f4f6]">
                    <div
                      className="h-full rounded-full bg-fb-pink"
                      style={{ width: `${country.percent}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-fb-mute">No country data yet.</p>
          )}
        </article>
        <div className="grid gap-4">
          <article className="rounded-[10px] border border-fb-line p-4">
            <h3 className="mb-4 text-sm font-semibold text-fb-ink">Visitors by device</h3>
            <Donut slices={data.devices} />
          </article>
          <article className="rounded-[10px] border border-fb-line p-4">
            <h3 className="mb-4 text-sm font-semibold text-fb-ink">New vs returning</h3>
            <Donut slices={data.newVsReturning} />
          </article>
        </div>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_0.7fr]">
        <article className="overflow-hidden rounded-[10px] border border-fb-line">
          <div className="border-b border-fb-line px-4 py-3">
            <h3 className="text-sm font-semibold text-fb-ink">Visitor details</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-[13px]">
              <thead className="text-[11px] tracking-wide text-fb-mute uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-3 py-3 font-semibold">Visitors</th>
                  <th className="px-3 py-3 font-semibold">Unique</th>
                  <th className="px-3 py-3 font-semibold">Sessions</th>
                  <th className="px-3 py-3 font-semibold">Page views</th>
                  <th className="px-3 py-3 font-semibold">Duration</th>
                  <th className="px-3 py-3 font-semibold">Bounce</th>
                  <th className="px-3 py-3 font-semibold">New</th>
                  <th className="px-3 py-3 font-semibold">Returning</th>
                </tr>
              </thead>
              <tbody>
                {data.days.map((row) => (
                  <tr key={row.date} className="border-t border-fb-line">
                    <td className="px-4 py-3 font-medium">{row.date}</td>
                    <td className="px-3 py-3">{row.visitors.toLocaleString()}</td>
                    <td className="px-3 py-3">{row.unique.toLocaleString()}</td>
                    <td className="px-3 py-3">{row.sessions.toLocaleString()}</td>
                    <td className="px-3 py-3">{row.pageViews.toLocaleString()}</td>
                    <td className="px-3 py-3">{row.duration}</td>
                    <td className="px-3 py-3">{row.bounce}</td>
                    <td className="px-3 py-3">{row.newVisitors.toLocaleString()}</td>
                    <td className="px-3 py-3">{row.returning.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-[10px] border border-fb-line p-4">
          <p className="text-[12px] font-semibold tracking-wide text-fb-pink uppercase">
            Right now
          </p>
          <p className="mt-1 text-3xl font-bold text-fb-ink">{data.live.count}</p>
          <p className="text-[13px] text-fb-mute">Active visitors on site</p>
          <div className="mt-3 flex h-10 items-end gap-1">
            {data.live.pulse.map((value, index) => (
              <span
                key={`${value}-${index}`}
                className="flex-1 rounded-sm bg-fb-pink"
                style={{ height: `${Math.max(8, (value / maxPulse) * 100)}%` }}
              />
            ))}
          </div>
          <h4 className="mt-4 text-[13px] font-semibold text-fb-ink">Top active pages</h4>
          <ul className="mt-2 space-y-2 text-[13px]">
            {data.live.pages.length ? (
              data.live.pages.map((page) => (
                <li key={page.path} className="flex items-center justify-between gap-2">
                  <span className="truncate text-fb-mute">{page.path}</span>
                  <span className="font-semibold">{page.count}</span>
                </li>
              ))
            ) : (
              <li className="text-fb-mute">No one is on the site right now.</li>
            )}
          </ul>
        </article>
      </section>

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-fb-ink px-4 py-2 text-[13px] font-medium text-white">
          {toast}
        </div>
      ) : null}
    </main>
  );
}
