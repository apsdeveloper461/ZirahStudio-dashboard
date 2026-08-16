"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  discountLabel,
  emptyCouponForm,
  formFromCoupon,
  generateCouponCode,
  type Coupon,
  type CouponForm,
  type CouponStatus,
  type DiscountType,
} from "@/app/data/coupons";
import {
  createCoupon,
  deleteCouponApi,
  fetchCoupons,
  fetchCustomers,
  fetchProducts,
  updateCoupon,
  type AdminCoupon,
  type Product,
  type ShopCustomer,
} from "@/app/lib/api";
import { buildXlsx, downloadBlob } from "@/app/lib/xlsx";

const statusBadge: Record<CouponStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700",
  Scheduled: "bg-orange-50 text-orange-700",
  Expired: "bg-red-50 text-red-600",
  Inactive: "bg-gray-100 text-gray-600",
  Used: "bg-sky-50 text-sky-700",
};

const typeBadge: Record<DiscountType, string> = {
  Percentage: "bg-[#fce4ec] text-fb-pink",
  "Fixed Amount": "bg-violet-50 text-violet-700",
  "Free Shipping": "bg-sky-50 text-sky-700",
};

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-lg border border-fb-line bg-white px-3 py-3"
    >
      <span className="text-[13px] font-medium text-fb-ink">{label}</span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-fb-pink" : "bg-[#d1d5db]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </span>
    </button>
  );
}

function mapApiCoupon(item: AdminCoupon): Coupon {
  return {
    id: item.id,
    code: item.code,
    name: item.eventName || item.name,
    eventName: item.eventName,
    description: item.description,
    type: item.type,
    value: item.value,
    appliesTo: item.appliesTo,
    minOrder: item.minOrder ?? undefined,
    maxDiscount: item.maxDiscount ?? undefined,
    usageLimit: item.usageLimit,
    used: item.used,
    perCustomer: item.perCustomer,
    eligibility: item.eligibility,
    productIds: item.productIds || [],
    customerIds: item.customerIds || [],
    customers: item.customers || [],
    status: (item.status as CouponStatus) || "Inactive",
    startDate: item.startDate || "",
    endDate: item.endDate || "",
    active: item.active,
  };
}

