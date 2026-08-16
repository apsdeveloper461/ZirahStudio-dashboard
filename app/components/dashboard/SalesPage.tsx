"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  emptySaleForm,
  formFromSale,
  saleFromForm,
  type Sale,
  type SaleDiscountType,
  type SaleForm,
  type SaleStatus,
} from "@/app/data/sales";
import {
  createCoupon,
  deleteCouponApi,
  fetchAdminSales,
  updateCoupon,
} from "@/app/lib/api";
import { buildXlsx, downloadBlob } from "@/app/lib/xlsx";

const statusBadge: Record<SaleStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700",
  Scheduled: "bg-orange-50 text-orange-700",
  Expired: "bg-red-50 text-red-600",
};

const typeBadge: Record<SaleDiscountType, string> = {
  Percentage: "bg-[#fce4ec] text-fb-pink",
  "Fixed Amount": "bg-violet-50 text-violet-700",
  Tiered: "bg-sky-50 text-sky-700",
};

function pkr(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

function saleCode(name: string) {
  const slug = name.replace(/[^A-Z0-9]+/gi, "").slice(0, 8).toUpperCase();
  return `${slug || "SALE"}${Math.floor(100 + Math.random() * 900)}`;
}

export default function SalesPage({ openNew = false }: { openNew?: boolean }) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [activity, setActivity] = useState<{ title: string; detail: string; date: string }[]>([]);
  const [tab, setTab] = useState<"All" | SaleStatus>("All");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [productFilter, setProductFilter] = useState("all");
  const [drawer, setDrawer] = useState<"closed" | "new" | "edit" | "view">(
    openNew ? "new" : "closed",
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SaleForm>(emptySaleForm);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  function loadSales() {
    return fetchAdminSales()
      .then((body) => {
        setSales(body.items || []);
        setActivity(body.activity || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    loadSales();
    const timer = window.setInterval(loadSales, 20000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (openNew) {
      setDrawer("new");
      setForm(emptySaleForm);
    }
  }, [openNew]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  const counts = useMemo(() => {
    return {
      All: sales.length,
      Active: sales.filter((s) => s.status === "Active").length,
      Scheduled: sales.filter((s) => s.status === "Scheduled").length,
      Expired: sales.filter((s) => s.status === "Expired").length,
    };
  }, [sales]);

  const discountGiven = sales.reduce((sum, sale) => sum + sale.discountGiven, 0);
  const typeCounts = {
    Percentage: sales.filter((s) => s.type === "Percentage").length,
    "Fixed Amount": sales.filter((s) => s.type === "Fixed Amount").length,
    Tiered: sales.filter((s) => s.type === "Tiered").length,
  };
  const typeTotal = Math.max(sales.length, 1);
  const topSales = [...sales].sort((a, b) => b.revenue - a.revenue).slice(0, 4);

  const filtered = useMemo(() => {
    return sales.filter((sale) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        sale.name.toLowerCase().includes(q) ||
        sale.description.toLowerCase().includes(q);
      const matchTab = tab === "All" || sale.status === tab;
      const matchStatus = statusFilter === "all" || sale.status === statusFilter;
      const matchType = typeFilter === "all" || sale.type === typeFilter;
      const matchProduct =
        productFilter === "all" || sale.appliesTo === productFilter;
      return matchQuery && matchTab && matchStatus && matchType && matchProduct;
    });
  }, [sales, query, tab, statusFilter, typeFilter, productFilter]);

  function patch<K extends keyof SaleForm>(key: K, value: SaleForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function openCreate() {
    setForm(emptySaleForm);
    setEditingId(null);
    setDrawer("new");
  }

  function openEdit(sale: Sale) {
    setForm(formFromSale(sale));
    setEditingId(sale.id);
    setDrawer("edit");
  }

  function cloneSale(sale: Sale) {
    if (sale.source && sale.source !== "coupon") return;
    setForm({
      ...formFromSale(sale),
      name: `${sale.name} (Copy)`,
      status: "Scheduled",
    });
    setEditingId(null);
    setDrawer("new");
  }

  async function saveSale(asDraft = false) {
    const payload = saleFromForm(
      { ...form, status: asDraft ? "Scheduled" : form.status },
      editingId ?? undefined,
    );
    const current = sales.find((item) => item.id === editingId);
    const body = {
      code: current?.code || saleCode(form.name),
      eventName: payload.name,
      name: payload.name,
      description: payload.description,
      type: payload.type === "Tiered" ? "Percentage" : payload.type,
      value: payload.value,
      appliesTo: "All Products",
      eligibility: "All Customers",
      minOrder: form.minOrder ? Number(form.minOrder) : null,
      startDate: form.startDate || null,
      endDate: form.noExpiry ? null : form.endDate || null,
      active: payload.status === "Active",
    };
    try {
      if (editingId && current?.source !== "product" && current?.source !== "bank") {
        await updateCoupon(editingId, body);
        showToast("Sale updated");
      } else {
        await createCoupon(body);
        showToast(asDraft ? "Saved as draft" : "Sale created");
      }
      setDrawer("closed");
      await loadSales();
    } catch {
      showToast("Could not save sale");
    }
  }

  async function deleteSale(id: string) {
    const current = sales.find((item) => item.id === id);
    if (current?.source && current.source !== "coupon") return;
    try {
      await deleteCouponApi(id);
      setSales((list) => list.filter((sale) => sale.id !== id));
      showToast("Sale deleted");
    } catch {
      showToast("Could not delete sale");
    }
  }

  function exportSales() {
    if (!filtered.length) {
      showToast("No sales to export");
      return;
    }
    const headers = [
      "Name",
      "Code",
      "Description",
      "Type",
      "Discount",
      "Applies To",
      "Status",
      "Start Date",
      "End Date",
      "Min Order",
      "Used",
      "Usage Limit",
      "Orders",
      "Revenue (PKR)",
      "Discount Given (PKR)",
      "Source",
    ];
    const rows = filtered.map((sale) => [
      sale.name,
      sale.code || "",
      sale.description,
      sale.type,
      sale.valueLabel,
      sale.appliesTo,
      sale.status,
      sale.startDate,
      sale.noExpiry ? "No expiry" : sale.endDate,
      sale.minOrder == null ? "" : String(sale.minOrder),
      String(sale.used),
      sale.usageLimit == null ? "Unlimited" : String(sale.usageLimit),
      String(sale.orders),
      String(sale.revenue),
      String(sale.discountGiven),
      sale.source || "",
    ]);
    const blob = buildXlsx([
      {
        name: "Sales",
        widths: [24, 14, 28, 14, 18, 16, 12, 14, 14, 12, 10, 14, 10, 16, 20, 12],
        rows: [headers, ...rows],
      },
    ]);
    downloadBlob(blob, "femalebazaar-sales.xlsx");
    showToast(`${filtered.length} sale${filtered.length === 1 ? "" : "s"} exported`);
  }

  const appliesOptions = [...new Set(sales.map((sale) => sale.appliesTo).filter(Boolean))];
  const canEdit = (sale: Sale) => !sale.source || sale.source === "coupon";
  const readOnly = drawer === "view";

  return (
    <main className="relative bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Sales & Discounts
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Sale / Discount</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-btn" onClick={exportSales}>
            Export
          </button>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openCreate}>
            + Add New Sale
          </button>
        </div>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {[
          { title: "Total Sales", value: String(counts.All), note: "All time" },
          { title: "Active Sales", value: String(counts.Active), note: `${Math.round((counts.Active / Math.max(counts.All, 1)) * 100)}% of total` },
          { title: "Scheduled Sales", value: String(counts.Scheduled), note: `${Math.round((counts.Scheduled / Math.max(counts.All, 1)) * 100)}% of total` },
          { title: "Expired Sales", value: String(counts.Expired), note: `${Math.round((counts.Expired / Math.max(counts.All, 1)) * 100)}% of total` },
          { title: "Total Discount Given", value: pkr(discountGiven), note: "All time" },
        ].map((stat) => (
          <article key={stat.title} className="rounded-[10px] border border-fb-line px-4 py-4">
            <p className="text-[13px] text-fb-mute">{stat.title}</p>
            <p className="mt-2 text-[22px] leading-none font-bold text-fb-ink">{stat.value}</p>
            <p className="mt-2 text-[11px] text-fb-mute">{stat.note}</p>
          </article>
        ))}
      </section>

      <div className="mt-5 flex gap-1 overflow-x-auto border-b border-fb-line">
        {(["All", "Active", "Scheduled", "Expired"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`shrink-0 border-b-2 px-3 py-2.5 text-[13px] font-medium ${
              tab === item
                ? "border-fb-pink text-fb-pink"
                : "border-transparent text-fb-mute hover:text-fb-ink"
            }`}
          >
            {item}
            <span className="ml-1.5 text-[11px] text-fb-mute">{counts[item]}</span>
          </button>
        ))}
      </div>

      <section className="mt-4 grid gap-2 lg:grid-cols-[1.4fr_repeat(3,0.75fr)_auto]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sale name..."
          className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Status</option>
          <option>Active</option>
          <option>Scheduled</option>
          <option>Expired</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Types</option>
          <option>Percentage</option>
          <option>Fixed Amount</option>
          <option>Tiered</option>
        </select>
        <select
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Products</option>
          {appliesOptions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <button
          type="button"
          className="admin-btn"
          onClick={() => {
            setQuery("");
            setStatusFilter("all");
            setTypeFilter("all");
            setProductFilter("all");
          }}
        >
          Reset
        </button>
      </section>

      <section className="mt-5 hidden overflow-hidden rounded-[10px] border border-fb-line lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-[13px]">
            <thead className="border-b border-fb-line text-[11px] tracking-wide text-fb-mute uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Sale Name</th>
                <th className="px-3 py-3 font-semibold">Type</th>
                <th className="px-3 py-3 font-semibold">Discount</th>
                <th className="px-3 py-3 font-semibold">Applies To</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Validity</th>
                <th className="px-3 py-3 font-semibold">Used / Limit</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[13px] text-fb-mute">
                    Loading sales...
                  </td>
                </tr>
              ) : filtered.length ? (
              filtered.map((sale) => {
                const limit = sale.usageLimit ?? Math.max(sale.used, 1);
                const percent = Math.min(100, Math.round((sale.used / limit) * 100));
                const editable = canEdit(sale);
                return (
                  <tr key={sale.id} className="border-b border-fb-line last:border-b-0">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                          style={{ backgroundColor: sale.tone }}
                        >
                          {sale.name.slice(0, 1)}
                        </span>
                        <div>
                          <p className="font-semibold text-fb-ink">{sale.name}</p>
                          <p className="text-[12px] text-fb-mute">{sale.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${typeBadge[sale.type]}`}>
                        {sale.type}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 font-semibold">{sale.valueLabel}</td>
                    <td className="px-3 py-3.5 text-fb-mute">{sale.appliesTo}</td>
                    <td className="px-3 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadge[sale.status]}`}>
                        {sale.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-[12px] text-fb-mute">
                      {sale.startDate}
                      <br />
                      {sale.endDate}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="text-[12px] text-fb-mute">
                        {sale.used} / {sale.usageLimit ?? "∞"}
                      </p>
                      <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-[#f3f4f6]">
                        <div className="h-full rounded-full bg-fb-pink" style={{ width: `${percent}%` }} />
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex gap-1 text-[#6b7280]">
                        {editable ? (
                          <button type="button" className="rounded px-1.5 py-1 hover:bg-[#f3f4f6]" onClick={() => openEdit(sale)}>
                            ✎
                          </button>
                        ) : null}
                        {editable ? (
                          <button type="button" className="rounded px-1.5 py-1 hover:bg-[#f3f4f6]" onClick={() => cloneSale(sale)}>
                            ⎘
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="rounded px-1.5 py-1 hover:bg-[#f3f4f6]"
                          onClick={() => {
                            setForm(formFromSale(sale));
                            setEditingId(sale.id);
                            setDrawer("view");
                          }}
                        >
                          ◎
                        </button>
                        {editable ? (
                          <button
                            type="button"
                            className="rounded px-1.5 py-1 hover:bg-[#f3f4f6] hover:text-fb-red"
                            onClick={() => deleteSale(sale.id)}
                          >
                            ⌫
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[13px] text-fb-mute">
                    No sales yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-4 space-y-3 lg:hidden">
        {filtered.map((sale) => (
          <article key={sale.id} className="rounded-[10px] border border-fb-line p-4">
            <div className="flex justify-between gap-2">
              <p className="font-semibold text-fb-ink">{sale.name}</p>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadge[sale.status]}`}>
                {sale.status}
              </span>
            </div>
            <p className="mt-1 text-[13px]">{sale.valueLabel}</p>
            {canEdit(sale) ? (
              <button type="button" className="admin-btn mt-3 h-9" onClick={() => openEdit(sale)}>
                Edit
              </button>
            ) : (
              <button
                type="button"
                className="admin-btn mt-3 h-9"
                onClick={() => {
                  setForm(formFromSale(sale));
                  setEditingId(sale.id);
                  setDrawer("view");
                }}
              >
                View
              </button>
            )}
          </article>
        ))}
      </section>

      <section className="mt-5 grid gap-4 xl:grid-cols-3">
        <article className="rounded-[10px] border border-fb-line p-4">
          <h3 className="text-sm font-semibold text-fb-ink">Quick overview</h3>
          <div className="mt-4 flex items-center gap-4">
            <div
              className="relative h-[100px] w-[100px] shrink-0 rounded-full"
              style={{
                background: `conic-gradient(#e91e63 0 ${(typeCounts.Percentage / typeTotal) * 100}%, #8b5cf6 ${(typeCounts.Percentage / typeTotal) * 100}% ${((typeCounts.Percentage + typeCounts["Fixed Amount"]) / typeTotal) * 100}%, #3b82f6 ${((typeCounts.Percentage + typeCounts["Fixed Amount"]) / typeTotal) * 100}% 100%)`,
              }}
            >
              <span className="absolute inset-[22px] rounded-full bg-white" />
            </div>
            <ul className="space-y-1.5 text-[12px]">
              <li>Percentage {typeCounts.Percentage}</li>
              <li>Fixed Amount {typeCounts["Fixed Amount"]}</li>
              <li>Tiered {typeCounts.Tiered}</li>
            </ul>
          </div>
        </article>
        <article className="rounded-[10px] border border-fb-line p-4">
          <h3 className="text-sm font-semibold text-fb-ink">Top performing sales</h3>
          <ul className="mt-3 space-y-2 text-[13px]">
            {topSales.map((sale) => (
              <li key={sale.id} className="flex items-center justify-between gap-2">
                <span className="truncate">{sale.name}</span>
                <span className="shrink-0 font-semibold">{pkr(sale.revenue)}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-[10px] border border-fb-line p-4">
          <h3 className="text-sm font-semibold text-fb-ink">Recent activity</h3>
          <ul className="mt-3 space-y-2 text-[13px] text-fb-mute">
            {activity.length ? (
              activity.map((item) => (
                <li key={`${item.title}-${item.date}`}>
                  {item.title} · {item.detail}
                </li>
              ))
            ) : (
              <li>No discount activity yet.</li>
            )}
          </ul>
        </article>
      </section>

      {drawer !== "closed" ? (
        <>
          <button
            type="button"
            aria-label="Close sale form"
            onClick={() => setDrawer("closed")}
            className="fixed inset-0 z-40 bg-black/20"
          />
          <aside className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[400px] flex-col border-l border-[#f3d7e1] bg-white">
            <div className="flex items-center justify-between border-b border-fb-line px-5 py-4">
              <h2 className="text-lg font-bold text-fb-ink">
                {drawer === "new" ? "Add New Sale / Discount" : drawer === "edit" ? "Edit Sale" : "Sale details"}
              </h2>
              <button type="button" onClick={() => setDrawer("closed")} className="text-fb-mute">
                ✕
              </button>
            </div>
            <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
              <label className="block text-[13px] font-semibold text-fb-ink">
                Sale Name
                <input
                  value={form.name}
                  disabled={readOnly}
                  onChange={(e) => patch("name", e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                />
              </label>
              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Description
                <input
                  value={form.description}
                  disabled={readOnly}
                  onChange={(e) => patch("description", e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                />
              </label>
              <p className="mt-4 text-[13px] font-semibold text-fb-ink">Discount Type</p>
              <div className="mt-2 space-y-2 text-[13px]">
                {(["Percentage", "Fixed Amount", "Tiered"] as SaleDiscountType[]).map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="radio"
                      disabled={readOnly}
                      checked={form.type === type}
                      onChange={() => patch("type", type)}
                    />
                    {type}
                  </label>
                ))}
              </div>
              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Discount Value
                <input
                  type="number"
                  value={form.value}
                  disabled={readOnly}
                  onChange={(e) => patch("value", Number(e.target.value))}
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                />
              </label>
              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Applies To
                <select
                  value={form.appliesTo}
                  disabled={readOnly}
                  onChange={(e) => patch("appliesTo", e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line bg-white px-3 font-normal outline-none disabled:bg-[#f9fafb]"
                >
                  <option>All Products</option>
                  <option>Bras</option>
                  <option>Panties</option>
                  <option>Lingerie Sets</option>
                  <option>Shapewear</option>
                </select>
              </label>
              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Minimum Order Amount
                <input
                  value={form.minOrder}
                  disabled={readOnly}
                  onChange={(e) => patch("minOrder", e.target.value)}
                  placeholder="PKR"
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                />
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <label className="text-[13px] font-semibold text-fb-ink">
                  Start Date
                  <input
                    type="date"
                    value={form.startDate}
                    disabled={readOnly}
                    onChange={(e) => patch("startDate", e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none disabled:bg-[#f9fafb]"
                  />
                </label>
                <label className="text-[13px] font-semibold text-fb-ink">
                  End Date
                  <input
                    type="date"
                    value={form.endDate}
                    disabled={readOnly || form.noExpiry}
                    onChange={(e) => patch("endDate", e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none disabled:bg-[#f9fafb]"
                  />
                </label>
              </div>
              <label className="mt-2 flex items-center gap-2 text-[13px]">
                <input
                  type="checkbox"
                  disabled={readOnly}
                  checked={form.noExpiry}
                  onChange={(e) => patch("noExpiry", e.target.checked)}
                />
                No expiry
              </label>
              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Status
                <select
                  value={form.status}
                  disabled={readOnly}
                  onChange={(e) => patch("status", e.target.value as SaleStatus)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line bg-white px-3 font-normal outline-none disabled:bg-[#f9fafb]"
                >
                  <option>Active</option>
                  <option>Scheduled</option>
                  <option>Expired</option>
                </select>
              </label>
              <div className="mt-4 rounded-lg border border-dashed border-[#d1d5db] bg-[#fafafa] px-4 py-6 text-center">
                <p className="text-[13px] font-semibold text-fb-ink">Banner image</p>
                <p className="mt-1 text-[11px] text-fb-mute">PNG, JPG or WEBP</p>
              </div>
            </div>
            <div className="border-t border-fb-line p-4">
              {readOnly ? (
                <button type="button" className="admin-btn w-full" onClick={() => setDrawer("closed")}>
                  Close
                </button>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="admin-btn" onClick={() => setDrawer("closed")}>
                    Cancel
                  </button>
                  <button type="button" className="admin-btn" onClick={() => saveSale(true)}>
                    Save as Draft
                  </button>
                  <button type="button" className="admin-btn admin-btn-primary flex-1" onClick={() => saveSale(false)}>
                    {drawer === "edit" ? "Update Sale" : "Create Sale"}
                  </button>
                </div>
              )}
            </div>
          </aside>
        </>
      ) : null}

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-fb-ink px-4 py-2 text-[13px] font-medium text-white">
          {toast}
        </div>
      ) : null}
    </main>
  );
}
