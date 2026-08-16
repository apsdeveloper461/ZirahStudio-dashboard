"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  customerStats,
  PAKISTAN,
  type Customer,
  type CustomerOrderStatus,
  type CustomerStatus,
} from "@/app/data/customers";
import { fetchCustomers, type ShopCustomer } from "@/app/lib/api";
import { buildXlsx, downloadBlob } from "@/app/lib/xlsx";

type Tab = "Overview" | "Orders" | "Coupons" | "Reviews" | "Addresses" | "Activity";

const orderBadge: Record<CustomerOrderStatus, string> = {
  New: "bg-[#fce4ec] text-[#e91e63]",
  Processing: "bg-orange-50 text-orange-700",
  Shipped: "bg-sky-50 text-sky-700",
  Delivered: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-600",
};

const customerBadge: Record<CustomerStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700",
  Inactive: "bg-gray-100 text-gray-600",
  Blocked: "bg-red-50 text-red-600",
};

function statusLabel(status: CustomerStatus) {
  if (status === "Inactive") return "Guest";
  return status;
}

function pkr(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="text-[12px] tracking-tight text-fb-ink" aria-label={`${rating} stars`}>
      {"★".repeat(rating)}
      <span className="text-[#d1d5db]">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

function Avatar({
  src,
  name,
  size = 40,
}: {
  src: string;
  name: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#fce4ec] text-sm font-bold text-fb-pink"
        style={{ width: size, height: size }}
      >
        {name.slice(0, 1)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  );
}

function Donut({
  delivered,
  cancelled,
  pending,
}: {
  delivered: number;
  cancelled: number;
  pending: number;
}) {
  const total = Math.max(delivered + cancelled + pending, 1);
  const d = (delivered / total) * 100;
  const c = (cancelled / total) * 100;
  return (
    <div className="flex items-center gap-4">
      <div
        className="relative h-[110px] w-[110px] shrink-0 rounded-full"
        style={{
          background: `conic-gradient(#16a34a 0 ${d}%, #dc2626 ${d}% ${d + c}%, #f59e0b ${d + c}% 100%)`,
        }}
      >
        <span className="absolute inset-[22px] rounded-full bg-white" />
      </div>
      <ul className="space-y-1.5 text-[12px]">
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-fb-green" />
          Delivered {delivered} ({((delivered / total) * 100).toFixed(0)}%)
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-fb-red" />
          Cancelled {cancelled} ({((cancelled / total) * 100).toFixed(0)}%)
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-fb-orange" />
          Pending {pending} ({((pending / total) * 100).toFixed(0)}%)
        </li>
      </ul>
    </div>
  );
}

const TONES = ["#fce7f3", "#ede9fe", "#ffedd5", "#dcfce7"];

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function mapOrderStatus(status: string): CustomerOrderStatus {
  if (status === "Delivered") return "Delivered";
  if (status === "Cancelled" || status === "Refunded") return "Cancelled";
  if (status === "Shipped" || status === "Out for Delivery") return "Shipped";
  if (status === "Processing") return "Processing";
  return "New";
}

function mapPayment(value: string): Customer["orders"][number]["payment"] {
  if (value === "JazzCash" || value === "EasyPaisa" || value === "Card") return value;
  return "COD";
}

function toCustomer(row: ShopCustomer): Customer {
  const orders = (row.orders || []).map((order) => ({
    id: order.orderNumber || order.id,
    date: formatDate(order.date),
    status: mapOrderStatus(order.status),
    total: order.total,
    payment: mapPayment(order.payment),
    items: order.items || "—",
    coupon: order.coupon || undefined,
  }));
  const reviews = (row.reviews || []).map((review, index) => ({
    product: review.product,
    rating: review.rating,
    date: formatDate(review.date),
    comment: review.comment,
    tone: TONES[index % TONES.length],
  }));
  const pendingReviews = (row.pendingReviews || []).map((item, index) => ({
    product: item.product,
    purchasedOn: formatDate(item.purchasedOn),
    orderId: item.orderId,
    tone: TONES[index % TONES.length],
  }));
  const coupons = orders
    .filter((order) => order.coupon)
    .map((order) => ({
      code: order.coupon as string,
      discount: "Applied",
      date: order.date,
      orderId: order.id,
    }));
  const latest = (row.orders || [])[0];
  const activity: Customer["activity"] = [
    {
      title: row.isGuest ? "Guest checkout" : "Account created",
      detail: row.email,
      date: formatDate(row.createdAt),
    },
    ...orders.slice(0, 8).map((order) => ({
      title: `Order ${order.id}`,
      detail: `${order.status} · ${order.items}`,
      date: order.date,
    })),
    ...reviews.slice(0, 4).map((review) => ({
      title: "Review posted",
      detail: review.product,
      date: review.date,
    })),
  ];
  const address = row.address || latest?.address || "—";
  const city = row.city || latest?.city || "—";

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || "—",
    photo: "",
    status: row.isGuest ? "Inactive" : "Active",
    joined: formatDate(row.createdAt),
    address,
    city,
    postalCode: "—",
    province: "—",
    country: PAKISTAN,
    orders,
    coupons,
    reviews,
    pendingReviews,
    addresses: address !== "—"
      ? [
          {
            label: "Shipping",
            line: address,
            city,
            postalCode: "—",
            province: "—",
            country: PAKISTAN,
          },
        ]
      : [],
    activity,
    categories: row.categories || [],
  };
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tab, setTab] = useState<Tab>("Overview");
  const [orderFilter, setOrderFilter] = useState<"All" | "Delivered" | "Cancelled" | "Pending">("All");
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    function load() {
      fetchCustomers()
        .then((body) => {
          if (cancelled) return;
          const mapped = (body.items || []).map(toCustomer);
          setCustomers((current) => {
            const blocked = new Set(
              current.filter((item) => item.status === "Blocked").map((item) => item.id),
            );
            const notes = new Map(
              current
                .filter((item) => item.note)
                .map((item) => [item.id, item.note as string]),
            );
            return mapped.map((item) => ({
              ...item,
              status: blocked.has(item.id) ? "Blocked" : item.status,
              note: notes.get(item.id),
            }));
          });
          setSelectedId((current) =>
            current && mapped.some((item) => item.id === current)
              ? current
              : mapped[0]?.id || "",
          );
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

  const filtered = useMemo(() => {
    return customers.filter((customer) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        customer.name.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.phone.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === "all" || customer.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [customers, query, statusFilter]);

  const selected = customers.find((c) => c.id === selectedId) ?? filtered[0];
  const stats = selected ? customerStats(selected) : null;

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function updateCustomer(id: string, patch: Partial<Customer>) {
    setCustomers((current) =>
      current.map((customer) =>
        customer.id === id ? { ...customer, ...patch } : customer,
      ),
    );
  }

  function saveNote() {
    if (!selected) return;
    updateCustomer(selected.id, { note: note.trim() || selected.note });
    setNoteOpen(false);
    setNote("");
    showToast("Note saved");
  }

  function toggleBlock() {
    if (!selected) return;
    const status = selected.status === "Blocked" ? "Active" : "Blocked";
    updateCustomer(selected.id, { status });
    showToast(status === "Blocked" ? "Customer blocked" : "Customer unblocked");
  }

  function exportCustomers() {
    if (!filtered.length) {
      showToast("No customers to export");
      return;
    }
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Type",
      "Joined",
      "City",
      "Address",
      "Orders",
      "Spent (PKR)",
      "Reviews",
      "Note",
    ];
    const rows = filtered.map((customer) => {
      const stats = customerStats(customer);
      return [
        customer.name,
        customer.email,
        customer.phone,
        statusLabel(customer.status),
        customer.joined,
        customer.city,
        customer.address,
        String(stats.totalOrders),
        String(stats.spent),
        String(stats.reviews),
        customer.note || "",
      ];
    });
    const blob = buildXlsx([
      {
        name: "Customers",
        widths: [22, 28, 16, 12, 14, 16, 32, 10, 14, 10, 24],
        rows: [headers, ...rows],
      },
    ]);
    downloadBlob(blob, "femalebazaar-customers.xlsx");
    showToast(`${filtered.length} customer${filtered.length === 1 ? "" : "s"} exported`);
  }

  const visibleOrders = selected
    ? selected.orders.filter((order) => {
        if (orderFilter === "All") return true;
        if (orderFilter === "Pending") {
          return order.status !== "Delivered" && order.status !== "Cancelled";
        }
        return order.status === orderFilter;
      })
    : [];

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Customers
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Customers</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="admin-btn" onClick={exportCustomers}>
            Export
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[300px_1fr]">
        <aside className="overflow-hidden rounded-[10px] border border-fb-line">
          <div className="space-y-2 border-b border-fb-line p-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer..."
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
            >
              <option value="all">All customers</option>
              <option value="Active">Registered</option>
              <option value="Inactive">Guest</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
          <ul className="scrollbar-thin max-h-[720px] overflow-y-auto">
            {loading ? (
              <li className="px-3 py-8 text-center text-[13px] text-fb-mute">
                Loading customers...
              </li>
            ) : filtered.length ? (
              filtered.map((customer) => {
              const count = customer.orders.length;
              const active = selected?.id === customer.id;
              return (
                <li key={customer.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(customer.id);
                      setTab("Overview");
                      setOrderFilter("All");
                    }}
                    className={`flex w-full items-start gap-3 px-3 py-3 text-left ${
                      active ? "bg-[#fef2f4]" : "hover:bg-[#fafafa]"
                    }`}
                  >
                    <Avatar src={customer.photo} name={customer.name} size={42} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-[13px] font-semibold text-fb-ink">
                          {customer.name}
                        </p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${customerBadge[customer.status]}`}
                        >
                          {statusLabel(customer.status)}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-fb-mute">
                        {customer.email}
                      </p>
                      <p className="text-[11px] text-fb-mute">{customer.phone}</p>
                      <p className="mt-0.5 text-[11px] font-medium text-fb-pink">
                        {count} Orders
                      </p>
                    </div>
                  </button>
                </li>
              );
              })
            ) : (
              <li className="px-3 py-8 text-center text-[13px] text-fb-mute">
                No customers yet.
              </li>
            )}
          </ul>
          <p className="border-t border-fb-line px-3 py-2 text-[11px] text-fb-mute">
            Showing {filtered.length} of {customers.length} customers
          </p>
        </aside>

        {selected && stats ? (
          <section className="min-w-0 rounded-[10px] border border-fb-line">
            <div className="border-b border-fb-line p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <Avatar src={selected.photo} name={selected.name} size={84} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-fb-ink">{selected.name}</h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${customerBadge[selected.status]}`}
                    >
                      {statusLabel(selected.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-fb-mute">
                    {selected.status === "Inactive" ? "Guest" : "Member"} since {selected.joined}
                  </p>
                  <div className="mt-3 grid gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-2">
                    <p>
                      <span className="text-fb-mute">Email: </span>
                      {selected.email}
                    </p>
                    <p>
                      <span className="text-fb-mute">Phone: </span>
                      {selected.phone}
                    </p>
                    <p className="sm:col-span-2">
                      <span className="text-fb-mute">Address: </span>
                      {selected.address}, {selected.city}
                    </p>
                    <p>
                      <span className="text-fb-mute">Postal code: </span>
                      {selected.postalCode}
                    </p>
                    <p>
                      <span className="text-fb-mute">Province: </span>
                      {selected.province}
                    </p>
                    <p>
                      <span className="text-fb-mute">Country: </span>
                      {selected.country}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
                {[
                  { label: "Total Orders", value: String(stats.totalOrders) },
                  { label: "Total Spent", value: pkr(stats.spent) },
                  { label: "Delivered", value: String(stats.delivered) },
                  { label: "Cancelled", value: String(stats.cancelled) },
                  { label: "Pending", value: String(stats.pending) },
                  { label: "Coupons Used", value: String(stats.coupons) },
                  { label: "Reviews Given", value: String(stats.reviews) },
                  { label: "Reviews Pending", value: String(stats.pendingReviews) },
                ].map((card) => (
                  <article
                    key={card.label}
                    className="rounded-lg border border-fb-line px-3 py-2.5"
                  >
                    <p className="text-[10px] font-medium text-fb-mute">{card.label}</p>
                    <p className="mt-1 text-[15px] font-bold text-fb-ink">{card.value}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="flex gap-1 overflow-x-auto border-b border-fb-line px-3">
              {(
                [
                  "Overview",
                  "Orders",
                  "Coupons",
                  "Reviews",
                  "Addresses",
                  "Activity",
                ] as Tab[]
              ).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={`shrink-0 border-b-2 px-3 py-3 text-[13px] font-medium ${
                    tab === item
                      ? "border-fb-pink text-fb-pink"
                      : "border-transparent text-fb-mute hover:text-fb-ink"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="p-5">
              {tab === "Overview" ? (
                <div className="grid gap-4 xl:grid-cols-2">
                  <article className="rounded-[10px] border border-fb-line p-4">
                    <h3 className="text-sm font-semibold text-fb-ink">Order summary</h3>
                    <div className="mt-4">
                      <Donut
                        delivered={stats.delivered}
                        cancelled={stats.cancelled}
                        pending={stats.pending}
                      />
                    </div>
                  </article>
                  <article className="rounded-[10px] border border-fb-line p-4">
                    <h3 className="text-sm font-semibold text-fb-ink">
                      Top categories purchased
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {selected.categories.map((cat) => (
                        <li key={cat.name} className="flex items-center justify-between text-[13px]">
                          <span>{cat.name}</span>
                          <span className="rounded-full bg-[#fce4ec] px-2 py-0.5 text-[11px] font-semibold text-fb-pink">
                            {cat.count} items
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                  <article className="rounded-[10px] border border-fb-line p-4 xl:col-span-2">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-fb-ink">Recent orders</h3>
                      <button
                        type="button"
                        className="text-xs font-semibold text-fb-pink"
                        onClick={() => setTab("Orders")}
                      >
                        View all
                      </button>
                    </div>
                    <OrdersTable orders={selected.orders.slice(0, 5)} />
                  </article>
                  <article className="rounded-[10px] border border-fb-line p-4">
                    <h3 className="text-sm font-semibold text-fb-ink">Coupons used</h3>
                    {selected.coupons.length ? (
                      <CouponsTable coupons={selected.coupons} />
                    ) : (
                      <p className="mt-3 text-[13px] text-fb-mute">No coupon used yet.</p>
                    )}
                  </article>
                  <article className="rounded-[10px] border border-fb-line p-4">
                    <h3 className="text-sm font-semibold text-fb-ink">Reviews given</h3>
                    <ReviewsList reviews={selected.reviews.slice(0, 4)} />
                  </article>
                  <article className="rounded-[10px] border border-fb-line p-4 xl:col-span-2">
                    <h3 className="text-sm font-semibold text-fb-ink">Reviews pending</h3>
                    <PendingList items={selected.pendingReviews} />
                  </article>
                </div>
              ) : null}

              {tab === "Orders" ? (
                <div>
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {(["All", "Delivered", "Cancelled", "Pending"] as const).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setOrderFilter(item)}
                        className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${
                          orderFilter === item
                            ? "bg-fb-pink text-white"
                            : "bg-[#f3f4f6] text-fb-mute"
                        }`}
                      >
                        {item}
                        <span className="ml-1 opacity-80">
                          {item === "All"
                            ? stats.totalOrders
                            : item === "Delivered"
                              ? stats.delivered
                              : item === "Cancelled"
                                ? stats.cancelled
                                : stats.pending}
                        </span>
                      </button>
                    ))}
                  </div>
                  <OrdersTable orders={visibleOrders} />
                </div>
              ) : null}

              {tab === "Coupons" ? (
                selected.coupons.length ? (
                  <CouponsTable coupons={selected.coupons} />
                ) : (
                  <p className="text-[13px] text-fb-mute">
                    This customer has not used any coupon code.
                  </p>
                )
              ) : null}

              {tab === "Reviews" ? (
                <div className="grid gap-4 xl:grid-cols-2">
                  <article className="rounded-[10px] border border-fb-line p-4">
                    <h3 className="text-sm font-semibold text-fb-ink">
                      Reviews given ({selected.reviews.length})
                    </h3>
                    <ReviewsList reviews={selected.reviews} />
                  </article>
                  <article className="rounded-[10px] border border-fb-line p-4">
                    <h3 className="text-sm font-semibold text-fb-ink">
                      Reviews pending ({selected.pendingReviews.length})
                    </h3>
                    <PendingList items={selected.pendingReviews} />
                  </article>
                </div>
              ) : null}

              {tab === "Addresses" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {selected.addresses.map((address) => (
                    <article
                      key={address.label}
                      className="rounded-[10px] border border-fb-line p-4"
                    >
                      <p className="text-[12px] font-bold tracking-wide text-fb-pink uppercase">
                        {address.label}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-fb-ink">
                        {selected.name}
                      </p>
                      <p className="mt-1 text-[13px] text-fb-charcoal">
                        {address.line}
                      </p>
                      <p className="text-[13px] text-fb-charcoal">
                        {address.city}, {address.province}
                      </p>
                      <p className="mt-2 text-[13px]">
                        <span className="text-fb-mute">Postal code: </span>
                        {address.postalCode}
                      </p>
                      <p className="text-[13px]">
                        <span className="text-fb-mute">Country: </span>
                        {address.country}
                      </p>
                    </article>
                  ))}
                </div>
              ) : null}

              {tab === "Activity" ? (
                <ol className="space-y-3">
                  {selected.activity.map((item) => (
                    <li key={`${item.title}-${item.date}`} className="flex gap-3">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-fb-pink" />
                      <div>
                        <p className="text-sm font-semibold text-fb-ink">{item.title}</p>
                        <p className="text-[13px] text-fb-mute">{item.detail}</p>
                        <p className="text-[11px] text-fb-mute">{item.date}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : null}

              {selected.note ? (
                <p className="mt-4 rounded-lg bg-[#fef2f4] px-3 py-2 text-[13px] text-fb-charcoal">
                  Note: {selected.note}
                </p>
              ) : null}

              {noteOpen ? (
                <div className="mt-4 rounded-lg border border-fb-line p-3">
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Write a note for this customer..."
                    className="h-20 w-full rounded-lg border border-fb-line p-2 text-[13px] outline-none focus:border-fb-pink"
                  />
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="admin-btn admin-btn-primary" onClick={saveNote}>
                      Save note
                    </button>
                    <button type="button" className="admin-btn" onClick={() => setNoteOpen(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" className="admin-btn" onClick={() => setTab("Orders")}>
                  View all orders
                </button>
                <button type="button" className="admin-btn" onClick={() => setNoteOpen(true)}>
                  Add note
                </button>
                <a href={`mailto:${selected.email}`} className="admin-btn">
                  Send email
                </a>
                <button
                  type="button"
                  className="admin-btn border-fb-red text-fb-red"
                  onClick={toggleBlock}
                >
                  {selected.status === "Blocked" ? "Unblock customer" : "Block customer"}
                </button>
              </div>
            </div>
          </section>
        ) : (
          <p className="text-[13px] text-fb-mute">No customer found.</p>
        )}
      </div>

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-fb-ink px-4 py-2 text-[13px] font-medium text-white">
          {toast}
        </div>
      ) : null}
    </main>
  );
}

function OrdersTable({
  orders,
}: {
  orders: Customer["orders"];
}) {
  if (!orders.length) {
    return <p className="text-[13px] text-fb-mute">No orders in this list.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead className="text-[11px] tracking-wide text-fb-mute uppercase">
          <tr>
            <th className="pb-2 font-semibold">Order ID</th>
            <th className="pb-2 font-semibold">Date</th>
            <th className="pb-2 font-semibold">Items</th>
            <th className="pb-2 font-semibold">Status</th>
            <th className="pb-2 font-semibold">Total</th>
            <th className="pb-2 font-semibold">Payment</th>
            <th className="pb-2 font-semibold">Coupon</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-fb-line">
              <td className="py-2.5 font-semibold text-fb-ink">#{order.id}</td>
              <td className="py-2.5 text-fb-mute">{order.date}</td>
              <td className="py-2.5 text-fb-charcoal">{order.items}</td>
              <td className="py-2.5">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${orderBadge[order.status]}`}
                >
                  {order.status}
                </span>
              </td>
              <td className="py-2.5 font-semibold">{pkr(order.total)}</td>
              <td className="py-2.5 text-fb-mute">{order.payment}</td>
              <td className="py-2.5 text-fb-mute">{order.coupon ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CouponsTable({ coupons }: { coupons: Customer["coupons"] }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[420px] text-left text-[13px]">
        <thead className="text-[11px] tracking-wide text-fb-mute uppercase">
          <tr>
            <th className="pb-2 font-semibold">Code</th>
            <th className="pb-2 font-semibold">Discount</th>
            <th className="pb-2 font-semibold">Date</th>
            <th className="pb-2 font-semibold">Order</th>
          </tr>
        </thead>
        <tbody>
          {coupons.map((coupon) => (
            <tr key={`${coupon.code}-${coupon.orderId}`} className="border-t border-fb-line">
              <td className="py-2.5 font-semibold text-fb-pink">{coupon.code}</td>
              <td className="py-2.5">{coupon.discount}</td>
              <td className="py-2.5 text-fb-mute">{coupon.date}</td>
              <td className="py-2.5">#{coupon.orderId}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReviewsList({ reviews }: { reviews: Customer["reviews"] }) {
  if (!reviews.length) {
    return <p className="mt-3 text-[13px] text-fb-mute">No reviews given yet.</p>;
  }
  return (
    <ul className="mt-3 space-y-3">
      {reviews.map((review) => (
        <li key={`${review.product}-${review.date}`} className="flex gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
            style={{ backgroundColor: review.tone }}
          >
            {review.product.slice(0, 1)}
          </span>
          <div>
            <p className="text-[13px] font-semibold text-fb-ink">{review.product}</p>
            <Stars rating={review.rating} />
            <p className="text-[12px] text-fb-mute">{review.comment}</p>
            <p className="text-[11px] text-fb-mute">{review.date}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function PendingList({ items }: { items: Customer["pendingReviews"] }) {
  if (!items.length) {
    return <p className="mt-3 text-[13px] text-fb-mute">No pending reviews.</p>;
  }
  return (
    <ul className="mt-3 space-y-3">
      {items.map((item) => (
        <li key={`${item.product}-${item.orderId}`} className="flex gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
            style={{ backgroundColor: item.tone }}
          >
            {item.product.slice(0, 1)}
          </span>
          <div>
            <p className="text-[13px] font-semibold text-fb-ink">{item.product}</p>
            <p className="text-[12px] text-fb-mute">
              Purchased {item.purchasedOn} · #{item.orderId}
            </p>
            <p className="text-[11px] font-medium text-fb-orange">Review pending</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