export default function CouponsPage({ openNew = false }: { openNew?: boolean }) {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<ShopCustomer[]>([]);
  const [productQuery, setProductQuery] = useState("");
  const [customerQuery, setCustomerQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [customerFilter, setCustomerFilter] = useState("all");
  const [drawer, setDrawer] = useState<"closed" | "new" | "edit" | "view">(
    "closed",
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CouponForm>(emptyCouponForm);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (openNew) {
      setDrawer("closed");
      setForm(emptyCouponForm);
      setEditingId(null);
    }
  }, [openNew]);

  useEffect(() => {
    fetchCoupons()
      .then(({ items }) => setCoupons(items.map(mapApiCoupon)))
      .catch((error) => showToast(error instanceof Error ? error.message : "Could not load coupons"));
    fetchProducts()
      .then(({ items }) => setProducts(items))
      .catch(() => undefined);
    fetchCustomers()
      .then(({ items }) => setCustomers(items))
      .catch(() => undefined);
  }, []);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  const stats = useMemo(() => {
    const total = coupons.length;
    const active = coupons.filter((c) => c.status === "Active").length;
    const expired = coupons.filter((c) => c.status === "Expired").length;
    const inactive = coupons.filter((c) => c.status === "Inactive").length;
    const used = coupons.reduce((sum, c) => sum + c.used, 0);
    const pct = (n: number) => (total ? `${((n / total) * 100).toFixed(0)}% of total` : "—");
    return [
      { title: "Total Coupons", value: String(total), note: "All time" },
      { title: "Active Coupons", value: String(active), note: pct(active) },
      { title: "Expired Coupons", value: String(expired), note: pct(expired) },
      { title: "Inactive Coupons", value: String(inactive), note: pct(inactive) },
      { title: "Total Used", value: String(used), note: "All time" },
    ];
  }, [coupons]);

  const filtered = useMemo(() => {
    return coupons.filter((coupon) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        coupon.code.toLowerCase().includes(q) ||
        coupon.name.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || coupon.status === statusFilter;
      const matchType = typeFilter === "all" || coupon.type === typeFilter;
      const matchCustomer =
        customerFilter === "all" ||
        (customerFilter === "all-customers" && coupon.eligibility === "All Customers") ||
        (customerFilter === "selected" && coupon.eligibility === "Selected Customers");
      return matchQuery && matchStatus && matchType && matchCustomer;
    });
  }, [coupons, query, statusFilter, typeFilter, customerFilter]);

  function openCreate() {
    setForm(emptyCouponForm);
    setEditingId(null);
    setDrawer("new");
  }

  function openEdit(coupon: Coupon) {
    setForm(formFromCoupon(coupon));
    setEditingId(coupon.id);
    setDrawer("edit");
  }

  function openView(coupon: Coupon) {
    setForm(formFromCoupon(coupon));
    setEditingId(coupon.id);
    setDrawer("view");
  }

  function closeDrawer() {
    setDrawer("closed");
    setEditingId(null);
  }

  function patch<K extends keyof CouponForm>(key: K, value: CouponForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveCoupon(asDraft = false) {
    if (!form.code.trim()) {
      showToast("Enter a coupon code");
      return;
    }
    if (!form.name.trim()) {
      showToast("Enter an event name");
      return;
    }
    if (form.appliesTo === "Selected Products" && !form.productIds.length) {
      showToast("Select at least one product");
      return;
    }
    if (form.eligibility === "Selected Customers" && !form.customerIds.length) {
      showToast("Select at least one customer");
      return;
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      eventName: form.name.trim(),
      description: form.description.trim(),
      type: form.type,
      value: form.type === "Free Shipping" ? 0 : Number(form.value) || 0,
      appliesTo: form.appliesTo,
      eligibility: form.eligibility,
      minOrder: form.minOrder ? Number(form.minOrder) : null,
      maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
      usageLimit: form.usageUnlimited ? null : Number(form.usageLimit) || null,
      perCustomer: form.perCustomerUnlimited ? null : Number(form.perCustomer) || 1,
      startDate: form.startDate,
      endDate: form.endDate,
      active: asDraft ? false : form.active,
      productIds: form.productIds,
      customerIds: form.customerIds,
    };

    setSaving(true);
    try {
      const result = editingId
        ? await updateCoupon(editingId, payload)
        : await createCoupon(payload);
      const mapped = mapApiCoupon(result.item);
      setCoupons((current) =>
        editingId
          ? current.map((coupon) => (coupon.id === editingId ? mapped : coupon))
          : [mapped, ...current],
      );
      showToast(asDraft ? "Saved as draft" : editingId ? "Coupon updated" : "Coupon saved");
      closeDrawer();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save coupon");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCoupon(id: string) {
    if (!window.confirm("Delete this coupon?")) return;
    try {
      await deleteCouponApi(id);
      setCoupons((current) => current.filter((coupon) => coupon.id !== id));
      showToast("Coupon deleted");
      if (editingId === id) closeDrawer();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not delete coupon");
    }
  }

  function copyCode(code: string) {
    void navigator.clipboard.writeText(code);
    showToast(`Copied ${code}`);
  }

  function exportCoupons() {
    if (!filtered.length) {
      showToast("No coupons to export");
      return;
    }
    const headers = [
      "Code",
      "Name",
      "Description",
      "Type",
      "Discount",
      "Status",
      "Applies To",
      "Eligibility",
      "Min Order",
      "Max Discount",
      "Usage Limit",
      "Used",
      "Per Customer",
      "Start Date",
      "End Date",
    ];
    const rows = filtered.map((coupon) => [
      coupon.code,
      coupon.name,
      coupon.description,
      coupon.type,
      discountLabel(coupon),
      coupon.status,
      coupon.appliesTo,
      coupon.eligibility,
      coupon.minOrder == null ? "" : String(coupon.minOrder),
      coupon.maxDiscount == null ? "" : String(coupon.maxDiscount),
      coupon.usageLimit == null ? "Unlimited" : String(coupon.usageLimit),
      String(coupon.used),
      coupon.perCustomer == null ? "Unlimited" : String(coupon.perCustomer),
      coupon.startDate,
      coupon.endDate,
    ]);
    const blob = buildXlsx([
      {
        name: "Coupons",
        widths: [14, 24, 28, 16, 16, 12, 18, 20, 12, 14, 14, 10, 14, 14, 14],
        rows: [headers, ...rows],
      },
    ]);
    downloadBlob(blob, "femalebazaar-coupons.xlsx");
    showToast(`${filtered.length} coupon${filtered.length === 1 ? "" : "s"} exported`);
  }

  const readOnly = drawer === "view";

  return (
    <main className="relative bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Coupons
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Coupons</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/coupons/usage" className="admin-btn">
            Usage report
          </Link>
          <button type="button" className="admin-btn" onClick={exportCoupons}>
            Export
          </button>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openCreate}>
            + Add New Coupon
          </button>
        </div>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <article key={stat.title} className="rounded-[10px] border border-fb-line px-4 py-4">
            <p className="text-[13px] text-fb-mute">{stat.title}</p>
            <p className="mt-2 text-[26px] leading-none font-bold text-fb-ink">{stat.value}</p>
            <p className="mt-2 text-[11px] text-fb-mute">{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="mt-5 grid gap-2 lg:grid-cols-[1.5fr_repeat(3,0.8fr)_auto]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search coupon code or name..."
          className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Status</option>
          <option value="Active">Active</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Expired">Expired</option>
          <option value="Inactive">Inactive</option>
          <option value="Used">Used</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Discount Types</option>
          <option value="Percentage">Percentage</option>
          <option value="Fixed Amount">Fixed Amount</option>
          <option value="Free Shipping">Free Shipping</option>
        </select>
        <select
          value={customerFilter}
          onChange={(e) => setCustomerFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Customers</option>
          <option value="all-customers">Everyone</option>
          <option value="selected">Selected customers</option>
        </select>
        <button
          type="button"
          className="admin-btn"
          onClick={() => {
            setQuery("");
            setStatusFilter("all");
            setTypeFilter("all");
            setCustomerFilter("all");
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
                <th className="px-4 py-3 font-semibold">Code</th>
                <th className="px-3 py-3 font-semibold">Coupon Name</th>
                <th className="px-3 py-3 font-semibold">Discount</th>
                <th className="px-3 py-3 font-semibold">Type</th>
                <th className="px-3 py-3 font-semibold">Usage</th>
                <th className="px-3 py-3 font-semibold">Customer</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Validity</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((coupon) => {
                const limit = coupon.usageLimit ?? Math.max(coupon.used, 1);
                const percent = Math.min(100, Math.round((coupon.used / limit) * 100));
                return (
                  <tr key={coupon.id} className="border-b border-fb-line last:border-b-0">
                    <td className="px-4 py-3.5 font-bold tracking-wide text-fb-pink">
                      {coupon.code}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-semibold text-fb-ink">{coupon.name}</p>
                      <p className="text-[12px] text-fb-mute">{coupon.description}</p>
                    </td>
                    <td className="px-3 py-3.5 font-semibold">{discountLabel(coupon)}</td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${typeBadge[coupon.type]}`}
                      >
                        {coupon.type}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="text-[12px] text-fb-mute">
                        {coupon.used} / {coupon.usageLimit ?? "∞"}
                      </p>
                      <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-[#f3f4f6]">
                        <div
                          className="h-full rounded-full bg-fb-pink"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      {coupon.eligibility === "Selected Customers" && coupon.customers.length ? (
                        <span className="text-[12px] text-fb-mute">
                          {coupon.customers.map((person) => person.name).join(", ")}
                        </span>
                      ) : (
                        <span className="text-[12px] text-fb-mute">{coupon.eligibility}</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadge[coupon.status]}`}
                      >
                        {coupon.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-[12px] text-fb-mute">
                      {coupon.startDate}
                      <br />
                      {coupon.endDate}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-1 text-[#6b7280]">
                        <button type="button" aria-label="Edit" className="rounded px-1.5 py-1 hover:bg-[#f3f4f6]" onClick={() => openEdit(coupon)}>
                          ✎
                        </button>
                        <button type="button" aria-label="Copy code" className="rounded px-1.5 py-1 hover:bg-[#f3f4f6]" onClick={() => copyCode(coupon.code)}>
                          ⎘
                        </button>
                        <button type="button" aria-label="View" className="rounded px-1.5 py-1 hover:bg-[#f3f4f6]" onClick={() => openView(coupon)}>
                          ◎
                        </button>
                        <button type="button" aria-label="Delete" className="rounded px-1.5 py-1 hover:bg-[#f3f4f6] hover:text-fb-red" onClick={() => deleteCoupon(coupon.id)}>
                          ⌫
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-4 space-y-3 lg:hidden">
        {filtered.map((coupon) => (
          <article key={coupon.id} className="rounded-[10px] border border-fb-line p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-fb-pink">{coupon.code}</p>
                <p className="text-sm font-semibold text-fb-ink">{coupon.name}</p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadge[coupon.status]}`}>
                {coupon.status}
              </span>
            </div>
            <p className="mt-2 text-[13px]">{discountLabel(coupon)}</p>
            <p className="text-[12px] text-fb-mute">
              {coupon.used} / {coupon.usageLimit ?? "∞"} used
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="admin-btn h-9" onClick={() => openEdit(coupon)}>
                Edit
              </button>
              <button type="button" className="admin-btn h-9" onClick={() => openView(coupon)}>
                View
              </button>
            </div>
          </article>
        ))}
      </section>

      {drawer !== "closed" ? (
        <>
          <button
            type="button"
            aria-label="Close coupon form"
            onClick={closeDrawer}
            className="fixed inset-0 z-40 bg-black/20"
          />
          <aside className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[400px] flex-col border-l border-[#f3d7e1] bg-white">
            <div className="flex items-center justify-between border-b border-fb-line px-5 py-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-fb-pink uppercase">
                  Coupon
                </p>
                <h2 className="mt-1 text-lg font-bold text-fb-ink">
                  {drawer === "new"
                    ? "Add New Coupon"
                    : drawer === "edit"
                      ? "Edit Coupon"
                      : "Coupon details"}
                </h2>
              </div>
              <button type="button" onClick={closeDrawer} className="text-fb-mute">
                ✕
              </button>
            </div>

            <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
              <label className="block text-[13px] font-semibold text-fb-ink">
                Coupon Code
                <div className="mt-1.5 flex gap-2">
                  <input
                    value={form.code}
                    disabled={readOnly}
                    onChange={(e) => patch("code", e.target.value.toUpperCase())}
                    className="h-10 flex-1 rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                  />
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => patch("code", generateCouponCode())}
                    className="admin-btn h-10"
                  >
                    Generate
                  </button>
                </div>
              </label>

              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Event name
                <input
                  value={form.name}
                  disabled={readOnly}
                  onChange={(e) => patch("name", e.target.value)}
                  placeholder="Azadi Deal, New Year Deal, Christmas Deal"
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

              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Discount Type
                <select
                  value={form.type}
                  disabled={readOnly}
                  onChange={(e) => patch("type", e.target.value as DiscountType)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line bg-white px-3 font-normal outline-none disabled:bg-[#f9fafb]"
                >
                  <option value="Percentage">Percentage Discount</option>
                  <option value="Fixed Amount">Fixed Amount</option>
                  <option value="Free Shipping">Free Shipping</option>
                </select>
              </label>

              {form.type !== "Free Shipping" ? (
                <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                  Discount Value
                  <div className="relative mt-1.5">
                    <input
                      type="number"
                      value={form.value}
                      disabled={readOnly}
                      onChange={(e) => patch("value", Number(e.target.value))}
                      className="h-10 w-full rounded-lg border border-fb-line px-3 pr-10 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                    />
                    <span className="absolute top-1/2 right-3 -translate-y-1/2 text-[12px] text-fb-mute">
                      {form.type === "Percentage" ? "%" : "PKR"}
                    </span>
                  </div>
                </label>
              ) : null}

              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Applies To
                <select
                  value={form.appliesTo}
                  disabled={readOnly}
                  onChange={(e) => patch("appliesTo", e.target.value as CouponForm["appliesTo"])}
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line bg-white px-3 font-normal outline-none disabled:bg-[#f9fafb]"
                >
                  <option value="All Products">All Products</option>
                  <option value="Selected Products">Selected Products</option>
                </select>
              </label>

              {form.appliesTo === "Selected Products" ? (
                <div className="mt-2 rounded-lg border border-fb-line p-2">
                  <input
                    value={productQuery}
                    disabled={readOnly}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Search products..."
                    className="h-9 w-full rounded-md border border-fb-line px-2 text-[12px] outline-none"
                  />
                  <div className="mt-2 max-h-40 overflow-y-auto">
                    {products
                      .filter((item) =>
                        item.name.toLowerCase().includes(productQuery.trim().toLowerCase()),
                      )
                      .map((item) => {
                        const checked = form.productIds.includes(item.id);
                        return (
                          <label key={item.id} className="flex items-center gap-2 py-1 text-[12px]">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              checked={checked}
                              onChange={() =>
                                patch(
                                  "productIds",
                                  checked
                                    ? form.productIds.filter((id) => id !== item.id)
                                    : [...form.productIds, item.id],
                                )
                              }
                            />
                            <span>{item.name}</span>
                          </label>
                        );
                      })}
                  </div>
                  <p className="mt-1 text-[11px] text-fb-mute">
                    {form.productIds.length} product(s) selected
                  </p>
                </div>
              ) : null}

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

              {form.type === "Percentage" ? (
                <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                  Maximum Discount
                  <input
                    value={form.maxDiscount}
                    disabled={readOnly}
                    onChange={(e) => patch("maxDiscount", e.target.value)}
                    placeholder="PKR"
                    className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                  />
                </label>
              ) : null}

              <p className="mt-4 text-[13px] font-semibold text-fb-ink">Usage Limit</p>
              <div className="mt-2 flex gap-4 text-[13px]">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    disabled={readOnly}
                    checked={form.usageUnlimited}
                    onChange={() => patch("usageUnlimited", true)}
                  />
                  Unlimited
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    disabled={readOnly}
                    checked={!form.usageUnlimited}
                    onChange={() => patch("usageUnlimited", false)}
                  />
                  Limit
                </label>
              </div>
              {!form.usageUnlimited ? (
                <input
                  value={form.usageLimit}
                  disabled={readOnly}
                  onChange={(e) => patch("usageLimit", e.target.value)}
                  className="mt-2 h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
                />
              ) : null}

              <p className="mt-4 text-[13px] font-semibold text-fb-ink">Usage Limit Per Customer</p>
              <div className="mt-2 flex gap-4 text-[13px]">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    disabled={readOnly}
                    checked={form.perCustomerUnlimited}
                    onChange={() => patch("perCustomerUnlimited", true)}
                  />
                  Unlimited
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    disabled={readOnly}
                    checked={!form.perCustomerUnlimited}
                    onChange={() => patch("perCustomerUnlimited", false)}
                  />
                  Limit to
                </label>
              </div>
              {!form.perCustomerUnlimited ? (
                <input
                  value={form.perCustomer}
                  disabled={readOnly}
                  onChange={(e) => patch("perCustomer", e.target.value)}
                  className="mt-2 h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
                />
              ) : null}

              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Customer Eligibility
                <select
                  value={form.eligibility}
                  disabled={readOnly}
                  onChange={(e) =>
                    patch("eligibility", e.target.value as CouponForm["eligibility"])
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line bg-white px-3 font-normal outline-none disabled:bg-[#f9fafb]"
                >
                  <option value="All Customers">All Customers</option>
                  <option value="Selected Customers">Selected Customers</option>
                </select>
              </label>

              {form.eligibility === "Selected Customers" ? (
                <div className="mt-2 rounded-lg border border-fb-line p-2">
                  <input
                    value={customerQuery}
                    disabled={readOnly}
                    onChange={(e) => setCustomerQuery(e.target.value)}
                    placeholder="Search by name, email or phone..."
                    className="h-9 w-full rounded-md border border-fb-line px-2 text-[12px] outline-none"
                  />
                  <div className="mt-2 max-h-40 overflow-y-auto">
                    {customers
                      .filter((item) => {
                        const q = customerQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          item.name.toLowerCase().includes(q) ||
                          item.email.toLowerCase().includes(q) ||
                          item.phone.toLowerCase().includes(q)
                        );
                      })
                      .map((item) => {
                        const checked = form.customerIds.includes(item.id);
                        return (
                          <label key={item.id} className="flex items-start gap-2 py-1 text-[12px]">
                            <input
                              type="checkbox"
                              disabled={readOnly}
                              className="mt-0.5"
                              checked={checked}
                              onChange={() =>
                                patch(
                                  "customerIds",
                                  checked
                                    ? form.customerIds.filter((id) => id !== item.id)
                                    : [...form.customerIds, item.id],
                                )
                              }
                            />
                            <span>
                              <span className="block font-medium">{item.name}</span>
                              <span className="block text-[11px] text-fb-mute">
                                {item.email} {item.phone ? `· ${item.phone}` : ""}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                  </div>
                  <p className="mt-1 text-[11px] text-fb-mute">
                    {form.customerIds.length} customer(s) selected
                  </p>
                </div>
              ) : null}

              <div className="mt-3 grid grid-cols-2 gap-2">
                <label className="text-[13px] font-semibold text-fb-ink">
                  Start Date
                  <input
                    type="date"
                    value={form.startDate}
                    disabled={readOnly}
                    onChange={(e) => patch("startDate", e.target.value)}
                    placeholder="e.g. 14 Aug 2026"
                    className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                  />
                </label>
                <label className="text-[13px] font-semibold text-fb-ink">
                  End Date
                  <input
                    type="date"
                    value={form.endDate}
                    disabled={readOnly}
                    onChange={(e) => patch("endDate", e.target.value)}
                    placeholder="e.g. 14 Sep 2026"
                    className="mt-1.5 h-10 w-full rounded-lg border border-fb-line px-3 font-normal outline-none focus:border-fb-pink disabled:bg-[#f9fafb]"
                  />
                </label>
              </div>

              <div className="mt-4">
                <Toggle
                  checked={form.active}
                  onChange={(v) => {
                    if (readOnly) return;
                    patch("active", v);
                  }}
                  label="Active"
                />
              </div>
            </div>

            <div className="border-t border-fb-line p-4">
              {readOnly ? (
                <button type="button" className="admin-btn w-full" onClick={closeDrawer}>
                  Close
                </button>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="admin-btn" onClick={closeDrawer}>
                    Cancel
                  </button>
                  <button type="button" className="admin-btn" onClick={() => saveCoupon(true)}>
                    Save as Draft
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-primary flex-1"
                    onClick={() => saveCoupon(false)}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Coupon"}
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
