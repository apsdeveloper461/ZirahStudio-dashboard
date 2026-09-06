"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  COURIERS,
  itemsCount,
  orderSubtotal,
  orderTotal,
  STATUS_TABS,
  TRACK_STEPS,
  type Order,
  type OrderStatus,
  type PaymentMethod,
  type StatusTab,
} from "@/app/data/orders";
import {
  categoryTone,
  deleteAdminOrder,
  fetchAdminOrders,
  updateAdminOrder,
  verifyAdminOrder,
  type AdminOrder,
} from "@/app/lib/api";
import { buildXlsx, downloadBlob } from "@/app/lib/xlsx";

const statusBadge: Record<OrderStatus, string> = {
  New: "bg-[#fce4ec] text-[#e91e63]",
  Processing: "bg-orange-50 text-orange-700",
  Shipped: "bg-sky-50 text-sky-700",
  "Out for Delivery": "bg-violet-50 text-violet-700",
  Delivered: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-600",
  Refunded: "bg-gray-100 text-gray-600",
};

const statMeta = [
  { key: "all" as const, title: "Total Orders", dot: "#e91e63" },
  { key: "New" as const, title: "New Orders", dot: "#e91e63" },
  { key: "Processing" as const, title: "Processing", dot: "#f59e0b" },
  { key: "Shipped" as const, title: "Shipped", dot: "#3b82f6" },
  { key: "Delivered" as const, title: "Delivered", dot: "#16a34a" },
  { key: "Cancelled" as const, title: "Cancelled", dot: "#dc2626" },
];

function pkr(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

function asHref(url: string) {
  const text = url.trim();
  if (!text) return "";
  return /^https?:\/\//i.test(text) ? text : `https://${text}`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function printDocument(title: string, body: string) {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("title", title);
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.srcdoc = `<!doctype html>
<html>
  <head>
    <title>${escapeHtml(title)}</title>
    <style>
      body { font-family: Arial, sans-serif; color: #111827; margin: 28px; }
      h1 { font-size: 20px; margin: 0; }
      .muted { color: #6b7280; font-size: 12px; }
      table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
      th, td { text-align: left; padding: 8px 6px; border-bottom: 1px solid #e5e7eb; }
      .box { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; margin-top: 12px; }
      .row { display: flex; justify-content: space-between; margin: 4px 0; }
      .total { font-weight: 700; font-size: 16px; }
      .brand { color: #e91e63; font-weight: 700; letter-spacing: 0.08em; font-size: 11px; }
      @media print { body { margin: 12px; } }
    </style>
  </head>
  <body>${body}</body>
</html>`;
  document.body.appendChild(iframe);
  iframe.onload = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    window.setTimeout(() => iframe.remove(), 1500);
  };
}

function invoiceHtml(order: Order) {
  const rows = order.items
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.name)}<br><span class="muted">${escapeHtml(item.size)} · ${escapeHtml(item.color)} · ${escapeHtml(item.sku)}</span></td>
        <td>${item.qty}</td>
        <td>${pkr(item.price)}</td>
        <td>${pkr(item.price * item.qty)}</td>
      </tr>`,
    )
    .join("");
  return `
    <p class="brand">FEMALEBAZAAR</p>
    <h1>Invoice</h1>
    <p class="muted">Order #${escapeHtml(order.id)} · ${escapeHtml(order.date)}, ${escapeHtml(order.time)}</p>
    <div class="box">
      <strong>Bill / Ship To</strong>
      <p>${escapeHtml(order.customer)}<br>${escapeHtml(order.phone)}<br>${escapeHtml(order.email)}<br>${escapeHtml(order.address)}, ${escapeHtml(order.city)}</p>
    </div>
    <table>
      <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="box">
      <div class="row"><span>Subtotal</span><span>${pkr(orderSubtotal(order))}</span></div>
      <div class="row"><span>Shipping</span><span>${pkr(order.shipping)}</span></div>
      <div class="row"><span>Discount</span><span>- ${pkr(order.discount)}</span></div>
      <div class="row total"><span>Total</span><span>${pkr(orderTotal(order))}</span></div>
      <p class="muted">Payment: ${escapeHtml(order.payment)}</p>
    </div>
  `;
}

function slipHtml(order: Order) {
  const rows = order.items
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.name)} (${escapeHtml(item.size)}, ${escapeHtml(item.color)})</td><td>${item.qty}</td></tr>`,
    )
    .join("");
  return `
    <p class="brand">FEMALEBAZAAR</p>
    <h1>Packing / Courier Slip</h1>
    <p class="muted">Order #${escapeHtml(order.id)}</p>
    <div class="box">
      <strong>Deliver To</strong>
      <p>${escapeHtml(order.customer)}<br>${escapeHtml(order.phone)}<br>${escapeHtml(order.address)}, ${escapeHtml(order.city)}</p>
      ${order.note ? `<p class="muted">Note: ${escapeHtml(order.note)}</p>` : ""}
    </div>
    <table>
      <thead><tr><th>Item</th><th>Qty</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="box">
      <div class="row"><span>Courier</span><span>${escapeHtml(order.courier || "—")}</span></div>
      <div class="row"><span>Tracking</span><span>${escapeHtml(order.trackingNumber || "—")}</span></div>
      <div class="row"><span>Payment</span><span>${escapeHtml(order.payment)} · ${pkr(orderTotal(order))}</span></div>
    </div>
  `;
}

