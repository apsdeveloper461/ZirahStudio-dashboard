"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  adminCategories,
  categoryStats,
  categoryTips,
} from "@/app/data/categories";

const toneIconBg = {
  pink: "bg-fb-pink-wash text-fb-pink",
  green: "bg-emerald-50 text-fb-green",
  orange: "bg-orange-50 text-fb-orange",
  blue: "bg-sky-50 text-sky-600",
};

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700",
  Inactive: "bg-fb-pink-wash text-fb-pink",
};

function SeoRing({ score }: { score: number }) {
  const color =
    score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : "#ef4444";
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

export default function CategoriesPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [parent, setParent] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    return adminCategories.filter((item) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q);
      const matchStatus = status === "all" || item.status === status;
      const matchParent =
        parent === "all" ||
        (parent === "none" && !item.parent) ||
        item.parent === parent;
      return matchQuery && matchStatus && matchParent;
    });
  }, [query, status, parent]);

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setParent("all");
  }

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Categories
          </h1>
          <p className="mt-1 text-sm text-fb-mute">
            <Link href="/" className="hover:text-fb-pink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-mute">Categories</span>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">All Categories</span>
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
            + Add New Category
          </Link>
        </div>
      </div>

      {/* Stats */}
      <section className="mt-5 flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible xl:grid-cols-4 [&::-webkit-scrollbar]:hidden">
        {categoryStats.map((stat) => (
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
            <p
              className={`mt-1 text-[11px] font-semibold ${
                stat.up ? "text-fb-green" : "text-rose-500"
              }`}
            >
              {stat.up ? "↑" : "↓"} {stat.change}
            </p>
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
                className="rounded-lg border border-fb-line px-3 py-1.5 text-xs font-semibold"
              >
                {filtersOpen ? "Hide" : "Show"}
              </button>
            </div>

            <div
              className={`mt-3 grid gap-2 lg:mt-0 lg:grid-cols-[1.3fr_0.8fr_1fr_auto_auto] ${
                filtersOpen ? "grid" : "hidden lg:grid"
              }`}
            >
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search category..."
                className="h-11 rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-11 rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <select
                value={parent}
                onChange={(e) => setParent(e.target.value)}
                className="h-11 rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option value="all">Select Parent Category</option>
                <option value="none">No Parent</option>
                <option value="Bras">Bras</option>
              </select>
              <button
                type="button"
                className="h-11 rounded-xl bg-fb-ink px-4 text-xs font-bold tracking-wide text-white uppercase"
              >
                Filter
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="h-11 rounded-xl border border-fb-line px-4 text-xs font-bold tracking-wide text-fb-charcoal uppercase"
              >
                Reset
              </button>
            </div>
          </section>

          {/* Desktop table */}
          <section className="admin-card mt-4 hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-fb-cream/80 text-[11px] tracking-wide text-fb-mute uppercase">
                  <tr>
                    <th className="px-4 py-3">
                      <input type="checkbox" className="accent-fb-pink" />
                    </th>
                    <th className="px-2 py-3 font-semibold" />
                    <th className="px-3 py-3 font-semibold">Category</th>
                    <th className="px-3 py-3 font-semibold">Parent</th>
                    <th className="px-3 py-3 font-semibold">Subcategories</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">SEO Score</th>
                    <th className="px-3 py-3 font-semibold">Date Added</th>
                    <th className="px-3 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id} className="border-t border-fb-line/80">
                      <td className="px-4 py-3">
                        <input type="checkbox" className="accent-fb-pink" />
                      </td>
                      <td className="px-2 py-3 text-fb-mute">⠿</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold"
                            style={{ backgroundColor: item.tone }}
                          >
                            {item.name.slice(0, 1)}
                          </span>
                          <div>
                            <p className="font-semibold text-fb-ink">{item.name}</p>
                            <p className="text-xs text-fb-mute">{item.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-fb-mute">
                        {item.parent ?? "—"}
                      </td>
                      <td className="px-3 py-3 font-medium text-fb-ink">
                        {item.subcategories}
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
                          <span className="text-xs text-fb-mute">
                            {item.seoScore}/100
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-fb-mute">
                        {item.dateAdded}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1 text-fb-mute">
                          <button
                            type="button"
                            aria-label="Edit"
                            className="rounded-lg px-2 py-1 hover:bg-fb-pink-wash hover:text-fb-pink"
                          >
                            ✎
                          </button>
                          <button
                            type="button"
                            aria-label="View"
                            className="rounded-lg px-2 py-1 hover:bg-fb-pink-wash hover:text-fb-pink"
                          >
                            ◎
                          </button>
                          <button
                            type="button"
                            aria-label="Delete"
                            className="rounded-lg px-2 py-1 hover:bg-rose-50 hover:text-rose-600"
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
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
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
                      <div className="text-xs text-fb-mute">
                        <p>Parent: {item.parent ?? "—"}</p>
                        <p className="mt-0.5">
                          Subcategories: {item.subcategories}
                        </p>
                      </div>
                      <SeoRing score={item.seoScore} />
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        className="h-9 flex-1 rounded-lg border border-fb-line text-xs font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="h-9 flex-1 rounded-lg border border-fb-line text-xs font-semibold"
                      >
                        View
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-fb-line bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-fb-mute sm:text-sm">
              Showing 1 to {filtered.length} of {adminCategories.length} categories
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-fb-line text-sm text-fb-mute"
              >
                ‹
              </button>
              <button
                type="button"
                className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-fb-pink bg-fb-pink-wash px-2 text-sm font-semibold text-fb-pink"
              >
                1
              </button>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-fb-line text-sm text-fb-mute"
              >
                ›
              </button>
            </div>
            <select className="h-9 rounded-lg border border-fb-line bg-white px-2 text-xs">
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
              Add New Category
            </h2>
            <p className="mt-1 text-xs text-fb-mute">
              Create a new shop category with image and SEO fields.
            </p>
            <Link
              href="/categories/new"
              className="admin-btn admin-btn-primary mt-4 w-full uppercase tracking-wide"
            >
              + Add New Category
            </Link>
          </section>

          <section className="admin-card p-4">
            <h2 className="text-sm font-semibold text-fb-ink">Category Tips</h2>
            <ul className="mt-3 space-y-2">
              {categoryTips.map((tip) => (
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
                { label: "Category Order", href: "/categories/order" },
                { label: "Add New Category", href: "/categories/new" },
                { label: "View All Categories", href: "/categories" },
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
