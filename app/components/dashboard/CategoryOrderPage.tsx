"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  categoryTone,
  fetchCategories,
  reorderCategories,
  type Category,
} from "@/app/lib/api";
import CategoryTabs from "./CategoryTabs";

type OrderCategory = {
  id: string;
  name: string;
  count: number;
  status: string;
  tone: string;
  children?: OrderCategory[];
};

function moveItem<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function toTree(items: Category[]): OrderCategory[] {
  const parents = items
    .filter((item) => !item.parent_id)
    .sort((a, b) => a.sort_order - b.sort_order);

  return parents.map((parent) => ({
    id: parent.id,
    name: parent.name,
    count: items.filter((item) => item.parent_id === parent.id).length,
    status: parent.status,
    tone: categoryTone(parent.name),
    children: items
      .filter((item) => item.parent_id === parent.id)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((child) => ({
        id: child.id,
        name: child.name,
        count: 0,
        status: child.status,
        tone: categoryTone(child.name),
      })),
  }));
}

function CategoryRow({
  item,
  depth,
  expanded,
  onToggle,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: {
  item: OrderCategory;
  depth: number;
  expanded: boolean;
  onToggle: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const hasChildren = Boolean(item.children?.length);

  return (
    <div
      className={`flex items-center gap-2 border-b border-fb-line px-3 py-3 last:border-b-0 sm:gap-3 sm:px-4 ${
        depth > 0 ? "bg-[#fafafa]" : "bg-white"
      }`}
      style={{ paddingLeft: `${12 + depth * 20}px` }}
    >
      <div className="flex shrink-0 flex-col gap-0.5">
        <button
          type="button"
          aria-label="Move up"
          disabled={isFirst}
          onClick={onMoveUp}
          className="flex h-5 w-5 items-center justify-center rounded text-[10px] text-fb-mute hover:bg-[#f3f4f6] disabled:opacity-30"
        >
          ▲
        </button>
        <button
          type="button"
          aria-label="Move down"
          disabled={isLast}
          onClick={onMoveDown}
          className="flex h-5 w-5 items-center justify-center rounded text-[10px] text-fb-mute hover:bg-[#f3f4f6] disabled:opacity-30"
        >
          ▼
        </button>
      </div>

      <span className="text-fb-mute select-none" title="Reorder with arrows">
        ⠿
      </span>

      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-fb-ink"
        style={{ backgroundColor: item.tone }}
      >
        {item.name.slice(0, 1)}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[13px] font-semibold text-fb-ink">{item.name}</p>
          <span className="rounded-full bg-[#f3f4f6] px-2 py-0.5 text-[11px] font-medium text-fb-mute">
            {item.count}
          </span>
        </div>
      </div>

      <span
        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
          item.status === "Active"
            ? "bg-emerald-50 text-fb-green"
            : "bg-[#f3f4f6] text-fb-mute"
        }`}
      >
        {item.status}
      </span>

      {hasChildren ? (
        <button
          type="button"
          onClick={onToggle}
          className="flex h-8 w-8 items-center justify-center rounded-md text-fb-mute hover:bg-[#f3f4f6]"
          aria-label={expanded ? "Collapse" : "Expand"}
        >
          {expanded ? "▾" : "▸"}
        </button>
      ) : (
        <span className="w-8" />
      )}
    </div>
  );
}

export default function CategoryOrderPage() {
  const [items, setItems] = useState<OrderCategory[]>([]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async (keepDirty = false) => {
    try {
      if (!keepDirty) setError("");
      const { items: next } = await fetchCategories("all");
      if (keepDirty) return;
      const tree = toTree(next);
      setItems(tree);
      setExpandedIds(tree.filter((item) => item.children?.length).map((item) => item.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    function refresh() {
      if (!dirty) load();
    }
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 8000);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(timer);
    };
  }, [dirty, load]);

  const previewList = useMemo(() => {
    const rows: { id: string; label: string; tone: string; index: string }[] = [];
    items.forEach((cat, i) => {
      rows.push({
        id: cat.id,
        label: cat.name,
        tone: cat.tone,
        index: String(i + 1),
      });
      if (expandedIds.includes(cat.id) && cat.children?.length) {
        cat.children.forEach((child, j) => {
          rows.push({
            id: child.id,
            label: child.name,
            tone: child.tone,
            index: `${i + 1}.${j + 1}`,
          });
        });
      }
    });
    return rows;
  }, [items, expandedIds]);

  function toggleExpand(id: string) {
    setExpandedIds((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );
  }

  function markMoved(next: OrderCategory[]) {
    setItems(next);
    setDirty(true);
    setMessage("");
  }

  function moveParent(from: number, to: number) {
    markMoved(moveItem(items, from, to));
  }

  function moveChild(parentId: string, from: number, to: number) {
    markMoved(
      items.map((item) => {
        if (item.id !== parentId || !item.children) return item;
        return { ...item, children: moveItem(item.children, from, to) };
      }),
    );
  }

  async function saveOrder() {
    try {
      setSaving(true);
      setError("");
      const payload: { id: string; sort_order: number }[] = [];
      items.forEach((parent, i) => {
        payload.push({ id: parent.id, sort_order: i });
        parent.children?.forEach((child, j) => {
          payload.push({ id: child.id, sort_order: j });
        });
      });
      await reorderCategories(payload);
      setDirty(false);
      setMessage("Order saved. Website menu will use this order.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save order");
    } finally {
      setSaving(false);
    }
  }

  async function resetOrder() {
    setDirty(false);
    setMessage("");
    setLoading(true);
    await load();
  }

  return (
    <main className="bg-fb-cream px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <Link href="/categories" className="hover:text-fb-ink">
              Categories
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Category Order</span>
          </p>
          <h1 className="mt-2 text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Category Order
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={resetOrder} className="admin-btn">
            ↺ Reset
          </button>
          <button
            type="button"
            disabled={saving || !dirty}
            onClick={saveOrder}
            className="admin-btn admin-btn-primary disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Order"}
          </button>
        </div>
      </div>

      <CategoryTabs />

      {error ? (
        <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}

      <div className="mt-5 flex gap-3 rounded-[10px] border border-[#ddd6fe] bg-[#f5f3ff] px-4 py-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8b5cf6] text-[11px] font-bold text-white">
          i
        </span>
        <div>
          <p className="text-[13px] font-semibold text-[#5b21b6]">
            Reorder with arrows
          </p>
          <p className="mt-0.5 text-[12px] text-[#6d28d9]">
            Move categories up or down, then click Save Order. The website menu
            uses this list.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_0.85fr]">
        <section className="admin-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fb-line px-4 py-3">
            <h2 className="text-[15px] font-semibold text-fb-ink">
              Manage Category Order
            </h2>
            <div className="flex items-center gap-3 text-[12px] font-semibold text-fb-pink">
              <button
                type="button"
                onClick={() =>
                  setExpandedIds(
                    items.filter((item) => item.children?.length).map((item) => item.id),
                  )
                }
                className="hover:underline"
              >
                Expand All
              </button>
              <button
                type="button"
                onClick={() => setExpandedIds([])}
                className="hover:underline"
              >
                Collapse All
              </button>
            </div>
          </div>

          {loading ? (
            <p className="px-4 py-8 text-sm text-fb-mute">Loading categories...</p>
          ) : items.length === 0 ? (
            <p className="px-4 py-8 text-sm text-fb-mute">
              No categories yet. Add one first.
            </p>
          ) : (
            <div>
              {items.map((item, index) => {
                const open = expandedIds.includes(item.id);
                return (
                  <div key={item.id}>
                    <CategoryRow
                      item={item}
                      depth={0}
                      expanded={open}
                      onToggle={() => toggleExpand(item.id)}
                      onMoveUp={() => moveParent(index, index - 1)}
                      onMoveDown={() => moveParent(index, index + 1)}
                      isFirst={index === 0}
                      isLast={index === items.length - 1}
                    />

                    {open ? (
                      <>
                        {item.children?.map((child, childIndex) => (
                          <CategoryRow
                            key={child.id}
                            item={child}
                            depth={1}
                            expanded={false}
                            onToggle={() => undefined}
                            onMoveUp={() =>
                              moveChild(item.id, childIndex, childIndex - 1)
                            }
                            onMoveDown={() =>
                              moveChild(item.id, childIndex, childIndex + 1)
                            }
                            isFirst={childIndex === 0}
                            isLast={childIndex === (item.children?.length ?? 0) - 1}
                          />
                        ))}
                        <div className="border-b border-fb-line bg-[#fafafa] px-4 py-2 pl-14">
                          <Link
                            href={`/categories/new?type=sub&parent=${item.id}`}
                            className="inline-flex h-9 items-center rounded-lg border border-dashed border-fb-pink px-3 text-[12px] font-semibold text-fb-pink hover:bg-fb-pink-wash"
                          >
                            + Add Subcategory
                          </Link>
                        </div>
                      </>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="admin-card p-4">
            <h2 className="text-[15px] font-semibold text-fb-ink">
              Frontend Preview
            </h2>
            <p className="mt-1 text-[12px] text-fb-mute">
              This is how categories will appear on your website.
            </p>

            {previewList.length === 0 ? (
              <p className="mt-4 text-[13px] text-fb-mute">Nothing to preview yet.</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {previewList.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-center gap-2.5 rounded-lg border border-fb-line px-2.5 py-2"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fb-pink text-[10px] font-bold text-white">
                      {row.index}
                    </span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[11px] font-bold"
                      style={{ backgroundColor: row.tone }}
                    >
                      {row.label.slice(0, 1)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-fb-ink">
                      {row.label}
                    </span>
                    <span className="text-fb-mute">›</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[10px] border border-[#ddd6fe] bg-[#f5f3ff] p-4">
            <h3 className="text-[13px] font-semibold text-[#5b21b6]">
              How it works?
            </h3>
            <ol className="mt-2 space-y-1.5 text-[12px] text-[#6d28d9]">
              <li>1. Use ▲ ▼ to change position.</li>
              <li>2. Expand a category to reorder subcategories.</li>
              <li>3. Click Save Order to update the website menu.</li>
            </ol>
          </section>
        </aside>
      </div>
    </main>
  );
}