function ordersListHtml(orders: Order[]) {
  const rows = orders
    .map(
      (order) => `<tr>
        <td>${escapeHtml(order.id)}</td>
        <td>${escapeHtml(order.date)} ${escapeHtml(order.time)}</td>
        <td>${escapeHtml(order.customer)}<br><span class="muted">${escapeHtml(order.phone)}</span></td>
        <td>${escapeHtml(order.city)}</td>
        <td>${escapeHtml(order.status)}</td>
        <td>${escapeHtml(order.payment)}</td>
        <td>${itemsCount(order)}</td>
        <td>${pkr(orderTotal(order))}</td>
      </tr>`,
    )
    .join("");
  const total = orders.reduce((sum, order) => sum + orderTotal(order), 0);
  return `
    <p class="brand">FEMALEBAZAAR</p>
    <h1>Orders</h1>
    <p class="muted">${orders.length} order${orders.length === 1 ? "" : "s"}</p>
    <table>
      <thead>
        <tr>
          <th>Order</th><th>Date</th><th>Customer</th><th>City</th>
          <th>Status</th><th>Payment</th><th>Items</th><th>Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="box">
      <div class="row total"><span>Grand Total</span><span>${pkr(total)}</span></div>
    </div>
  `;
}

function IconEye() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function IconPrint() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M7 8V4h10v4M7 16H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <rect x="7" y="14" width="10" height="6" rx="1" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function IconMore() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="12" cy="5" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="12" cy="19" r="2" />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function IconClose() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function remainingLabel(verifyBy?: string, now = Date.now()) {
  if (!verifyBy) return "";
  const ms = new Date(verifyBy).getTime() - now;
  if (ms <= 0) return "Overdue";
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  return `${minutes} min left`;
}

