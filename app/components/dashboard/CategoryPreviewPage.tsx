"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  categoryTone,
  deleteCategory,
  fetchCategories,
  fetchCategory,
  formatCategoryDate,
  type Category,
} from "@/app/lib/api";
import CategoryTabs from "./CategoryTabs";
import { frontendCategoryUrl } from "./CategoryActions";

export default function CategoryPreviewPage({ categoryId }: { categoryId: string }) {
  const [item, setItem] = useState<Category | null>(null);
  const [subs, setSubs] = useState<Category[]>([]);
  const [siteUrl, setSiteUrl] = useState("#");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [{ item: category }, all] = await Promise.all([
          fetchCategory(categoryId),
          fetchCategories("all"),
        ]);
        setItem(category);
        setSubs(all.items.filter((row) => row.parent_id === category.id));
        const parent = all.items.find((row) => row.id === category.parent_id);
        setSiteUrl(frontendCategoryUrl(category.slug, parent?.slug));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load category");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [categoryId]);

  async function onDelete() {
    if (!item) return;
    if (!window.confirm(`Delete category "${item.name}"?`)) return;
    await deleteCategory(item.id);
    window.location.href = item.parent_id ? "/subcategories" : "/categories";
  }

  if (loading) {
    return <main className="p-6 text-sm text-fb-mute">Loading preview...</main>;
  }

  if (error || !item) {
    return (
      <main className="p-6">
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error || "Category not found"}
        </p>
        <Link href="/categories" className="admin-btn mt-4 inline-flex">
          Back
        </Link>
      </main>
    );
  }

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-fb-mute">
            <Link href="/categories" className="hover:text-fb-pink">
              Categories
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Preview</span>
          </p>
          <h1 className="mt-2 text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            {item.name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/categories/${item.id}/edit`} className="admin-btn admin-btn-primary">
            Edit
          </Link>
          <a href={siteUrl} target="_blank" rel="noreferrer" className="admin-btn">
            View on website
          </a>
          <button type="button" onClick={onDelete} className="admin-btn">
            Delete
          </button>
        </div>
      </div>

      <CategoryTabs />

      <section className="admin-card mt-5 overflow-hidden">
        <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex min-h-[240px] items-center justify-center bg-fb-pink-wash">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                className="h-full max-h-[360px] w-full object-cover"
              />
            ) : (
              <span
                className="flex h-28 w-28 items-center justify-center rounded-full text-4xl font-bold text-fb-pink"
                style={{ backgroundColor: categoryTone(item.name) }}
              >
                {item.name.slice(0, 1)}
              </span>
            )}
          </div>
          <div className="p-5 sm:p-6">
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                item.status === "Active"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-fb-pink-wash text-fb-pink"
              }`}
            >
              {item.status}
            </span>
            <h2 className="mt-3 text-2xl font-bold text-fb-ink">{item.name}</h2>
            <p className="mt-1 text-sm text-fb-mute">/{item.slug}</p>
            <p className="mt-4 text-sm leading-relaxed text-fb-charcoal">
              {item.description || "No description yet."}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-fb-mute">Parent</dt>
                <dd className="font-semibold text-fb-ink">{item.parent_name || "Top level"}</dd>
              </div>
              <div>
                <dt className="text-fb-mute">Subcategories</dt>
                <dd className="font-semibold text-fb-ink">{subs.length}</dd>
              </div>
              <div>
                <dt className="text-fb-mute">Menu</dt>
                <dd className="font-semibold text-fb-ink">
                  {item.show_in_menu ? "Visible" : "Hidden"}
                </dd>
              </div>
              <div>
                <dt className="text-fb-mute">Added</dt>
                <dd className="font-semibold text-fb-ink">
                  {formatCategoryDate(item.created_at)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {subs.length ? (
        <section className="mt-4">
          <h3 className="text-sm font-semibold text-fb-ink">Subcategories</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {subs.map((sub) => (
              <Link
                key={sub.id}
                href={`/categories/${sub.id}/preview`}
                className="admin-card p-4 hover:border-fb-pink"
              >
                <p className="font-semibold text-fb-ink">{sub.name}</p>
                <p className="text-xs text-fb-mute">/{sub.slug}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
