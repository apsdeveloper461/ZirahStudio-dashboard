"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  categoryTone,
  deleteProduct,
  fetchCategories,
  fetchProducts,
  formatProductDate,
  type Category,
  type Product,
} from "@/app/lib/api";
import ProductActions from "./ProductActions";
import ProductImportPanel from "./ProductImportPanel";
import ProductPreviewModal from "./ProductPreviewModal";

const stockStyles: Record<string, string> = {
  "In Stock": "text-fb-ink",
  "Low Stock": "text-fb-orange",
  "Out of Stock": "text-fb-red",
};

const statusStyles: Record<string, string> = {
  Active: "text-fb-green",
  Inactive: "text-fb-ink",
  Draft: "text-fb-mute",
};

function money(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK")}`;
}

export default function ProductsPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [stock, setStock] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [preview, setPreview] = useState<Product | null>(null);

  const load = useCallback(async () => {
    try {
      setError("");
      const [{ items: next }, cats] = await Promise.all([
        fetchProducts(),
        fetchCategories("parent"),
      ]);
      setItems(next);
      setCategories(cats.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load products");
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
    { title: "Total Products", value: String(items.length), dot: "#14b8a6" },
    {
      title: "Active Products",
      value: String(items.filter((item) => item.status === "Active").length),
      dot: "#22c55e",
    },
    {
      title: "Inactive Products",
      value: String(items.filter((item) => item.status !== "Active").length),
      dot: "#f59e0b",
    },
    {
      title: "Out of Stock",
      value: String(items.filter((item) => item.stock_status === "Out of Stock").length),
      dot: "#3b82f6",
    },
    {
      title: "In Stock",
      value: String(items.filter((item) => item.stock_status === "In Stock").length),
      dot: "#8b5cf6",
    },
  ];

  const filtered = useMemo(() => {
    return items.filter((product) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        (product.sku || "").toLowerCase().includes(q);
      const ids = product.category_ids?.length
        ? product.category_ids
        : product.category_id
          ? [product.category_id]
          : [];
      const matchCategory =
        category === "all" ||
        ids.includes(category) ||
        ids.some(
          (id) => categories.find((item) => item.id === id)?.parent_id === category,
        );
      const matchStatus = status === "all" || product.status === status;
      const matchStock = stock === "all" || product.stock_status === stock;
      return matchQuery && matchCategory && matchStatus && matchStock;
    });
  }, [items, query, category, status, stock, categories]);

  async function onDelete(id: string, name: string) {
    if (!window.confirm(`Delete product "${name}"?`)) return;
    try {
      await deleteProduct(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete product");
    }
  }

  function resetFilters() {
    setQuery("");
    setCategory("all");
    setStatus("all");
    setStock("all");
  }

  return (
    <main className="bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Products
          </h1>
          <p className="mt-2 text-[13px] text-fb-mute">
            <Link href="/" className="hover:text-fb-ink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Products</span>
          </p>
          <p className="mt-2 max-w-xl text-[13px] text-fb-mute">
            Download the Excel template, fill one product per row, then Import.
            Products save as drafts. Add photos later from Edit Product.
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <div className="flex flex-wrap justify-end gap-2">
            <Link href="/products/new" className="admin-btn admin-btn-muted uppercase tracking-wide">
              Add New Product
            </Link>
            <ProductImportPanel onImported={load} />
          </div>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <article
            key={stat.title}
            className="rounded-[10px] border border-fb-line bg-white px-4 py-4"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: stat.dot }}
              />
            </div>
            <p className="mt-3 text-[13px] text-fb-mute">{stat.title}</p>
            <p className="mt-1 text-[26px] leading-none font-bold text-fb-ink">
              {stat.value}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-5">
        <div className="mb-2 flex items-center justify-between lg:hidden">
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
          className={`grid gap-2 lg:grid-cols-[1.5fr_repeat(3,0.85fr)_auto] lg:items-center ${
            filtersOpen ? "grid" : "hidden lg:grid"
          }`}
        >
          <label className="relative block">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fb-mute">
              ⌕
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by product name, SKU..."
              className="h-10 w-full rounded-lg border border-fb-line bg-white pr-3 pl-9 text-[13px] outline-none focus:border-fb-pink"
            />
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] text-fb-charcoal outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] text-fb-charcoal outline-none"
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="h-10 rounded-lg border border-fb-line bg-white px-3 text-[13px] text-fb-charcoal outline-none"
          >
            <option value="all">All Stock Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="admin-btn uppercase tracking-wide"
          >
            Reset
          </button>
        </div>
      </section>

      <section className="mt-5 hidden overflow-hidden rounded-[10px] border border-fb-line lg:block">
        <table className="w-full table-fixed text-left text-[13px]">
          <thead className="border-b border-fb-line text-[11px] tracking-wide text-fb-mute uppercase">
            <tr>
              <th className="w-[28%] px-4 py-3 font-semibold">Product</th>
              <th className="w-[12%] px-3 py-3 font-semibold">SKU</th>
              <th className="w-[14%] px-3 py-3 font-semibold">Category</th>
              <th className="w-[12%] px-3 py-3 font-semibold">Price</th>
              <th className="w-[10%] px-3 py-3 font-semibold">Stock</th>
              <th className="w-[10%] px-3 py-3 font-semibold">Status</th>
              <th className="w-[14%] px-3 py-3 font-semibold">Date Added</th>
              <th className="w-[8%] px-3 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-fb-mute">
                  Loading products...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-fb-mute">
                  No products yet. Add one to show it on the website.
                </td>
              </tr>
            ) : (
              filtered.map((product) => (
                <tr key={product.id} className="border-b border-fb-line last:border-b-0">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-fb-ink"
                          style={{ backgroundColor: categoryTone(product.name) }}
                        >
                          {product.name.slice(0, 1)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-fb-ink">{product.name}</p>
                        <p className="text-[12px] text-fb-mute">
                          {product.sizes.slice(0, 3).join(", ") || "No sizes"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-fb-mute">{product.sku || "—"}</td>
                  <td className="px-3 py-3.5">
                    <p className="font-medium text-fb-ink">
                      {product.category_links?.length
                        ? product.category_links
                            .filter((item) => !item.parent_id)
                            .map((item) => item.name)
                            .join(", ") ||
                          product.parent_category_name ||
                          product.category_name ||
                          "—"
                        : product.parent_category_name || product.category_name || "—"}
                    </p>
                    {product.category_links?.some((item) => item.parent_id) ? (
                      <p className="text-[12px] text-fb-mute">
                        {product.category_links
                          .filter((item) => item.parent_id)
                          .map((item) => item.name)
                          .join(", ")}
                      </p>
                    ) : product.parent_category_name && product.category_name ? (
                      <p className="text-[12px] text-fb-mute">{product.category_name}</p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="font-semibold text-fb-ink">
                      {money(product.sale_price || product.price)}
                    </p>
                    {product.pack_qty && product.pack_qty >= 2 ? (
                      <p className="text-[12px] text-fb-pink">
                        {product.pack_qty} items
                        {product.pack_display === "unit" && product.sale_price
                          ? ` · Rs ${Math.round(product.sale_price / product.pack_qty).toLocaleString("en-PK")} each`
                          : ""}
                      </p>
                    ) : product.sale_price ? (
                      <p className="text-[12px] text-fb-mute line-through">
                        {money(product.price)}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="font-medium text-fb-ink">{product.stock}</p>
                    <p className={`text-[12px] font-medium ${stockStyles[product.stock_status] || ""}`}>
                      {product.stock_status}
                    </p>
                  </td>
                  <td className="px-3 py-3.5">
                    <span className={`text-[13px] font-semibold ${statusStyles[product.status] || ""}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-[12px] text-fb-mute">
                    {formatProductDate(product.created_at)}
                  </td>
                  <td className="px-3 py-3.5">
                    <ProductActions
                      id={product.id}
                      name={product.name}
                      slug={product.slug}
                      onPreview={() => setPreview(product)}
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
        {filtered.map((product) => (
          <article key={product.id} className="rounded-[10px] border border-fb-line p-4">
            <div className="flex items-start gap-3">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
                  style={{ backgroundColor: categoryTone(product.name) }}
                >
                  {product.name.slice(0, 1)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-fb-ink">{product.name}</p>
                    <p className="text-xs text-fb-mute">{product.sku || "No SKU"}</p>
                  </div>
                  <ProductActions
                    id={product.id}
                    name={product.name}
                    slug={product.slug}
                    onPreview={() => setPreview(product)}
                    onDelete={onDelete}
                  />
                </div>
                <p className="mt-1 text-xs text-fb-mute">
                  {product.category_name || "Uncategorized"}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-fb-ink">
                    {money(product.sale_price || product.price)}
                  </p>
                  <span className={`text-xs font-semibold ${statusStyles[product.status] || ""}`}>
                    {product.status}
                  </span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <p className="mt-4 text-[13px] text-fb-mute">
        Showing {filtered.length} of {items.length} products
      </p>

      {preview ? (
        <ProductPreviewModal product={preview} onClose={() => setPreview(null)} />
      ) : null}
    </main>
  );
}