function mapAdminOrder(row: AdminOrder): Order {
  const created = new Date(row.createdAt);
  const payment: PaymentMethod =
    row.paymentMethod === "Bank Transfer" ? "Bank Transfer" : "COD";
  return {
    id: row.orderNumber,
    rowId: row.id,
    customer: row.customerName,
    phone: row.phone,
    email: row.email,
    address: row.address,
    city: row.city,
    date: created.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: created.toLocaleTimeString("en-GB", {
      hour: "numeric",
      minute: "2-digit",
    }),
    createdAt: row.createdAt,
    payment,
    paymentStatus: row.paymentStatus,
    paymentVerified: row.paymentVerified,
    screenshotUrl: row.screenshotUrl,
    payerName: row.payerName,
    transactionId: row.transactionId,
    verifyBy: row.verifyBy || undefined,
    verifiedAt: row.verifiedAt || undefined,
    status: (row.status as OrderStatus) || "New",
    items: (row.items || []).map((item) => ({
      id: item.id,
      name: item.name,
      size: item.size,
      color: item.color,
      sku: "",
      price: item.price,
      qty: item.qty,
      tone: categoryTone(item.name),
      image: item.image,
      dropshipUrl: item.dropshipUrl || "",
    })),
    shipping: row.shipping,
    discount: row.discount,
    note: row.note || undefined,
    trackingNumber: row.trackingNumber || undefined,
    courier: row.courier || undefined,
    profit: Number(row.profit || 0),
  };
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<StatusTab>("All");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [nextStatus, setNextStatus] = useState<OrderStatus>("Processing");
  const [now, setNow] = useState(Date.now());
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);
  const [profitInput, setProfitInput] = useState("");
  const [savingProfit, setSavingProfit] = useState(false);

  const selected = orders.find((order) => order.id === selectedId) ?? null;

  useEffect(() => {
    fetchAdminOrders()
      .then(({ items }) => {
        const mapped = items.map(mapAdminOrder);
        setOrders(mapped);
      })
      .catch((error) => {
        setToast(error instanceof Error ? error.message : "Could not load orders");
      });
  }, []);

  useEffect(() => {
    if (!menuId) return;
    function onPointerDown(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-order-menu]")) return;
      setMenuId(null);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuId(null);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuId]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const currentIndex = TRACK_STEPS.indexOf(
      selected.status as (typeof TRACK_STEPS)[number],
    );
    const fallback =
      currentIndex >= 0 && currentIndex < TRACK_STEPS.length - 1
        ? TRACK_STEPS[currentIndex + 1]
        : selected.status;
    setNextStatus(fallback);
  }, [selected?.id, selected?.status]);

  useEffect(() => {
    if (!selected) return;
    setProfitInput(selected.profit ? String(selected.profit) : "");
  }, [selected?.id, selected?.profit]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const counts = useMemo(() => {
    const byStatus = (status: OrderStatus) =>
      orders.filter((order) => order.status === status).length;
    return {
      All: orders.length,
      New: byStatus("New"),
      Processing: byStatus("Processing"),
      Shipped: byStatus("Shipped"),
      Delivered: byStatus("Delivered"),
      Cancelled: byStatus("Cancelled"),
      Refunded: byStatus("Refunded"),
    };
  }, [orders]);

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q);
      const matchTab =
        tab === "All" ||
        (tab === "Shipped" &&
          (order.status === "Shipped" || order.status === "Out for Delivery")) ||
        order.status === tab;
      const matchStatus =
        statusFilter === "all" || order.status === statusFilter;
      const matchPayment =
        paymentFilter === "all" || order.payment === paymentFilter;
      const created = order.createdAt ? new Date(order.createdAt) : null;
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      const sameDay = (a: Date, b: Date) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();
      const matchDate =
        dateFilter === "all" ||
        (dateFilter === "today" && created && sameDay(created, today)) ||
        (dateFilter === "yesterday" && created && sameDay(created, yesterday));
      return matchQuery && matchTab && matchStatus && matchPayment && matchDate;
    });
  }, [orders, query, tab, statusFilter, paymentFilter, dateFilter]);

  function updateOrder(id: string, patch: Partial<Order>) {
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, ...patch } : order)),
    );
  }

  async function changeStatus(order: Order, status: OrderStatus) {
    updateOrder(order.id, {
      status,
      profit: Number(profitInput) || order.profit || 0,
    });
    setToast(`Order #${order.id} → ${status}`);
    setMenuId(null);
    if (order.rowId) {
      try {
        await updateAdminOrder(order.rowId, {
          status,
          profit: Number(profitInput) || order.profit || 0,
        });
      } catch (error) {
        setToast(error instanceof Error ? error.message : "Could not update status");
      }
    }
  }

  async function saveTracking(order: Order) {
    if (order.rowId) {
      try {
        await updateAdminOrder(order.rowId, {
          trackingNumber: order.trackingNumber || "",
          courier: order.courier || "",
        });
      } catch (error) {
        setToast(error instanceof Error ? error.message : "Could not save tracking");
        return;
      }
    }
    setToast(`Tracking saved for #${order.id}`);
  }

  async function saveProfit(order: Order) {
    const amount = Number(profitInput) || 0;
    updateOrder(order.id, { profit: amount });
    if (!order.rowId) {
      setToast("Profit saved locally");
      return;
    }
    setSavingProfit(true);
    try {
      const { item } = await updateAdminOrder(order.rowId, { profit: amount });
      updateOrder(order.id, { profit: item.profit ?? amount });
      setToast(
        order.status === "Delivered"
          ? "Profit saved and counted"
          : "Profit saved. It will count when status is Delivered.",
      );
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Could not save profit");
    } finally {
      setSavingProfit(false);
    }
  }

  async function copyText(value: string, label: string) {
    const text = value.trim();
    if (!text) {
      setToast(`No ${label.toLowerCase()} to copy`);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setToast(`${label} copied`);
    } catch {
      setToast("Could not copy");
    }
  }

  function exportOrders() {
    if (!filtered.length) {
      setToast("No orders to export");
      return;
    }
    const headers = [
      "Order ID",
      "Date",
      "Time",
      "Customer",
      "Phone",
      "Email",
      "City",
      "Address",
      "Status",
      "Payment",
      "Payment Status",
      "Items",
      "Subtotal",
      "Shipping",
      "Discount",
      "Total",
      "Courier",
      "Tracking",
      "Note",
    ];
    const rows = filtered.map((order) => [
      order.id,
      order.date,
      order.time,
      order.customer,
      order.phone,
      order.email,
      order.city,
      order.address,
      order.status,
      order.payment,
      order.paymentStatus || "",
      order.items
        .map((item) => `${item.name} x${item.qty}`)
        .join("; "),
      String(orderSubtotal(order)),
      String(order.shipping),
      String(order.discount),
      String(orderTotal(order)),
      order.courier || "",
      order.trackingNumber || "",
      order.note || "",
    ]);
    const blob = buildXlsx([
      {
        name: "Orders",
        widths: [16, 14, 10, 22, 16, 24, 14, 28, 14, 16, 16, 36, 12, 12, 12, 12, 16, 18, 24],
        rows: [headers, ...rows],
      },
    ]);
    downloadBlob(blob, "femalebazaar-orders.xlsx");
    setToast(`${filtered.length} order${filtered.length === 1 ? "" : "s"} exported`);
  }

  function printOrders() {
    if (selected) {
      printDocument(`Invoice ${selected.id}`, invoiceHtml(selected));
      return;
    }
    if (!filtered.length) {
      setToast("No orders to print");
      return;
    }
    printDocument("Orders", ordersListHtml(filtered));
  }

  function startEdit(order: Order) {
    setSelectedId(order.id);
    setDraft({ ...order, items: order.items.map((item) => ({ ...item })) });
    setEditing(true);
    setMenuId(null);
  }

  function patchDraft(patch: Partial<Order>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  }

  async function saveEdit() {
    if (!draft?.rowId) return;
    setSaving(true);
    try {
      const { item } = await updateAdminOrder(draft.rowId, {
        customerName: draft.customer,
        email: draft.email,
        phone: draft.phone,
        address: draft.address,
        city: draft.city,
        note: draft.note || "",
        paymentMethod: draft.payment,
        shipping: draft.shipping,
        discount: draft.discount,
        trackingNumber: draft.trackingNumber || "",
        courier: draft.courier || "",
        items: draft.items.map((item) => ({
          id: item.id,
          name: item.name,
          size: item.size,
          color: item.color,
          price: item.price,
          qty: item.qty,
        })),
      });
      const mapped = mapAdminOrder(item);
      setOrders((current) =>
        current.map((order) => (order.id === mapped.id ? mapped : order)),
      );
      setDraft(mapped);
      setEditing(false);
      setToast(`Order #${mapped.id} updated`);
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Could not update order");
    } finally {
      setSaving(false);
    }
  }

  async function removeOrder(order: Order) {
    if (!window.confirm(`Delete order #${order.id}? This cannot be undone.`)) return;
    setMenuId(null);
    try {
      if (order.rowId) await deleteAdminOrder(order.rowId);
      setOrders((current) => current.filter((item) => item.id !== order.id));
      if (selectedId === order.id) {
        setSelectedId(null);
        setEditing(false);
        setDraft(null);
      }
      setToast(`Order #${order.id} deleted`);
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Could not delete order");
    }
  }

  async function verifyPayment(order: Order) {
    if (!order.rowId) return;
    try {
      const { item } = await verifyAdminOrder(order.rowId);
      updateOrder(order.id, {
        paymentVerified: item.paymentVerified,
        paymentStatus: item.paymentStatus,
        verifiedAt: item.verifiedAt || undefined,
      });
      setToast(`Payment verified for #${order.id}`);
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Could not verify payment");
    }
  }

  return (
    <main className="relative bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Orders
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Orders</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="admin-btn" onClick={exportOrders}>
            Export
          </button>
          <button type="button" className="admin-btn" onClick={printOrders}>
            Print
          </button>
        </div>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-6">
        {statMeta.map((stat) => {
          const value =
            stat.key === "all"
              ? counts.All
              : counts[stat.key as Exclude<StatusTab, "All">];
          const highlight = stat.key === "New";
          return (
            <button
              key={stat.title}
              type="button"
              onClick={() => setTab(stat.key === "all" ? "All" : stat.key)}
              className={`rounded-[10px] border px-4 py-4 text-left ${
                highlight
                  ? "border-[#f3c1d4] bg-[#fef2f4]"
                  : "border-fb-line bg-white"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: stat.dot }}
                />
                <span className="text-[12px] font-medium text-fb-mute">
                  {stat.title}
                </span>
              </div>
              <p className="mt-3 text-[26px] leading-none font-bold text-fb-ink">
                {value}
              </p>
            </button>
          );
        })}
      </section>

      <section className="mt-5">
        <div className="flex gap-1 overflow-x-auto border-b border-fb-line pb-px">
          {STATUS_TABS.map((item) => (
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
              <span className="ml-1.5 text-[11px] text-fb-mute">
                {counts[item]}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-2 lg:grid-cols-[1.6fr_repeat(3,0.8fr)]">
          <label className="relative block">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fb-mute">
              ⌕
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Order ID, Customer, or Phone"
              className="h-10 w-full rounded-lg border border-fb-line bg-white pr-3 pl-9 text-[13px] outline-none focus:border-fb-pink"
            />
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] text-fb-charcoal outline-none"
          >
            <option value="all">All Status</option>
            {STATUS_TABS.filter((item) => item !== "All").map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
            <option value="Out for Delivery">Out for Delivery</option>
          </select>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] text-fb-charcoal outline-none"
          >
            <option value="all">All Payment</option>
            {(["COD", "Bank Transfer"] as PaymentMethod[]).map(
              (method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ),
            )}
          </select>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] text-fb-charcoal outline-none"
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
          </select>
        </div>
      </section>

      <section className="mt-5 hidden rounded-[10px] border border-fb-line lg:block">
        <div>
          <table className="w-full min-w-[980px] text-left text-[13px]">
            <thead className="border-b border-fb-line text-[11px] tracking-wide text-fb-mute uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  <input type="checkbox" className="accent-fb-pink" />
                </th>
                <th className="px-3 py-3 font-semibold">Order ID</th>
                <th className="px-3 py-3 font-semibold">Customer</th>
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Total</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const active = selectedId === order.id;
                return (
                  <tr
                    key={order.id}
                    onClick={() => {
                      setSelectedId(order.id);
                      setEditing(false);
                      setDraft(null);
                    }}
                    className={`cursor-pointer border-b border-fb-line last:border-b-0 ${
                      active ? "bg-[#fef2f4]" : "hover:bg-[#fafafa]"
                    }`}
                  >
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" className="accent-fb-pink" />
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-semibold text-fb-ink">#{order.id}</p>
                      <p className="text-[12px] text-fb-mute">
                        {itemsCount(order)} items
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium text-fb-ink">{order.customer}</p>
                      <p className="text-[12px] text-fb-mute">{order.phone}</p>
                    </td>
                    <td className="px-3 py-3.5 text-[12px] text-fb-mute">
                      <p>{order.date}</p>
                      <p>{order.time}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-semibold text-fb-ink">
                        {pkr(orderTotal(order))}
                      </p>
                      <p className="text-[12px] text-fb-mute">
                        {order.payment}
                        {order.payment === "Bank Transfer"
                          ? order.paymentVerified
                            ? " · verified"
                            : " · paid"
                          : ""}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadge[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="relative px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1 text-[#6b7280]">
                        <button
                          type="button"
                          aria-label="View"
                          onClick={() => {
                            setMenuId(null);
                            setSelectedId(order.id);
                            setEditing(false);
                            setDraft(null);
                          }}
                          className="rounded px-1.5 py-1 hover:bg-[#f3f4f6] hover:text-fb-ink"
                        >
                          <IconEye />
                        </button>
                        <button
                          type="button"
                          aria-label="Print slip"
                          onClick={() => {
                            setMenuId(null);
                            printDocument(`Slip ${order.id}`, slipHtml(order));
                          }}
                          className="rounded px-1.5 py-1 hover:bg-[#f3f4f6] hover:text-fb-ink"
                        >
                          <IconPrint />
                        </button>
                        <div className="relative" data-order-menu>
                          <button
                            type="button"
                            aria-label="More"
                            onClick={() =>
                              setMenuId((current) =>
                                current === order.id ? null : order.id,
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-md text-fb-ink hover:bg-[#f3f4f6]"
                          >
                            <IconMore />
                          </button>
                          {menuId === order.id ? (
                            <div className="absolute right-0 top-full z-50 mt-1 w-44 rounded-lg border border-fb-line bg-white py-1 text-[12px] shadow-[0_12px_30px_rgba(17,24,39,0.16)]">
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left hover:bg-[#f9fafb]"
                                onClick={() => {
                                  printDocument(`Invoice ${order.id}`, invoiceHtml(order));
                                  setMenuId(null);
                                }}
                              >
                                Print Invoice
                              </button>
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left hover:bg-[#f9fafb]"
                                onClick={() => {
                                  printDocument(`Slip ${order.id}`, slipHtml(order));
                                  setMenuId(null);
                                }}
                              >
                                Print Slip
                              </button>
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left hover:bg-[#f9fafb]"
                                onClick={() => startEdit(order)}
                              >
                                Edit Order
                              </button>
                              <button
                                type="button"
                                className="block w-full px-3 py-2 text-left text-red-600 hover:bg-[#fef2f2]"
                                onClick={() => void removeOrder(order)}
                              >
                                Delete Order
                              </button>
                            </div>
                          ) : null}
                        </div>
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
        {filtered.map((order) => (
          <article
            key={order.id}
            onClick={() => {
              setSelectedId(order.id);
              setEditing(false);
              setDraft(null);
            }}
            className={`rounded-[10px] border p-4 ${
              selectedId === order.id
                ? "border-[#f3c1d4] bg-[#fef2f4]"
                : "border-fb-line"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-fb-ink">#{order.id}</p>
                <p className="text-xs text-fb-mute">
                  {order.customer} · {itemsCount(order)} items
                </p>
              </div>
              <span
                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadge[order.status]}`}
              >
                {order.status}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-sm font-bold text-fb-ink">
                {pkr(orderTotal(order))}
              </p>
              <p className="text-xs text-fb-mute">
                {order.payment}
                {order.payment === "Bank Transfer"
                  ? order.paymentVerified
                    ? " · verified"
                    : " · paid"
                  : ""}
              </p>
            </div>
          </article>
        ))}
      </section>

      <div className="mt-4 flex flex-col gap-3 border-t border-fb-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-fb-mute">
          Showing {filtered.length} of {orders.length} orders
        </p>
      </div>

      {selected ? (
        <>
          <button
            type="button"
            aria-label="Close order details"
            onClick={() => {
              setSelectedId(null);
              setEditing(false);
              setDraft(null);
            }}
            className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          />
          <aside className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[420px] flex-col border-l border-[#f3d7e1] bg-white">
            <div className="flex items-center justify-between border-b border-fb-line px-5 py-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-fb-pink uppercase">
                  Order Details
                </p>
                <h2 className="mt-1 text-lg font-bold text-fb-ink">
                  #{selected.id}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  setSelectedId(null);
                  setEditing(false);
                  setDraft(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-md text-fb-mute hover:bg-[#f3f4f6]"
              >
                <IconClose />
              </button>
            </div>

            <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
              <section>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[12px] font-semibold tracking-wide text-fb-mute uppercase">
                    Customer
                  </h3>
                  {!editing ? (
                    <button
                      type="button"
                      onClick={() =>
                        void copyText(
                          [
                            selected.customer,
                            selected.phone,
                            selected.email,
                            [selected.address, selected.city].filter(Boolean).join(", "),
                          ]
                            .filter(Boolean)
                            .join("\n"),
                          "Customer details",
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-fb-pink hover:bg-fb-pink-wash"
                    >
                      <IconCopy />
                      Copy all
                    </button>
                  ) : null}
                </div>
                {editing && draft ? (
                  <div className="mt-3 grid gap-2">
                    <input
                      value={draft.customer}
                      onChange={(e) => patchDraft({ customer: e.target.value })}
                      placeholder="Name"
                      className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
                    />
                    <input
                      value={draft.phone}
                      onChange={(e) => patchDraft({ phone: e.target.value })}
                      placeholder="Phone"
                      className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
                    />
                    <input
                      value={draft.email}
                      onChange={(e) => patchDraft({ email: e.target.value })}
                      placeholder="Email"
                      className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
                    />
                    <input
                      value={draft.address}
                      onChange={(e) => patchDraft({ address: e.target.value })}
                      placeholder="Address"
                      className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
                    />
                    <input
                      value={draft.city}
                      onChange={(e) => patchDraft({ city: e.target.value })}
                      placeholder="City"
                      className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
                    />
                    <textarea
                      value={draft.note ?? ""}
                      onChange={(e) => patchDraft({ note: e.target.value })}
                      placeholder="Order note"
                      className="min-h-20 rounded-lg border border-fb-line px-3 py-2 text-[13px] outline-none focus:border-fb-pink"
                    />
                  </div>
                ) : (
                  <>
                    {[
                      { label: "Name", value: selected.customer, strong: true },
                      { label: "Phone", value: selected.phone },
                      { label: "Email", value: selected.email },
                      {
                        label: "Address",
                        value: [selected.address, selected.city].filter(Boolean).join(", "),
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="mt-2 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] text-fb-mute">{row.label}</p>
                          <p
                            className={`break-words text-[13px] ${
                              row.strong
                                ? "font-semibold text-fb-ink"
                                : "text-fb-charcoal"
                            }`}
                          >
                            {row.value || "—"}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Copy ${row.label}`}
                          onClick={() => void copyText(row.value, row.label)}
                          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-fb-mute hover:bg-fb-pink-wash hover:text-fb-pink"
                        >
                          <IconCopy />
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </section>

              <section className="mt-5">
                <h3 className="text-[12px] font-semibold tracking-wide text-fb-mute uppercase">
                  Ordered Items ({itemsCount(editing && draft ? draft : selected)})
                </h3>
                <ul className="mt-3 space-y-3">
                  {(editing && draft ? draft.items : selected.items).map((item, index) => (
                    <li key={item.id} className="flex gap-3">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-fb-ink"
                        style={{ backgroundColor: item.tone }}
                      >
                        {item.name.slice(0, 1)}
                      </span>
                      <div className="min-w-0 flex-1">
                        {editing && draft ? (
                          <>
                            <input
                              value={item.name}
                              onChange={(e) => {
                                const items = draft.items.map((row, i) =>
                                  i === index ? { ...row, name: e.target.value } : row,
                                );
                                patchDraft({ items });
                              }}
                              className="h-8 w-full rounded border border-fb-line px-2 text-[13px] outline-none"
                            />
                            <div className="mt-1 grid grid-cols-2 gap-1">
                              <input
                                value={item.size}
                                onChange={(e) => {
                                  const items = draft.items.map((row, i) =>
                                    i === index ? { ...row, size: e.target.value } : row,
                                  );
                                  patchDraft({ items });
                                }}
                                placeholder="Size"
                                className="h-8 rounded border border-fb-line px-2 text-[12px] outline-none"
                              />
                              <input
                                value={item.color}
                                onChange={(e) => {
                                  const items = draft.items.map((row, i) =>
                                    i === index ? { ...row, color: e.target.value } : row,
                                  );
                                  patchDraft({ items });
                                }}
                                placeholder="Color"
                                className="h-8 rounded border border-fb-line px-2 text-[12px] outline-none"
                              />
                            </div>
                            <div className="mt-1 grid grid-cols-2 gap-1">
                              <input
                                type="number"
                                min={0}
                                value={item.price}
                                onChange={(e) => {
                                  const items = draft.items.map((row, i) =>
                                    i === index
                                      ? { ...row, price: Number(e.target.value) || 0 }
                                      : row,
                                  );
                                  patchDraft({ items });
                                }}
                                className="h-8 rounded border border-fb-line px-2 text-[12px] outline-none"
                              />
                              <input
                                type="number"
                                min={1}
                                value={item.qty}
                                onChange={(e) => {
                                  const items = draft.items.map((row, i) =>
                                    i === index
                                      ? { ...row, qty: Math.max(1, Number(e.target.value) || 1) }
                                      : row,
                                  );
                                  patchDraft({ items });
                                }}
                                className="h-8 rounded border border-fb-line px-2 text-[12px] outline-none"
                              />
                            </div>
                          </>
                        ) : (
                          <>
                            <p className="text-sm font-semibold text-fb-ink">
                              {item.name}
                            </p>
                            <p className="text-[12px] text-fb-mute">
                              Size {item.size} · {item.color} · {item.sku}
                            </p>
                            <p className="mt-0.5 text-[12px] text-fb-charcoal">
                              {pkr(item.price)} × {item.qty}
                            </p>
                            {item.dropshipUrl ? (
                              <div className="mt-1.5 flex items-center gap-1">
                                <a
                                  href={asHref(item.dropshipUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="min-w-0 truncate text-[12px] font-semibold text-fb-pink hover:underline"
                                >
                                  Dropship link
                                </a>
                                <button
                                  type="button"
                                  aria-label="Copy dropship link"
                                  onClick={() =>
                                    void copyText(asHref(item.dropshipUrl || ""), "Dropship link")
                                  }
                                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-fb-mute hover:bg-fb-pink-wash hover:text-fb-pink"
                                >
                                  <IconCopy />
                                </button>
                              </div>
                            ) : null}
                          </>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-fb-ink">
                        {pkr(item.price * item.qty)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="mt-5 rounded-lg border border-fb-line p-3">
                <div className="flex justify-between text-[13px]">
                  <span className="text-fb-mute">Subtotal</span>
                  <span>{pkr(orderSubtotal(editing && draft ? draft : selected))}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[13px]">
                  <span className="text-fb-mute">Shipping</span>
                  {editing && draft ? (
                    <input
                      type="number"
                      min={0}
                      value={draft.shipping}
                      onChange={(e) => patchDraft({ shipping: Number(e.target.value) || 0 })}
                      className="h-8 w-24 rounded border border-fb-line px-2 text-right text-[13px] outline-none"
                    />
                  ) : (
                    <span>{pkr(selected.shipping)}</span>
                  )}
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[13px]">
                  <span className="text-fb-mute">Discount</span>
                  {editing && draft ? (
                    <input
                      type="number"
                      min={0}
                      value={draft.discount}
                      onChange={(e) => patchDraft({ discount: Number(e.target.value) || 0 })}
                      className="h-8 w-24 rounded border border-fb-line px-2 text-right text-[13px] outline-none"
                    />
                  ) : (
                    <span>- {pkr(selected.discount)}</span>
                  )}
                </div>
                <div className="mt-2 flex justify-between border-t border-fb-line pt-2 text-sm font-bold">
                  <span>Total</span>
                  <span>{pkr(orderTotal(editing && draft ? draft : selected))}</span>
                </div>
                <label className="mt-3 block text-[12px] font-medium text-fb-mute">
                  Your profit (Rs)
                  <div className="mt-1 flex gap-2">
                    <input
                      type="number"
                      min={0}
                      value={profitInput}
                      onChange={(e) => setProfitInput(e.target.value)}
                      placeholder="0"
                      className="h-10 flex-1 rounded-lg border border-fb-line px-3 text-[13px] text-fb-ink outline-none focus:border-fb-pink"
                    />
                    <button
                      type="button"
                      disabled={savingProfit}
                      onClick={() => void saveProfit(selected)}
                      className="admin-btn shrink-0"
                    >
                      {savingProfit ? "Saving..." : "Save"}
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] font-normal text-fb-mute">
                    {selected.status === "Delivered"
                      ? "This profit is counted in the Profit tab."
                      : "This profit counts in the Profit tab when status is Delivered."}
                  </p>
                </label>
                {editing && draft ? (
                  <label className="mt-2 block text-[12px] text-fb-mute">
                    Payment
                    <select
                      value={draft.payment}
                      onChange={(e) =>
                        patchDraft({ payment: e.target.value as PaymentMethod })
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-fb-line bg-white px-2 text-[13px]"
                    >
                      <option value="COD">COD</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                    </select>
                  </label>
                ) : (
                  <p className="mt-1 text-[12px] text-fb-mute">
                    Payment: {selected.payment}
                    {selected.paymentStatus ? ` · ${selected.paymentStatus}` : ""}
                  </p>
                )}
              </section>

              {selected.payment === "Bank Transfer" ? (
                <section className="mt-5 rounded-lg border border-[#f3c1d4] bg-[#fef2f4] p-3">
                  <h3 className="text-[12px] font-semibold tracking-wide text-fb-mute uppercase">
                    Bank transfer
                  </h3>
                  <p className="mt-2 text-[13px] text-fb-ink">
                    Payer: {selected.payerName || "—"}
                  </p>
                  <p className="text-[13px] text-fb-ink">
                    Transaction ID: {selected.transactionId || "—"}
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-fb-pink">
                    {selected.paymentVerified
                      ? "Payment verified"
                      : `Paid · verify ${remainingLabel(selected.verifyBy, now)}`}
                  </p>
                  {selected.screenshotUrl ? (
                    <a
                      href={selected.screenshotUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="relative mt-3 block overflow-hidden rounded-lg border border-fb-line"
                    >
                      <img
                        src={selected.screenshotUrl}
                        alt="Payment screenshot"
                        className="h-40 w-full object-cover"
                      />
                    </a>
                  ) : null}
                  {!selected.paymentVerified ? (
                    <button
                      type="button"
                      onClick={() => void verifyPayment(selected)}
                      className="admin-btn admin-btn-primary mt-3 w-full"
                    >
                      Mark payment done
                    </button>
                  ) : null}
                </section>
              ) : null}

              {selected.note ? (
                <section className="mt-5">
                  <h3 className="text-[12px] font-semibold tracking-wide text-fb-mute uppercase">
                    Order Note
                  </h3>
                  <p className="mt-2 rounded-lg bg-[#fef2f4] px-3 py-2 text-[13px] text-fb-charcoal">
                    {selected.note}
                  </p>
                </section>
              ) : null}

              <section className="mt-5">
                <h3 className="text-[12px] font-semibold tracking-wide text-fb-mute uppercase">
                  Order Status & Tracking
                </h3>
                <ol className="mt-4 flex items-start justify-between gap-1">
                  {TRACK_STEPS.map((step, index) => {
                    const currentIndex = TRACK_STEPS.indexOf(
                      selected.status as (typeof TRACK_STEPS)[number],
                    );
                    const done =
                      currentIndex >= 0 ? index <= currentIndex : false;
                    return (
                      <li key={step} className="flex flex-1 flex-col items-center">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                            done
                              ? "bg-fb-pink text-white"
                              : "bg-[#f3f4f6] text-fb-mute"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <span className="mt-1 text-center text-[9px] leading-tight font-medium text-fb-mute">
                          {step}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <label className="mt-4 block text-[12px] font-medium text-fb-mute">
                  Tracking Number
                  <input
                    value={selected.trackingNumber ?? ""}
                    onChange={(e) =>
                      updateOrder(selected.id, { trackingNumber: e.target.value })
                    }
                    placeholder="e.g. LCS-99218473"
                    className="mt-1 h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] text-fb-ink outline-none focus:border-fb-pink"
                  />
                </label>
                <label className="mt-3 block text-[12px] font-medium text-fb-mute">
                  Courier
                  <select
                    value={selected.courier ?? ""}
                    onChange={(e) =>
                      updateOrder(selected.id, { courier: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] text-fb-ink outline-none"
                  >
                    <option value="">Select courier</option>
                    {COURIERS.map((courier) => (
                      <option key={courier} value={courier}>
                        {courier}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => saveTracking(selected)}
                  className="admin-btn mt-3 w-full"
                >
                  Save Tracking
                </button>
              </section>
            </div>

            <div className="border-t border-fb-line p-4">
              <div className="flex gap-2">
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                  className="h-10 flex-1 rounded-lg border border-fb-line bg-white px-2 text-[12px] outline-none"
                >
                  {TRACK_STEPS.map((step) => (
                    <option key={step} value={step}>
                      {step}
                    </option>
                  ))}
                  <option value="Cancelled">Cancelled</option>
                  <option value="Refunded">Refunded</option>
                </select>
                <button
                  type="button"
                  onClick={() => changeStatus(selected, nextStatus)}
                  className="admin-btn admin-btn-primary shrink-0"
                >
                  Update Status
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {editing ? (
                  <>
                    <button
                      type="button"
                      className="admin-btn"
                      onClick={() => {
                        setEditing(false);
                        setDraft(null);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-primary"
                      disabled={saving}
                      onClick={() => void saveEdit()}
                    >
                      {saving ? "Saving..." : "Save Order"}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="admin-btn"
                      onClick={() => startEdit(selected)}
                    >
                      Edit Order
                    </button>
                    <button
                      type="button"
                      className="admin-btn text-red-600"
                      onClick={() => void removeOrder(selected)}
                    >
                      Delete Order
                    </button>
                  </>
                )}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  className="admin-btn"
                  onClick={() =>
                    printDocument(`Invoice ${selected.id}`, invoiceHtml(selected))
                  }
                >
                  Print Invoice
                </button>
                <button
                  type="button"
                  className="admin-btn"
                  onClick={() =>
                    printDocument(`Slip ${selected.id}`, slipHtml(selected))
                  }
                >
                  Print Slip
                </button>
              </div>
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
