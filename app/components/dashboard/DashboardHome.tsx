import Link from "next/link";
import {
  quickActions,
  recentOrders,
  salesSeries,
  stats,
  storeActivity,
  topPages,
  topProducts,
  visitorsSeries,
} from "@/app/data/dashboard";
import { NavIcon } from "./icons";
import LineChart from "./LineChart";

const toneStyles = {
  pink: "bg-fb-pink-wash text-fb-pink",
  purple: "bg-violet-50 text-fb-purple",
  orange: "bg-orange-50 text-fb-orange",
  green: "bg-emerald-50 text-fb-green",
};

const statusStyles = {
  Completed: "bg-emerald-50 text-emerald-700",
  Processing: "bg-orange-50 text-orange-700",
  Pending: "bg-fb-pink-wash text-fb-pink",
};

const activityTone = {
  order: "bg-fb-pink-wash text-fb-pink",
  product: "bg-violet-50 text-fb-purple",
  coupon: "bg-orange-50 text-fb-orange",
  customer: "bg-emerald-50 text-fb-green",
  contact: "bg-sky-50 text-sky-600",
};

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
        <button
          type="button"
          className="inline-flex h-9 items-center rounded-xl border border-fb-line bg-white px-3 text-xs font-medium text-fb-mute md:hidden"
        >
          May 12 – 18
        </button>
      </div>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.title} className="admin-card p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${toneStyles[stat.tone]}`}
              >
                <StatIcon tone={stat.tone} />
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-fb-green">
                {stat.change}
              </span>
            </div>
            <p className="mt-4 text-sm text-fb-mute">{stat.title}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-fb-ink sm:text-3xl">
              {stat.value}
            </p>
            <p className="mt-2 text-xs text-fb-mute">
              <span className="font-semibold text-fb-green">{stat.change}</span>{" "}
              {stat.note}
            </p>
          </article>
        ))}
      </section>

      {/* Charts */}
      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <article className="admin-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-fb-ink sm:text-base">
              Sales Overview
            </h3>
            <button
              type="button"
              className="rounded-lg border border-fb-line px-2.5 py-1.5 text-[11px] font-medium text-fb-mute"
            >
              Last 7 Days ▾
            </button>
          </div>
          <LineChart data={salesSeries} maxY={8000} />
        </article>

        <article className="admin-card p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-fb-ink sm:text-base">
              Visitors Overview
            </h3>
            <button
              type="button"
              className="rounded-lg border border-fb-line px-2.5 py-1.5 text-[11px] font-medium text-fb-mute"
            >
              Last 7 Days ▾
            </button>
          </div>
          <LineChart data={visitorsSeries} maxY={8000} filled />
        </article>
      </section>

      {/* Lists */}
      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <article className="admin-card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-fb-ink">
              Top Selling Products
            </h3>
            <button type="button" className="text-xs font-semibold text-fb-pink">
              View All
            </button>
          </div>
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
                  <p className="truncate text-sm font-medium text-fb-ink">
                    {product.name}
                  </p>
                  <p className="text-xs text-fb-mute">{product.price}</p>
                </div>
                <span className="shrink-0 rounded-full bg-fb-pink-wash px-2.5 py-1 text-[11px] font-semibold text-fb-pink">
                  {product.sold} sold
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="admin-card overflow-hidden p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-fb-ink">Recent Orders</h3>
            <Link href="/orders" className="text-xs font-semibold text-fb-pink">
              View All
            </Link>
          </div>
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
                    <td className="py-2.5 font-medium text-fb-ink">{order.id}</td>
                    <td className="py-2.5 text-fb-mute">{order.customer}</td>
                    <td className="py-2.5 font-medium text-fb-ink">
                      {order.amount}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusStyles[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-fb-ink">Store Activity</h3>
            <button type="button" className="text-xs font-semibold text-fb-pink">
              View All
            </button>
          </div>
          <ul className="space-y-3">
            {storeActivity.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${activityTone[item.type]}`}
                >
                  <span className="text-xs">●</span>
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fb-ink">{item.title}</p>
                  <p className="text-xs text-fb-mute">{item.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* Bottom */}
      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <article className="admin-card p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-fb-ink">
              Top Pages (by Visitors)
            </h3>
            <button type="button" className="text-xs font-semibold text-fb-pink">
              View Full Report
            </button>
          </div>
          <ul className="space-y-3.5">
            {topPages.map((page) => (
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
                    style={{ width: `${page.percent}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h3 className="mb-4 text-sm font-semibold text-fb-ink">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
            {quickActions.map((action) => (
              <button
                key={action.label}
                type="button"
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-fb-line bg-fb-cream/50 px-3 py-4 text-center transition hover:border-fb-pink/40 hover:bg-fb-pink-wash"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-fb-pink shadow-sm">
                  <NavIcon name={action.icon} />
                </span>
                <span className="text-[11px] font-semibold text-fb-ink sm:text-xs">
                  {action.label}
                </span>
              </button>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
