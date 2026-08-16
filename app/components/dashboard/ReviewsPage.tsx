"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { type Review, type ReviewStatus } from "@/app/data/reviews";
import {
  deleteAdminReview,
  fetchAdminReviews,
  updateAdminReview,
} from "@/app/lib/api";
import { buildXlsx, downloadBlob } from "@/app/lib/xlsx";

type StatusTab = "All" | ReviewStatus;

const statusBadge: Record<ReviewStatus, string> = {
  Approved: "bg-emerald-50 text-emerald-700",
  Pending: "bg-orange-50 text-orange-700",
  Disapproved: "bg-red-50 text-red-600",
};

function Stars({ rating }: { rating: number }) {
  return (
    <span className="text-[12px] tracking-tight text-fb-ink" aria-label={`${rating} stars`}>
      {"★".repeat(rating)}
      <span className="text-[#d1d5db]">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

const TONES = ["#fce7f3", "#ede9fe", "#ffedd5", "#dcfce7"];

function toReview(item: {
  id: string;
  title: string;
  comment: string;
  rating: number;
  product: string;
  sku: string;
  customer: string;
  email: string;
  phone: string;
  verified: boolean;
  status: ReviewStatus;
  date: string;
  time: string;
  photos: string[];
  adminNote: string;
}, index: number): Review {
  return {
    ...item,
    productTone: TONES[index % TONES.length],
    photo: "",
    orderId: "",
    photos: item.photos || [],
    adminNote: item.adminNote || "",
  };
}

export default function ReviewsPage({
  initialStatus = "All",
}: {
  initialStatus?: StatusTab;
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [tab, setTab] = useState<StatusTab>(initialStatus);
  const [query, setQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [productFilter, setProductFilter] = useState("all");
  const [customerFilter, setCustomerFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nextStatus, setNextStatus] = useState<ReviewStatus>("Approved");
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    function load() {
      fetchAdminReviews()
        .then((body) => {
          if (cancelled) return;
          const mapped = (body.items || []).map(toReview);
          setReviews(mapped);
          setSelectedId((current) =>
            current && mapped.some((item) => item.id === current) ? current : current,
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

  useEffect(() => {
    setTab(initialStatus);
  }, [initialStatus]);

  const selected = reviews.find((review) => review.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected) return;
    setNextStatus(selected.status);
    setNote(selected.adminNote);
  }, [selected?.id, selected?.status, selected?.adminNote]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  const counts = useMemo(() => {
    return {
      All: reviews.length,
      Pending: reviews.filter((r) => r.status === "Pending").length,
      Approved: reviews.filter((r) => r.status === "Approved").length,
      Disapproved: reviews.filter((r) => r.status === "Disapproved").length,
    };
  }, [reviews]);

  const avg =
    reviews.length === 0
      ? 0
      : reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  const products = [...new Set(reviews.map((review) => review.product))];
  const customers = [...new Set(reviews.map((review) => review.customer))];

  const filtered = useMemo(() => {
    return reviews.filter((review) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        review.product.toLowerCase().includes(q) ||
        review.customer.toLowerCase().includes(q) ||
        review.comment.toLowerCase().includes(q);
      const matchTab = tab === "All" || review.status === tab;
      const matchRating =
        ratingFilter === "all" || String(review.rating) === ratingFilter;
      const matchProduct =
        productFilter === "all" || review.product === productFilter;
      const matchCustomer =
        customerFilter === "all" || review.customer === customerFilter;
      return matchQuery && matchTab && matchRating && matchProduct && matchCustomer;
    });
  }, [reviews, query, tab, ratingFilter, productFilter, customerFilter]);

  function updateReview(id: string, patch: Partial<Review>) {
    setReviews((current) =>
      current.map((review) => (review.id === id ? { ...review, ...patch } : review)),
    );
  }

  async function applyStatus() {
    if (!selected) return;
    try {
      await updateAdminReview(selected.id, { status: nextStatus, adminNote: note });
      updateReview(selected.id, { status: nextStatus, adminNote: note });
      showToast(`Review ${nextStatus.toLowerCase()}`);
    } catch {
      showToast("Could not update review");
    }
  }

  async function deleteReview(id: string) {
    try {
      await deleteAdminReview(id);
      setReviews((current) => current.filter((review) => review.id !== id));
      if (selectedId === id) setSelectedId(null);
      showToast("Review deleted");
    } catch {
      showToast("Could not delete review");
    }
  }

  function exportReviews() {
    if (!filtered.length) {
      showToast("No reviews to export");
      return;
    }
    const headers = [
      "Date",
      "Time",
      "Customer",
      "Email",
      "Phone",
      "Product",
      "SKU",
      "Rating",
      "Title",
      "Comment",
      "Status",
      "Verified",
      "Admin Note",
    ];
    const rows = filtered.map((review) => [
      review.date,
      review.time,
      review.customer,
      review.email,
      review.phone,
      review.product,
      review.sku,
      String(review.rating),
      review.title,
      review.comment,
      review.status,
      review.verified ? "Yes" : "No",
      review.adminNote || "",
    ]);
    const blob = buildXlsx([
      {
        name: "Reviews",
        widths: [14, 10, 20, 26, 16, 24, 14, 10, 22, 40, 14, 10, 24],
        rows: [headers, ...rows],
      },
    ]);
    downloadBlob(blob, "femalebazaar-reviews.xlsx");
    showToast(`${filtered.length} review${filtered.length === 1 ? "" : "s"} exported`);
  }

  return (
    <main className="relative bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Reviews
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">{tab === "All" ? "All Reviews" : `${tab} Reviews`}</span>
          </p>
        </div>
        <button type="button" className="admin-btn" onClick={exportReviews}>
          Export
        </button>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {[
          { title: "Total Reviews", value: String(counts.All), note: "All time" },
          { title: "Average Rating", value: avg.toFixed(1), note: "Out of 5" },
          { title: "Pending Reviews", value: String(counts.Pending), note: "Awaiting approval" },
          { title: "Approved Reviews", value: String(counts.Approved), note: "Visible on site" },
          { title: "Disapproved Reviews", value: String(counts.Disapproved), note: "Not visible" },
        ].map((stat) => (
          <article key={stat.title} className="rounded-[10px] border border-fb-line px-4 py-4">
            <p className="text-[13px] text-fb-mute">{stat.title}</p>
            <p className="mt-2 text-[26px] leading-none font-bold text-fb-ink">
              {stat.title === "Average Rating" ? (
                <span className="inline-flex items-center gap-2">
                  {stat.value}
                  <Stars rating={Math.round(avg)} />
                </span>
              ) : (
                stat.value
              )}
            </p>
            <p className="mt-2 text-[11px] text-fb-mute">{stat.note}</p>
          </article>
        ))}
      </section>

      <div className="mt-5 flex gap-1 overflow-x-auto border-b border-fb-line">
        {(["All", "Pending", "Approved", "Disapproved"] as StatusTab[]).map((item) => (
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

      <section className="mt-4 grid gap-2 lg:grid-cols-[1.4fr_repeat(4,0.75fr)]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search product, customer, or review..."
          className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
        />
        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} stars
            </option>
          ))}
        </select>
        <select
          value={productFilter}
          onChange={(e) => setProductFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Products</option>
          {products.map((product) => (
            <option key={product}>{product}</option>
          ))}
        </select>
        <select
          value={customerFilter}
          onChange={(e) => setCustomerFilter(e.target.value)}
          className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
        >
          <option value="all">All Customers</option>
          {customers.map((customer) => (
            <option key={customer}>{customer}</option>
          ))}
        </select>
        <button
          type="button"
          className="admin-btn"
          onClick={() => {
            setQuery("");
            setRatingFilter("all");
            setProductFilter("all");
            setCustomerFilter("all");
          }}
        >
          Reset
        </button>
      </section>

      <section className="mt-5 hidden overflow-hidden rounded-[10px] border border-fb-line lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-[13px]">
            <thead className="border-b border-fb-line text-[11px] tracking-wide text-fb-mute uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  <input type="checkbox" className="accent-fb-pink" />
                </th>
                <th className="px-3 py-3 font-semibold">Review</th>
                <th className="px-3 py-3 font-semibold">Product</th>
                <th className="px-3 py-3 font-semibold">Customer</th>
                <th className="px-3 py-3 font-semibold">Rating</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[13px] text-fb-mute">
                    Loading reviews...
                  </td>
                </tr>
              ) : filtered.length ? (
                filtered.map((review) => (
                <tr
                  key={review.id}
                  onClick={() => setSelectedId(review.id)}
                  className={`cursor-pointer border-b border-fb-line last:border-b-0 ${
                    selectedId === review.id ? "bg-[#fef2f4]" : "hover:bg-[#fafafa]"
                  }`}
                >
                  <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="accent-fb-pink" />
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                        style={{ backgroundColor: review.productTone }}
                      >
                        {review.product.slice(0, 1)}
                      </span>
                      <div>
                        <p className="font-semibold text-fb-ink">{review.title}</p>
                        <p className="line-clamp-1 text-[12px] text-fb-mute">{review.comment}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="font-medium text-fb-ink">{review.product}</p>
                    <p className="text-[12px] text-fb-mute">{review.sku}</p>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fce4ec] text-[11px] font-bold text-fb-pink">
                        {review.customer.slice(0, 1)}
                      </span>
                      <div>
                        <p className="font-medium text-fb-ink">{review.customer}</p>
                        <p className="text-[12px] text-fb-mute">{review.email || "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <Stars rating={review.rating} />
                  </td>
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadge[review.status]}`}
                    >
                      {review.status}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-[12px] text-fb-mute">
                    {review.date}
                    <br />
                    {review.time}
                  </td>
                  <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex gap-1 text-[#6b7280]">
                      <button type="button" className="rounded px-1.5 py-1 hover:bg-[#f3f4f6]" onClick={() => setSelectedId(review.id)}>
                        ◎
                      </button>
                      <button
                        type="button"
                        className="rounded px-1.5 py-1 hover:bg-[#f3f4f6] hover:text-fb-red"
                        onClick={() => deleteReview(review.id)}
                      >
                        ⌫
                      </button>
                    </div>
                  </td>
                </tr>
              ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[13px] text-fb-mute">
                    No reviews yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-4 space-y-3 lg:hidden">
        {filtered.map((review) => (
          <article
            key={review.id}
            onClick={() => setSelectedId(review.id)}
            className="rounded-[10px] border border-fb-line p-4"
          >
            <div className="flex justify-between gap-2">
              <p className="font-semibold text-fb-ink">{review.title}</p>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadge[review.status]}`}>
                {review.status}
              </span>
            </div>
            <p className="mt-1 text-[12px] text-fb-mute">{review.product}</p>
            <Stars rating={review.rating} />
          </article>
        ))}
      </section>

      {selected ? (
        <>
          <button
            type="button"
            aria-label="Close review details"
            onClick={() => setSelectedId(null)}
            className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          />
          <aside className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[400px] flex-col border-l border-[#f3d7e1] bg-white">
            <div className="flex items-center justify-between border-b border-fb-line px-5 py-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-fb-pink uppercase">
                  Review Details
                </p>
                <h2 className="mt-1 text-lg font-bold text-fb-ink">{selected.title}</h2>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="text-fb-mute">
                ✕
              </button>
            </div>
            <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
              <div className="flex gap-3">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg text-lg font-bold"
                  style={{ backgroundColor: selected.productTone }}
                >
                  {selected.product.slice(0, 1)}
                </span>
                <div>
                  <p className="font-semibold text-fb-ink">{selected.product}</p>
                  <p className="text-[12px] text-fb-mute">{selected.sku}</p>
                  <Link href="/products" className="text-[12px] font-semibold text-fb-pink">
                    View product
                  </Link>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fce4ec] text-sm font-bold text-fb-pink">
                  {selected.customer.slice(0, 1)}
                </span>
                <div>
                  <p className="font-semibold text-fb-ink">{selected.customer}</p>
                  {selected.verified ? (
                    <span className="text-[11px] font-semibold text-fb-green">Verified buyer</span>
                  ) : null}
                  <p className="text-[12px] text-fb-mute">{selected.email || "—"}</p>
                  <p className="text-[12px] text-fb-mute">{selected.phone || "—"}</p>
                </div>
              </div>

              <div className="mt-4">
                <Stars rating={selected.rating} />
                <p className="mt-2 text-[13px] text-fb-charcoal">{selected.comment}</p>
              </div>

              {selected.photos.length ? (
                <div className="mt-4 flex gap-2">
                  {selected.photos.map((src) =>
                    src.startsWith("http") || src.startsWith("/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={src}
                        src={src}
                        alt=""
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                    ) : (
                      <span
                        key={src}
                        className="h-14 w-14 rounded-lg"
                        style={{ backgroundColor: src }}
                      />
                    ),
                  )}
                </div>
              ) : null}

              <p className="mt-4 text-[13px] text-fb-mute">
                {selected.date}, {selected.time}
              </p>
              {selected.orderId ? (
                <Link
                  href="/orders"
                  className="mt-1 inline-block text-[13px] font-semibold text-fb-pink"
                >
                  View order #{selected.orderId}
                </Link>
              ) : null}

              <label className="mt-5 block text-[13px] font-semibold text-fb-ink">
                Status
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as ReviewStatus)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-fb-line bg-white px-3 font-normal outline-none"
                >
                  <option>Approved</option>
                  <option>Pending</option>
                  <option>Disapproved</option>
                </select>
              </label>

              <label className="mt-3 block text-[13px] font-semibold text-fb-ink">
                Admin note
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={240}
                  className="mt-1.5 h-24 w-full rounded-lg border border-fb-line p-2 font-normal outline-none focus:border-fb-pink"
                />
                <span className="text-[11px] font-normal text-fb-mute">{note.length}/240</span>
              </label>
            </div>
            <div className="border-t border-fb-line p-4">
              <button type="button" className="admin-btn admin-btn-primary w-full" onClick={applyStatus}>
                Update Status
              </button>
              <button
                type="button"
                className="admin-btn mt-2 w-full border-fb-red text-fb-red"
                onClick={() => deleteReview(selected.id)}
              >
                Delete Review
              </button>
              <button
                type="button"
                className="mt-2 w-full text-[12px] font-semibold text-fb-red"
                onClick={async () => {
                  try {
                    await updateAdminReview(selected.id, { status: "Disapproved" });
                    updateReview(selected.id, { status: "Disapproved" });
                    showToast("Reported as inappropriate");
                  } catch {
                    showToast("Could not update review");
                  }
                }}
              >
                Report as inappropriate
              </button>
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
