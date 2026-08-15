"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { categoryTips } from "@/app/data/categories";
import {
  categoryTone,
  deleteCategory,
  fetchCategories,
  formatCategoryDate,
  type Category,
} from "@/app/lib/api";
import CategoryActions from "./CategoryActions";
import CategoryTabs from "./CategoryTabs";

const toneIconBg = {
  pink: "bg-fb-pink-wash text-fb-pink",
  green: "bg-emerald-50 text-fb-green",
  orange: "bg-orange-50 text-fb-orange",
  blue: "bg-sky-50 text-sky-600",
};

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700",
  Inactive: "bg-fb-pink-wash text-fb-pink",
  Draft: "bg-gray-100 text-gray-600",
};

export default function CategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [parent, setParent] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setError("");
      const { items: next } = await fetchCategories("parent");
      setItems(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    function refresh() {
      load();
    }
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 8000);
    return () => {
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, [load]);

  const stats = [
    {
      title: "Total Categories",
      value: String(items.length),
      tone: "pink" as const,
    },
    {
      title: "Total Subcategories",
      value: String(items.reduce((sum, item) => sum + item.subcategories, 0)),
      tone: "blue" as const,
    },
    {
      title: "Active Categories",
      value: String(items.filter((item) => item.status === "Active").length),
      tone: "green" as const,
    },
    {
      title: "Inactive Categories",
      value: String(items.filter((item) => item.status !== "Active").length),
      tone: "orange" as const,
    },
  ];

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q);
      const matchStatus = status === "all" || item.status === status;
      const matchParent =
        parent === "all" ||
        (parent === "none" && !item.parent_name) ||
        item.parent_name === parent;
      return matchQuery && matchStatus && matchParent;
    });
  }, [items, query, status, parent]);

  async function onDelete(id: string, name: string) {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await deleteCategory(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete category");
    }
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
            <span className="text-fb-ink">All Categories</span>
          </p>
        </div>

        <Link
          href="/categories/new"
          className="admin-btn admin-btn-primary uppercase tracking-wide"
        >
          + Add New Category
        </Link>
      </div>

      <CategoryTabs />

      {error ? (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <section className="mt-5 flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible xl:grid-cols-4">
        {stats.map((stat) => (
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
          </article>
        ))}
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_240px]">
        <div className="min-w-0">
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
              className={`mt-3 grid gap-2 lg:mt-0 lg:grid-cols-[1.3fr_0.8fr_1fr_auto] ${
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
                <option value="all">All Parents</option>
                <option value="none">No Parent</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                  setParent("all");
                }}
                className="h-11 rounded-xl border border-fb-line px-4 text-xs font-bold tracking-wide text-fb-charcoal uppercase"
              >
                Reset
              </button>
            </div>
          </section>

          <section className="admin-card mt-4 hidden overflow-hidden lg:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="bg-fb-cream/80 text-[11px] tracking-wide text-fb-mute uppercase">
                <tr>
                  <th className="px-3 py-3 font-semibold">Category</th>
                  <th className="w-[18%] px-2 py-3 font-semibold">Parent</th>
                  <th className="w-[12%] px-2 py-3 font-semibold">Subs</th>
                  <th className="w-[14%] px-2 py-3 font-semibold">Status</th>
                  <th className="w-[16%] px-2 py-3 font-semibold">Date</th>
                  <th className="w-12 px-2 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="px-3 py-8 text-fb-mute" colSpan={6}>
                      Loading categories...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td className="px-3 py-8 text-fb-mute" colSpan={6}>
                      No categories yet. Add the first one.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="border-t border-fb-line/80">
                      <td className="min-w-0 px-3 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                            style={{ backgroundColor: categoryTone(item.name) }}
                          >
                            {item.name.slice(0, 1)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-fb-ink">
                              {item.name}
                            </p>
                            <p className="truncate text-xs text-fb-mute">
                              /{item.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="truncate px-2 py-3 text-fb-mute">
                        {item.parent_name ?? "—"}
                      </td>
                      <td className="px-2 py-3 font-medium text-fb-ink">
                        {item.subcategories}
                      </td>
                      <td className="px-2 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            statusStyles[item.status as keyof typeof statusStyles] ||
                            statusStyles.Inactive
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="truncate px-2 py-3 text-xs text-fb-mute">
                        {formatCategoryDate(item.created_at)}
                      </td>
                      <td className="px-2 py-3 text-right">
                        <CategoryActions
                          id={item.id}
                          name={item.name}
                          onDelete={onDelete}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>

          <section className="mt-4 space-y-3 lg:hidden">
            {filtered.map((item) => (
              <article key={item.id} className="admin-card p-4">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                    style={{ backgroundColor: categoryTone(item.name) }}
                  >
                    {item.name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-fb-ink">{item.name}</p>
                    <p className="text-xs text-fb-mute">/{item.slug}</p>
                    <p className="mt-2 text-xs text-fb-mute">
                      Subcategories: {item.subcategories}
                    </p>
                    <div className="mt-3">
                      <CategoryActions
                        id={item.id}
                        name={item.name}
                        onDelete={onDelete}
                      />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="admin-card p-4 text-center">
            <h2 className="text-sm font-semibold text-fb-ink">Add New Category</h2>
            <p className="mt-1 text-xs text-fb-mute">
              Create a shop category. It will show on the website.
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
                <li key={tip} className="flex gap-2 text-xs leading-relaxed text-fb-mute">
                  <span className="mt-0.5 text-fb-pink">✓</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}
