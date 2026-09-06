"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  createAdSpend,
  deleteAdSpend,
  fetchFinance,
  fetchProducts,
  type FinanceSummary,
  type Product,
} from "@/app/lib/api";
import LineChart from "./LineChart";

const emptyFinance: FinanceSummary = {
  today: { profit: 0, ads: 0, net: 0 },
  week: { profit: 0, ads: 0, net: 0 },
  month: { profit: 0, ads: 0, net: 0 },
  all: { profit: 0, ads: 0, net: 0 },
  dailySeries: [],
  deliveredProfits: [],
  adsByProduct: [],
  adsSpend: [],
};

function pkr(value: number) {
  return `Rs. ${value.toLocaleString("en-PK")}`;
}

function prettyDay(ymd: string) {
  const [year, month, day] = ymd.split("-").map(Number);
  if (!year || !month || !day) return ymd;
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function todayYmd() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export default function ProfitPage() {
  const [data, setData] = useState<FinanceSummary>(emptyFinance);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);
  const [productId, setProductId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayYmd);
  const [note, setNote] = useState("");

  function applySummary(next: FinanceSummary) {
    setData(next);
  }

  useEffect(() => {
    Promise.all([fetchFinance(), fetchProducts()])
      .then(([finance, productBody]) => {
        applySummary(finance);
        setProducts(productBody.items || []);
      })
      .catch((error) => {
        setToast(error instanceof Error ? error.message : "Could not load profit");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectedProduct = products.find((item) => item.id === productId);

  async function addSpend() {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setToast("Enter how much you spent on ads");
      return;
    }
    setSaving(true);
    try {
      const body = await createAdSpend({
        productId: productId || undefined,
        productName: selectedProduct?.name || "General ads",
        amount: value,
        date,
        note,
      });
      applySummary(body);
      setAmount("");
      setNote("");
      setToast("Ads spend saved");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Could not save ads spend");
    } finally {
      setSaving(false);
    }
  }

  async function removeSpend(id: string) {
    try {
      applySummary(await deleteAdSpend(id));
      setToast("Ads spend removed");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Could not delete ads spend");
    }
  }

  const profitCards = useMemo(
    () => [
      { title: "Today", value: data.today.profit, sub: `Net ${pkr(data.today.net)}` },
      { title: "This week", value: data.week.profit, sub: `Net ${pkr(data.week.net)}` },
      { title: "This month", value: data.month.profit, sub: `Net ${pkr(data.month.net)}` },
      { title: "All time", value: data.all.profit, sub: `Ads ${pkr(data.all.ads)}` },
    ],
    [data],
  );

  const adsCards = useMemo(
    () => [
      { title: "Ads today", value: data.today.ads },
      { title: "Ads this week", value: data.week.ads },
      { title: "Ads this month", value: data.month.ads },
      { title: "Total ads spend", value: data.all.ads },
    ],
    [data],
  );

  const profitSeries = data.dailySeries.map((row) => ({
    label: prettyDay(row.day).replace(/ \d{4}$/, ""),
    value: row.profit,
  }));
  const adsSeries = data.dailySeries.map((row) => ({
    label: prettyDay(row.day).replace(/ \d{4}$/, ""),
    value: row.ads,
  }));

  return (
    <main className="relative bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      {toast ? (
        <p className="mb-4 rounded-lg bg-[#fef2f4] px-3 py-2 text-[13px] text-fb-pink">
          {toast}
        </p>
      ) : null}

      <div>
        <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
          Profit
        </h1>
        <p className="mt-2 text-[13px] text-fb-mute">
          <Link href="/" className="hover:text-fb-ink">
            Dashboard
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-fb-ink">Profit</span>
        </p>
        <p className="mt-2 max-w-2xl text-[13px] text-fb-mute">
          Profit is counted only after an order is marked Delivered. Ads spend is
          counted on the day you enter it.
        </p>
      </div>

      {loading ? (
        <p className="mt-8 text-[13px] text-fb-mute">Loading profit...</p>
      ) : (
        <>
          <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
            {profitCards.map((card) => (
              <div
                key={card.title}
                className="rounded-[10px] border border-[#f3c1d4] bg-[#fef2f4] px-4 py-4"
              >
                <p className="text-[12px] font-medium text-fb-mute">{card.title}</p>
                <p className="mt-3 text-[22px] leading-none font-bold text-fb-ink">
                  {pkr(card.value)}
                </p>
                <p className="mt-2 text-[11px] text-fb-mute">{card.sub}</p>
              </div>
            ))}
          </section>

          <section className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
            {adsCards.map((card) => (
              <div
                key={card.title}
                className="rounded-[10px] border border-fb-line bg-white px-4 py-4"
              >
                <p className="text-[12px] font-medium text-fb-mute">{card.title}</p>
                <p className="mt-3 text-[22px] leading-none font-bold text-fb-ink">
                  {pkr(card.value)}
                </p>
              </div>
            ))}
          </section>

          <section className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[10px] border border-fb-line p-4">
              <h2 className="text-sm font-semibold text-fb-ink">Delivered profit · 14 days</h2>
              <LineChart data={profitSeries} filled color="#ea0066" gradientId="profitFill" />
            </div>
            <div className="rounded-[10px] border border-fb-line p-4">
              <h2 className="text-sm font-semibold text-fb-ink">Ads spend · 14 days</h2>
              <LineChart data={adsSeries} filled color="#7c3aed" gradientId="adsFill" />
            </div>
          </section>

          <section className="mt-5 rounded-[10px] border border-fb-line p-4">
            <h2 className="text-sm font-semibold text-fb-ink">Spend on ads</h2>
            <p className="mt-1 text-[12px] text-fb-mute">
              Add how much you spent, on which product, and on which day.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <label className="text-[12px] font-medium text-fb-mute">
                Product
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] text-fb-ink outline-none"
                >
                  <option value="">General ads</option>
                  {products.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[12px] font-medium text-fb-mute">
                Amount (Rs)
                <input
                  type="number"
                  min={0}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="mt-1 h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] text-fb-ink outline-none focus:border-fb-pink"
                />
              </label>
              <label className="text-[12px] font-medium text-fb-mute">
                Day
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] text-fb-ink outline-none focus:border-fb-pink"
                />
              </label>
              <label className="text-[12px] font-medium text-fb-mute">
                Note
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Facebook, TikTok..."
                  className="mt-1 h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] text-fb-ink outline-none focus:border-fb-pink"
                />
              </label>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => void addSpend()}
              className="admin-btn admin-btn-primary mt-3"
            >
              {saving ? "Saving..." : "Add ads spend"}
            </button>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[13px]">
                <thead className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
                  <tr>
                    <th className="pb-2">Day</th>
                    <th className="pb-2">Product</th>
                    <th className="pb-2">Note</th>
                    <th className="pb-2 text-right">Spend</th>
                    <th className="pb-2" />
                  </tr>
                </thead>
                <tbody>
                  {data.adsSpend.length ? (
                    data.adsSpend.map((row) => (
                      <tr key={row.id} className="border-t border-fb-line">
                        <td className="py-2.5">{prettyDay(row.date)}</td>
                        <td className="py-2.5">{row.productName}</td>
                        <td className="py-2.5 text-fb-mute">{row.note || "—"}</td>
                        <td className="py-2.5 text-right font-semibold">{pkr(row.amount)}</td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            className="text-[12px] font-semibold text-red-600"
                            onClick={() => void removeSpend(row.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr className="border-t border-fb-line">
                      <td colSpan={5} className="py-4 text-fb-mute">
                        No ads spend yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[10px] border border-fb-line p-4">
              <h2 className="text-sm font-semibold text-fb-ink">Ads spend by product</h2>
              <ul className="mt-3 space-y-2">
                {data.adsByProduct.length ? (
                  data.adsByProduct.map((row) => (
                    <li
                      key={`${row.productId}-${row.productName}`}
                      className="flex items-center justify-between gap-3 text-[13px]"
                    >
                      <span className="min-w-0 truncate text-fb-charcoal">{row.productName}</span>
                      <span className="shrink-0 font-semibold">{pkr(row.amount)}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[13px] text-fb-mute">No product ads yet.</li>
                )}
              </ul>
            </div>
            <div className="rounded-[10px] border border-fb-line p-4">
              <h2 className="text-sm font-semibold text-fb-ink">Delivered order profit</h2>
              <ul className="mt-3 space-y-2">
                {data.deliveredProfits.length ? (
                  data.deliveredProfits.map((row) => (
                    <li
                      key={row.orderId}
                      className="flex items-center justify-between gap-3 text-[13px]"
                    >
                      <span className="min-w-0 truncate text-fb-charcoal">
                        #{row.orderNumber || row.orderId.slice(0, 8)} · {prettyDay(row.day)}
                      </span>
                      <span className="shrink-0 font-semibold">{pkr(row.amount)}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[13px] text-fb-mute">
                    No delivered profit yet. Save profit on an order, then mark it Delivered.
                  </li>
                )}
              </ul>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
