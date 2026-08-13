"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  orderCategories,
  type OrderCategory,
} from "@/app/data/categoryOrder";

function moveItem<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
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
          className="flex h-5 w-5 items-center justify-center rounded text-[10px] text-fb-mute disabled:opacity-30 hover:bg-[#f3f4f6]"
        >
          ▲
        </button>
        <button
          type="button"
          aria-label="Move down"
          disabled={isLast}
          onClick={onMoveDown}
          className="flex h-5 w-5 items-center justify-center rounded text-[10px] text-fb-mute disabled:opacity-30 hover:bg-[#f3f4f6]"
        >
          ▼
        </button>
      </div>

      <span className="cursor-grab text-fb-mute select-none" title="Drag handle">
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
  const [items, setItems] = useState<OrderCategory[]>(orderCategories);
  const [expandedIds, setExpandedIds] = useState<string[]>(["panties"]);

  const previewList = useMemo(() => {
    const rows: { id: string; label: string; tone: string; index: string }[] =
      [];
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

  function expandAll() {
    setExpandedIds(
      items.filter((item) => item.children?.length).map((item) => item.id),
    );
  }

  function collapseAll() {
    setExpandedIds([]);
  }

  function resetOrder() {
    setItems(orderCategories);
    setExpandedIds(["panties"]);
  }

  function moveParent(from: number, to: number) {
    setItems((list) => moveItem(list, from, to));
  }

  function moveChild(parentId: string, from: number, to: number) {
    setItems((list) =>
      list.map((item) => {
        if (item.id !== parentId || !item.children) return item;
        return { ...item, children: moveItem(item.children, from, to) };
      }),
    );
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
            ↺ Reset to Default
          </button>
          <button type="button" className="admin-btn admin-btn-primary">
            💾 Save Order
          </button>
        </div>
      </div>

      <div className="mt-5 flex gap-3 rounded-[10px] border border-[#ddd6fe] bg-[#f5f3ff] px-4 py-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8b5cf6] text-[11px] font-bold text-white">
          i
        </span>
        <div>
          <p className="text-[13px] font-semibold text-[#5b21b6]">
            Drag & Drop to Reorder
          </p>
          <p className="mt-0.5 text-[12px] text-[#6d28d9]">
            Drag categories and subcategories to change their order. The changes
            will reflect on the frontend.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_0.85fr]">
        {/* Manage list */}
        <section className="admin-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fb-line px-4 py-3">
            <h2 className="text-[15px] font-semibold text-fb-ink">
              Manage Category Order
            </h2>
            <div className="flex items-center gap-3 text-[12px] font-semibold text-fb-pink">
              <button type="button" onClick={expandAll} className="hover:underline">
                Expand All
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="hover:underline"
              >
                Collapse All
              </button>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto] gap-2 border-b border-fb-line px-4 py-2 text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
            <span>Category</span>
            <span className="pr-10">Status</span>
          </div>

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

                  {open && item.children?.length ? (
                    <>
                      {item.children.map((child, childIndex) => (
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
                          href="/categories/new"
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
        </section>

        {/* Preview */}
        <aside className="space-y-4">
          <section className="admin-card p-4">
            <h2 className="text-[15px] font-semibold text-fb-ink">
              Frontend Preview
            </h2>
            <p className="mt-1 text-[12px] text-fb-mute">
              This is how categories will appear on your website.
            </p>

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
          </section>

          <section className="rounded-[10px] border border-[#ddd6fe] bg-[#f5f3ff] p-4">
            <h3 className="text-[13px] font-semibold text-[#5b21b6]">
              How it works?
            </h3>
            <ol className="mt-2 space-y-1.5 text-[12px] text-[#6d28d9]">
              <li>1. Use ▲ ▼ buttons to change category position.</li>
              <li>2. Expand a category to reorder its subcategories.</li>
              <li>3. Click Save Order to update the website menu.</li>
            </ol>
          </section>
        </aside>
      </div>
    </main>
  );
}
