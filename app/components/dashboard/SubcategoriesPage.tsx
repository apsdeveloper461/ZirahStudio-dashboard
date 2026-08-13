"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  adminSubcategories,
  subcategoryStats,
  subcategoryTips,
} from "@/app/data/subcategories";

const toneIconBg = {
  blue: "bg-sky-50 text-sky-600",
  green: "bg-emerald-50 text-fb-green",
  red: "bg-rose-50 text-fb-red",
  purple: "bg-violet-50 text-fb-purple",
};

const statusStyles = {
  Active: "bg-emerald-50 text-fb-green",
  Inactive: "bg-fb-pink-wash text-fb-pink",
};

function SeoRing({ score }: { score: number }) {
  const color =
    score >= 80 ? "#16a34a" : score >= 60 ? "#f59e0b" : "#dc2626";
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative inline-flex h-11 w-11 items-center justify-center">
      <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="#f3e8ee"
          strokeWidth="4"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-fb-ink">{score}</span>
    </div>
  );
}

export default function SubcategoriesPage() {
  const [query, setQuery] = useState("");
  const [parent, setParent] = useState("all");
  const [status, setStatus] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    return adminSubcategories.filter((item) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q);
      const matchParent = parent === "all" || item.parent === parent;
      const matchStatus = status === "all" || item.status === status;
      return matchQuery && matchParent && matchStatus;
    });
  }, [query, parent, status]);

  function resetFilters() {
    setQuery("");
    setParent("all");
    setStatus("all");
  }

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Subcategories
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <Link href="/categories" className="hover:text-fb-ink">
              Categories
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Subcategories</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="admin-btn">
            ↑ Import
          </button>
          <button type="button" className="admin-btn">
            ↓ Export
          </button>
          <Link
            href="/categories/new"
            className="admin-btn admin-btn-primary flex-1 uppercase tracking-wide sm:flex-none"
          >
            + Add New Subcategory
          </Link>
        </div>
      </div>

      {/* Stats */}
      <section className="mt-5 flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible xl:grid-cols-4 [&::-webkit-scrollbar]:hidden">
        {subcategoryStats.map((stat) => (
          <article
            key={stat.title}
            className="admin-card min-w-[200px] shrink-0 p-4 sm:min-w-0"
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${toneIconBg[stat.tone]}`}
            >
              ●
            </div>
            <p className="mt-3 text-xs text-fb-mute">{stat.title}</p>
            <p className="mt-1 text-2xl font-bold text-fb-ink">{stat.value}</p>
            {"link" in stat && stat.link ? (
              <Link
                href={stat.link}
                className="mt-1 inline-block text-[11px] font-semibold text-fb-pink hover:underline"
              >
                {stat.change}
              </Link>
            ) : (
              <p
                className={`mt-1 text-[11px] font-semibold ${
                  stat.up ? "text-fb-green" : "text-fb-red"
                }`}
              >
                {stat.up ? "↑" : "↓"} {stat.change}
              </p>
            )}
          </article>
        ))}
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          {/* Filters */}
          <section className="admin-card p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2 lg:hidden">
              <p className="text-sm font-semibold text-fb-ink">Search & Filters</p>
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className="admin-btn h-9 px-3"
              >
                {filtersOpen ? "Hide" : "Show"}
              </button>
            </div>

            <div
              className={`mt-3 grid gap-2 lg:mt-0 lg:grid-cols-[1.3fr_0.9fr_0.8fr_auto_auto] ${
                filtersOpen ? "grid" : "hidden lg:grid"
              }`}
            >
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search subcategory..."
                className="h-10 rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
              />
              <select
                value={parent}
                onChange={(e) => setParent(e.target.value)}
                className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
              >
                <option value="all">All Categories</option>
                <option value="Bras">Bras</option>
                <option value="Panties">Panties</option>
                <option value="Lingerie Sets">Lingerie Sets</option>
                <option value="Archive Essentials">Archive Essentials</option>
              </select>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
              >
                <option value="all">Status: All</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <button type="button" className="admin-btn uppercase tracking-wide">
                Filter
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="admin-btn uppercase tracking-wide"
              >
                Reset
              </button>
            </div>
          </section>

          {/* Desktop table */}
          <section className="admin-card mt-4 hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-[13px]">
                <thead className="bg-[#fafafa] text-[11px] tracking-wide text-fb-mute uppercase">
                  <tr>
                    <th className="px-4 py-3">
                      <input type="checkbox" className="accent-fb-pink" />
                    </th>
                    <th className="px-2 py-3" />
                    <th className="px-3 py-3 font-semibold">Subcategory</th>
                    <th className="px-3 py-3 font-semibold">Parent Category</th>
                    <th className="px-3 py-3 font-semibold">Image</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">SEO Score</th>
                    <th className="px-3 py-3 font-semibold">Date Added</th>
                    <th className="px-3 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id} className="border-t border-fb-line">
                      <td className="px-4 py-3">
                        <input type="checkbox" className="accent-fb-pink" />
                      </td>
                      <td className="px-2 py-3 text-fb-mute">⠿</td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-fb-ink">{item.name}</p>
                        <p className="text-[12px] text-fb-mute">{item.slug}</p>
                      </td>
                      <td className="px-3 py-3 text-fb-mute">{item.parent}</td>
                      <td className="px-3 py-3">
                        <span
                          className="flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold"
                          style={{ backgroundColor: item.tone }}
                        >
                          {item.name.slice(0, 1)}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[item.status]}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <SeoRing score={item.seoScore} />
                          <span className="text-[12px] text-fb-mute">
                            {item.seoScore}/100
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[12px] text-fb-mute">
                        {item.dateAdded}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1 text-fb-mute">
                          <button
                            type="button"
                            aria-label="Edit"
                            className="rounded-md px-2 py-1 hover:bg-[#f3f4f6] hover:text-fb-ink"
                          >
                            ✎
                          </button>
                          <button
                            type="button"
                            aria-label="View"
                            className="rounded-md px-2 py-1 hover:bg-[#f3f4f6] hover:text-fb-ink"
                          >
                            ◎
                          </button>
                          <button
                            type="button"
                            aria-label="Delete"
                            className="rounded-md px-2 py-1 hover:bg-rose-50 hover:text-fb-red"
                          >
                            ⌫
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Mobile cards */}
          <section className="mt-4 space-y-3 lg:hidden">
            {filtered.map((item) => (
              <article key={item.id} className="admin-card p-4">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
                    style={{ backgroundColor: item.tone }}
                  >
                    {item.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-fb-ink">{item.name}</p>
                        <p className="text-xs text-fb-mute">{item.slug}</p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusStyles[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <p className="text-xs text-fb-mute">Parent: {item.parent}</p>
                      <SeoRing score={item.seoScore} />
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        className="admin-btn h-9 flex-1"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn h-9 flex-1"
                      >
                        View
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <div className="mt-4 flex flex-col gap-3 border-t border-fb-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-fb-mute">
              Showing 1 to {filtered.length} of {adminSubcategories.length}{" "}
              subcategories
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-fb-line text-sm text-fb-mute"
              >
                ‹
              </button>
              {[1, 2, 3].map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold ${
                    page === 1
                      ? "border border-fb-ink text-fb-ink"
                      : "border border-fb-line text-fb-mute"
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-fb-line text-sm text-fb-mute"
              >
                ›
              </button>
            </div>
            <select className="h-9 rounded-md border border-fb-line bg-white px-2 text-[12px]">
              <option>10 / page</option>
              <option>20 / page</option>
            </select>
          </div>
        </div>

        {/* Right panels */}
        <aside className="space-y-4">
          <section className="admin-card p-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-fb-pink-wash text-xl font-bold text-fb-pink">
              +
            </div>
            <h2 className="mt-3 text-sm font-semibold text-fb-ink">
              Add New Subcategory
            </h2>
            <p className="mt-1 text-xs text-fb-mute">
              Create a subcategory under any parent category.
            </p>
            <Link
              href="/categories/new"
              className="admin-btn admin-btn-primary mt-4 w-full uppercase tracking-wide"
            >
              + Add Subcategory
            </Link>
          </section>

          <section className="admin-card p-4">
            <h2 className="text-sm font-semibold text-fb-ink">Subcategory Tips</h2>
            <ul className="mt-3 space-y-2">
              {subcategoryTips.map((tip) => (
                <li
                  key={tip}
                  className="flex gap-2 text-xs leading-relaxed text-fb-mute"
                >
                  <span className="mt-0.5 text-fb-pink">✓</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="admin-card p-4">
            <h2 className="text-sm font-semibold text-fb-ink">Quick Links</h2>
            <ul className="mt-3 space-y-2">
              {[
                { label: "All Categories", href: "/categories" },
                { label: "Add New Category", href: "/categories/new" },
                { label: "Category Order", href: "/categories/order" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm text-fb-charcoal transition hover:bg-fb-pink-wash hover:text-fb-pink"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fb-pink-wash text-xs text-fb-pink">
                      →
                    </span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}
