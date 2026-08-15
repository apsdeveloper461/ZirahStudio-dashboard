"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { subcategoryTips } from "@/app/data/subcategories";
import {
  categoryTone,
  deleteCategory,
  fetchCategories,
  formatCategoryDate,
  type Category,
} from "@/app/lib/api";
import CategoryActions from "./CategoryActions";
import CategoryTabs from "./CategoryTabs";

const statusStyles = {
  Active: "bg-emerald-50 text-fb-green",
  Inactive: "bg-fb-pink-wash text-fb-pink",
  Draft: "bg-gray-100 text-gray-600",
};

export default function SubcategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [parents, setParents] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [parent, setParent] = useState("all");
  const [status, setStatus] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setError("");
      const [subs, top] = await Promise.all([
        fetchCategories("sub"),
        fetchCategories("parent"),
      ]);
      setItems(subs.items);
      setParents(top.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load subcategories");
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

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q);
      const matchParent = parent === "all" || item.parent_id === parent;
      const matchStatus = status === "all" || item.status === status;
      return matchQuery && matchParent && matchStatus;
    });
  }, [items, query, parent, status]);

  async function onDelete(id: string, name: string) {
    if (!window.confirm(`Delete subcategory "${name}"?`)) return;
    try {
      await deleteCategory(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete subcategory");
    }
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

        <Link
          href="/categories/new?type=sub"
          className="admin-btn admin-btn-primary uppercase tracking-wide"
        >
          + Add New Subcategory
        </Link>
      </div>

      <CategoryTabs />

      {error ? (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <section className="mt-5 grid gap-3 sm:grid-cols-3">
        <article className="admin-card p-4">
          <p className="text-xs text-fb-mute">Total Subcategories</p>
          <p className="mt-1 text-2xl font-bold text-fb-ink">{items.length}</p>
        </article>
        <article className="admin-card p-4">
          <p className="text-xs text-fb-mute">Active</p>
          <p className="mt-1 text-2xl font-bold text-fb-ink">
            {items.filter((item) => item.status === "Active").length}
          </p>
        </article>
        <article className="admin-card p-4">
          <p className="text-xs text-fb-mute">Parent Categories</p>
          <p className="mt-1 text-2xl font-bold text-fb-ink">{parents.length}</p>
        </article>
      </section>

      <section className="admin-card mt-4 p-3 sm:p-4">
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
          className={`mt-3 grid gap-2 lg:mt-0 lg:grid-cols-[1.3fr_0.9fr_0.8fr_auto] ${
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
            {parents.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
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
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setParent("all");
              setStatus("all");
            }}
            className="admin-btn uppercase tracking-wide"
          >
            Reset
          </button>
        </div>
      </section>

      <section className="admin-card mt-4 hidden overflow-hidden lg:block">
        <table className="w-full table-fixed text-left text-[13px]">
          <thead className="bg-[#fafafa] text-[11px] tracking-wide text-fb-mute uppercase">
            <tr>
              <th className="px-3 py-3 font-semibold">Subcategory</th>
              <th className="w-[22%] px-2 py-3 font-semibold">Parent</th>
              <th className="w-[14%] px-2 py-3 font-semibold">Status</th>
              <th className="w-[18%] px-2 py-3 font-semibold">Date</th>
              <th className="w-12 px-2 py-3 text-right font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-3 py-8 text-fb-mute" colSpan={5}>
                  Loading subcategories...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td className="px-3 py-8 text-fb-mute" colSpan={5}>
                  No subcategories yet. Add one under a parent category.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="border-t border-fb-line">
                  <td className="min-w-0 px-3 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                        style={{ backgroundColor: categoryTone(item.name) }}
                      >
                        {item.name.slice(0, 1)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-fb-ink">{item.name}</p>
                        <p className="truncate text-[12px] text-fb-mute">/{item.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="truncate px-2 py-3 text-fb-mute">{item.parent_name}</td>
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
                  <td className="px-2 py-3 text-[12px] text-fb-mute">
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
            <p className="font-semibold text-fb-ink">{item.name}</p>
            <p className="text-xs text-fb-mute">Parent: {item.parent_name}</p>
            <div className="mt-3">
              <CategoryActions
                id={item.id}
                name={item.name}
                onDelete={onDelete}
              />
            </div>
          </article>
        ))}
      </section>

      <aside className="admin-card mt-4 p-4">
        <h2 className="text-sm font-semibold text-fb-ink">Subcategory Tips</h2>
        <ul className="mt-3 space-y-2">
          {subcategoryTips.map((tip) => (
            <li key={tip} className="flex gap-2 text-xs leading-relaxed text-fb-mute">
              <span className="mt-0.5 text-fb-pink">✓</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </aside>
    </main>
  );
}
