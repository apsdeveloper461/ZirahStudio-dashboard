"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { adminProducts, productStats } from "@/app/data/products";

const stockStyles = {
  "In Stock": "text-fb-ink",
  "Low Stock": "text-fb-orange",
  "Out of Stock": "text-fb-red",
};

const statusStyles = {
  Active: "text-fb-green",
  Inactive: "text-fb-ink",
};

function money(value: number) {
  return `$${value.toFixed(2)}`;
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="text-[12px] tracking-tight text-fb-ink" aria-label={`${rating} stars`}>
      {"★".repeat(rating)}
      <span className="text-[#d1d5db]">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

export default function ProductsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [stock, setStock] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    return adminProducts.filter((product) => {
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q);
      const matchCategory =
        category === "all" || product.category === category;
      const matchStatus = status === "all" || product.status === status;
      const matchStock = stock === "all" || product.stockLabel === stock;
      return matchQuery && matchCategory && matchStatus && matchStock;
    });
  }, [query, category, status, stock]);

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
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="admin-btn">
            <span aria-hidden>↑</span> Export
          </button>
          <button type="button" className="admin-btn">
            <span aria-hidden>↓</span> Import
          </button>
          <Link href="/products/new" className="admin-btn admin-btn-muted uppercase tracking-wide">
            Add New Product
          </Link>
        </div>
      </div>

      {/* Stats - screenshot style: dots + % on top */}
      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {productStats.map((stat) => (
          <article
            key={stat.title}
            className="rounded-[10px] border border-fb-line bg-white px-4 py-4"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: stat.dot }}
              />
              <span
                className={`text-[12px] font-semibold ${
                  stat.up ? "text-fb-green" : "text-fb-red"
                }`}
              >
                {stat.up ? "↑" : "↓"} {stat.change}
              </span>
            </div>
            <p className="mt-3 text-[13px] text-fb-mute">{stat.title}</p>
            <p className="mt-1 text-[26px] leading-none font-bold text-fb-ink">
              {stat.value}
            </p>
            <p className="mt-2 text-[11px] text-fb-mute">vs last month</p>
          </article>
        ))}
      </section>

      {/* Filters */}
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
            <option value="Bras">Bras</option>
            <option value="Panties">Panties</option>
            <option value="Lingerie Sets">Lingerie Sets</option>
            <option value="Shapewear">Shapewear</option>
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

      {/* Desktop table */}
      <section className="mt-5 hidden overflow-hidden rounded-[10px] border border-fb-line lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-[13px]">
            <thead className="border-b border-fb-line text-[11px] tracking-wide text-fb-mute uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  <input type="checkbox" className="accent-fb-pink" />
                </th>
                <th className="px-3 py-3 font-semibold">Product</th>
                <th className="px-3 py-3 font-semibold">SKU</th>
                <th className="px-3 py-3 font-semibold">Category</th>
                <th className="px-3 py-3 font-semibold">Price</th>
                <th className="px-3 py-3 font-semibold">Stock</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Rating</th>
                <th className="px-3 py-3 font-semibold">Reviews</th>
                <th className="px-3 py-3 font-semibold">Date Added</th>
                <th className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className="border-b border-fb-line last:border-b-0">
                  <td className="px-4 py-3.5">
                    <input type="checkbox" className="accent-fb-pink" />
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-fb-ink"
                        style={{ backgroundColor: product.tone }}
                      >
                        {product.name.slice(0, 1)}
                      </span>
                      <div>
                        <p className="font-semibold text-fb-ink">{product.name}</p>
                        <p className="text-[12px] text-fb-mute">
                          Size: {product.size}, Color: {product.color}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-fb-mute">{product.sku}</td>
                  <td className="px-3 py-3.5">
                    <p className="font-medium text-fb-ink">{product.category}</p>
                    <p className="text-[12px] text-fb-mute">{product.subCategory}</p>
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="font-semibold text-fb-ink">
                      {money(product.price)}
                    </p>
                    {product.compareAt ? (
                      <p className="text-[12px] text-fb-mute line-through">
                        {money(product.compareAt)}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="font-medium text-fb-ink">{product.stock}</p>
                    <p className={`text-[12px] font-medium ${stockStyles[product.stockLabel]}`}>
                      {product.stockLabel}
                    </p>
                  </td>
                  <td className="px-3 py-3.5">
                    <span className={`text-[13px] font-semibold ${statusStyles[product.status]}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <Stars rating={product.rating} />
                    <span className="ml-1 text-[12px] text-fb-mute">
                      ({product.rating})
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-fb-mute">{product.reviews}</td>
                  <td className="px-3 py-3.5 text-[12px] text-fb-mute">
                    {product.dateAdded}
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-1 text-[#6b7280]">
                      <button
                        type="button"
                        aria-label="Edit"
                        className="rounded px-1.5 py-1 hover:bg-[#f3f4f6] hover:text-fb-ink"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        aria-label="View"
                        className="rounded px-1.5 py-1 hover:bg-[#f3f4f6] hover:text-fb-ink"
                      >
                        ◎
                      </button>
                      <button
                        type="button"
                        aria-label="More"
                        className="rounded px-1.5 py-1 hover:bg-[#f3f4f6] hover:text-fb-ink"
                      >
                        ⋮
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
        {filtered.map((product) => (
          <article key={product.id} className="rounded-[10px] border border-fb-line p-4">
            <div className="flex items-start gap-3">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
                style={{ backgroundColor: product.tone }}
              >
                {product.name.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-fb-ink">{product.name}</p>
                    <p className="text-xs text-fb-mute">{product.sku}</p>
                  </div>
                  <span className={`text-xs font-semibold ${statusStyles[product.status]}`}>
                    {product.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-fb-mute">
                  {product.category} · Size {product.size} · {product.color}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-fb-ink">
                      {money(product.price)}
                    </p>
                    <p className={`text-xs font-medium ${stockStyles[product.stockLabel]}`}>
                      {product.stock} · {product.stockLabel}
                    </p>
                  </div>
                  <Stars rating={product.rating} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <div className="mt-4 flex flex-col gap-3 border-t border-fb-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-fb-mute">
          Showing 1 to {filtered.length} of 856 products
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
                  ? "border border-fb-ink bg-white text-fb-ink"
                  : "border border-fb-line text-fb-mute"
              }`}
            >
              {page}
            </button>
          ))}
          <span className="px-1 text-fb-mute">…</span>
          <button
            type="button"
            className="flex h-8 min-w-8 items-center justify-center rounded-md border border-fb-line px-2 text-sm text-fb-mute"
          >
            172
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-fb-line text-sm text-fb-mute"
          >
            ›
          </button>
        </div>
        <select className="h-9 rounded-md border border-fb-line bg-white px-2 text-[12px] text-fb-charcoal">
          <option>5 / page</option>
          <option>10 / page</option>
          <option>20 / page</option>
        </select>
      </div>
    </main>
  );
}
