"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { subcategoryTips } from "@/app/data/subcategories";
import {
  bulkCategories,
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
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setError("");
      const [subs, top] = await Promise.all([
        fetchCategories("sub"),
        fetchCategories("parent"),
      ]);
      setItems(subs.items);
      setParents(top.items);
      setSelected((list) =>
        list.filter((id) => subs.items.some((item) => item.id === id)),
      );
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

  const grouped = useMemo(() => {
    const groups = new Map<
      string,
      { id: string; name: string; items: Category[] }
    >();

    for (const top of parents) {
      groups.set(top.id, { id: top.id, name: top.name, items: [] });
    }

    for (const item of filtered) {
      const id = item.parent_id || "none";
      const existing = groups.get(id);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.set(id, {
          id,
          name: item.parent_name || "No parent",
          items: [item],
        });
      }
    }

    return [...groups.values()].filter((group) => group.items.length > 0);
  }, [filtered, parents]);

  const [collapsed, setCollapsed] = useState<string[]>([]);

  function isCollapsed(id: string) {
    return collapsed.includes(id);
  }

  function toggleGroup(id: string) {
    setCollapsed((list) =>
      list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
    );
  }

  function expandAll() {
    setCollapsed([]);
  }

  function collapseAll() {
    setCollapsed(grouped.map((group) => group.id));
  }

  function toggleGroupSelect(ids: string[]) {
    const allOn = ids.length > 0 && ids.every((id) => selected.includes(id));
    if (allOn) {
      setSelected((list) => list.filter((id) => !ids.includes(id)));
      return;
    }
    setSelected((list) => [...new Set([...list, ...ids])]);
  }

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((item) => selected.includes(item.id));

  function toggleOne(id: string) {
    setSelected((list) =>
      list.includes(id) ? list.filter((item) => item !== id) : [...list, id],
    );
  }

  function toggleAllVisible() {
    if (allVisibleSelected) {
      const visible = new Set(filtered.map((item) => item.id));
      setSelected((list) => list.filter((id) => !visible.has(id)));
      return;
    }
    setSelected((list) => [
      ...new Set([...list, ...filtered.map((item) => item.id)]),
    ]);
  }

  async function onDelete(id: string, name: string) {
    if (!window.confirm(`Delete subcategory "${name}"?`)) return;
    try {
      await deleteCategory(id);
      setSelected((list) => list.filter((item) => item !== id));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete subcategory");
    }
  }

  async function onStatus(id: string, nextStatus: "Active" | "Inactive") {
    try {
      setError("");
      await bulkCategories(
        [id],
        nextStatus === "Active" ? "activate" : "deactivate",
      );
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update subcategory",
      );
    }
  }

  async function runBulk(action: "activate" | "deactivate" | "delete") {
    if (!selected.length || busy) return;
    const noun = selected.length === 1 ? "subcategory" : "subcategories";
    const labels = {
      activate: `Set ${selected.length} ${noun} to Active?`,
      deactivate: `Set ${selected.length} ${noun} to Inactive?`,
      delete: `Delete ${selected.length} ${noun}? This cannot be undone.`,
    };
    if (!window.confirm(labels[action])) return;
    try {
      setBusy(true);
      setError("");
      await bulkCategories(selected, action);
      setSelected([]);
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update subcategories",
      );
    } finally {
      setBusy(false);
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

      {selected.length ? (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-fb-pink/30 bg-fb-pink-mist/70 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-fb-ink">
            {selected.length} selected
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void runBulk("activate")}
              className="h-9 rounded-xl bg-emerald-600 px-3 text-xs font-bold tracking-wide text-white uppercase disabled:opacity-60"
            >
              Set Active
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void runBulk("deactivate")}
              className="h-9 rounded-xl border border-fb-line bg-white px-3 text-xs font-bold tracking-wide text-fb-ink uppercase disabled:opacity-60"
            >
              Set Inactive
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void runBulk("delete")}
              className="h-9 rounded-xl bg-rose-600 px-3 text-xs font-bold tracking-wide text-white uppercase disabled:opacity-60"
            >
              Delete
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setSelected([])}
              className="h-9 rounded-xl px-3 text-xs font-bold tracking-wide text-fb-mute uppercase disabled:opacity-60"
            >
              Clear
            </button>
          </div>
        </div>
      ) : null}

      {grouped.length > 0 && !loading ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={expandAll}
            className="h-9 rounded-xl border border-fb-line bg-white px-3 text-xs font-bold tracking-wide text-fb-ink uppercase"
          >
            Expand all
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="h-9 rounded-xl border border-fb-line bg-white px-3 text-xs font-bold tracking-wide text-fb-ink uppercase"
          >
            Collapse all
          </button>
        </div>
      ) : null}

      <section className="admin-card mt-4 hidden overflow-visible lg:block">
        <table className="w-full table-fixed text-left text-[13px]">
          <thead className="bg-[#fafafa] text-[11px] tracking-wide text-fb-mute uppercase">
            <tr>
              <th className="w-10 px-3 py-3">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleAllVisible}
                  aria-label="Select all visible subcategories"
                  className="h-4 w-4 rounded border-fb-line accent-fb-pink"
                />
              </th>
              <th className="px-3 py-3 font-semibold">Subcategory</th>
              <th className="w-[18%] px-2 py-3 font-semibold">Parent</th>
              <th className="w-[12%] px-2 py-3 font-semibold">Products</th>
              <th className="w-[12%] px-2 py-3 font-semibold">Status</th>
              <th className="w-[16%] px-2 py-3 font-semibold">Date</th>
              <th className="w-12 px-2 py-3 text-right font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-3 py-8 text-fb-mute" colSpan={7}>
                  Loading subcategories...
                </td>
              </tr>
            ) : grouped.length === 0 ? (
              <tr>
                <td className="px-3 py-8 text-fb-mute" colSpan={7}>
                  No subcategories yet. Add one under a parent category.
                </td>
              </tr>
            ) : (
              grouped.map((group) => {
                const groupIds = group.items.map((item) => item.id);
                const groupSelected =
                  groupIds.length > 0 &&
                  groupIds.every((id) => selected.includes(id));
                const open = !isCollapsed(group.id);
                return (
                  <Fragment key={group.id}>
                    <tr className="border-t border-fb-line bg-fb-cream/90">
                      <td className="px-3 py-2.5">
                        <input
                          type="checkbox"
                          checked={groupSelected}
                          onChange={() => toggleGroupSelect(groupIds)}
                          aria-label={`Select all in ${group.name}`}
                          className="h-4 w-4 rounded border-fb-line accent-fb-pink"
                        />
                      </td>
                      <td className="px-2 py-2.5" colSpan={6}>
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.id)}
                          className="flex w-full items-center gap-2 text-left"
                          aria-expanded={open}
                        >
                          <span
                            className={`inline-block text-[10px] text-fb-pink transition ${
                              open ? "rotate-90" : ""
                            }`}
                          >
                            ▶
                          </span>
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                            style={{ backgroundColor: categoryTone(group.name) }}
                          >
                            {group.name.slice(0, 1)}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-semibold text-fb-ink">
                              {group.name}
                            </span>
                            <span className="block text-[11px] text-fb-mute">
                              {group.items.length} subcategor
                              {group.items.length === 1 ? "y" : "ies"} ·{" "}
                              {group.items.reduce(
                                (sum, item) => sum + (item.product_count ?? 0),
                                0,
                              )}{" "}
                              products
                            </span>
                          </span>
                        </button>
                      </td>
                    </tr>
                    {open
                      ? group.items.map((item) => (
                          <tr key={item.id} className="border-t border-fb-line/70">
                            <td className="px-3 py-3">
                              <input
                                type="checkbox"
                                checked={selected.includes(item.id)}
                                onChange={() => toggleOne(item.id)}
                                aria-label={`Select ${item.name}`}
                                className="h-4 w-4 rounded border-fb-line accent-fb-pink"
                              />
                            </td>
                            <td className="min-w-0 px-3 py-3">
                              <div className="flex min-w-0 items-center gap-2.5 pl-6">
                                <span
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                                  style={{
                                    backgroundColor: categoryTone(item.name),
                                  }}
                                >
                                  {item.name.slice(0, 1)}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-fb-ink">
                                    {item.name}
                                  </p>
                                  <p className="truncate text-[12px] text-fb-mute">
                                    /{item.slug}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="truncate px-2 py-3 text-fb-mute">
                              {item.parent_name}
                            </td>
                            <td className="px-2 py-3 font-medium text-fb-ink">
                              {item.product_count ?? 0}
                            </td>
                            <td className="px-2 py-3">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  statusStyles[
                                    item.status as keyof typeof statusStyles
                                  ] || statusStyles.Inactive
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
                                status={item.status}
                                onDelete={onDelete}
                                onStatus={onStatus}
                              />
                            </td>
                          </tr>
                        ))
                      : null}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </section>

      <section className="mt-4 space-y-3 lg:hidden">
        {grouped.map((group) => {
          const groupIds = group.items.map((item) => item.id);
          const groupSelected =
            groupIds.length > 0 &&
            groupIds.every((id) => selected.includes(id));
          const open = !isCollapsed(group.id);
          return (
            <article key={group.id} className="admin-card overflow-hidden p-0">
              <div className="flex items-center gap-3 bg-fb-cream/80 px-4 py-3">
                <input
                  type="checkbox"
                  checked={groupSelected}
                  onChange={() => toggleGroupSelect(groupIds)}
                  aria-label={`Select all in ${group.name}`}
                  className="h-4 w-4 shrink-0 rounded border-fb-line accent-fb-pink"
                />
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  aria-expanded={open}
                >
                  <span
                    className={`inline-block text-[10px] text-fb-pink transition ${
                      open ? "rotate-90" : ""
                    }`}
                  >
                    ▶
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-fb-ink">
                      {group.name}
                    </span>
                    <span className="block text-[11px] text-fb-mute">
                      {group.items.length} subcategor
                      {group.items.length === 1 ? "y" : "ies"} ·{" "}
                      {group.items.reduce(
                        (sum, item) => sum + (item.product_count ?? 0),
                        0,
                      )}{" "}
                      products
                    </span>
                  </span>
                </button>
              </div>
              {open
                ? group.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 border-t border-fb-line px-4 py-3"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(item.id)}
                        onChange={() => toggleOne(item.id)}
                        aria-label={`Select ${item.name}`}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-fb-line accent-fb-pink"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-fb-ink">{item.name}</p>
                            <p className="text-xs text-fb-mute">/{item.slug}</p>
                            <p className="mt-1 text-xs text-fb-mute">
                              Products: {item.product_count ?? 0}
                            </p>
                          </div>
                          <span
                            className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              statusStyles[
                                item.status as keyof typeof statusStyles
                              ] || statusStyles.Inactive
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <div className="mt-3">
                          <CategoryActions
                            id={item.id}
                            name={item.name}
                            status={item.status}
                            onDelete={onDelete}
                            onStatus={onStatus}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                : null}
            </article>
          );
        })}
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
