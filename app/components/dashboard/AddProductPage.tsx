"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const sizes = ["32", "34", "36", "38", "40", "42"];

const colors = [
  { name: "Black", value: "#111111" },
  { name: "Pink", value: "#ea0066" },
  { name: "Skin", value: "#e8c4a8" },
  { name: "White", value: "#ffffff" },
  { name: "Maroon", value: "#7a1f2b" },
  { name: "Navy Blue", value: "#1e3a5f" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Red", value: "#dc2626" },
  { name: "Grey", value: "#9ca3af" },
];

const sampleImages = [
  { label: "Black", tone: "#f3f4f6" },
  { label: "Pink", tone: "#fce7f3" },
  { label: "Skin", tone: "#ffedd5" },
  { label: "Beige", tone: "#f5f0e8" },
];

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="mb-1.5 block text-xs font-semibold text-fb-ink">
      {children}
      {required ? <span className="text-fb-pink"> *</span> : null}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-left"
    >
      <span
        className={`relative h-6 w-11 rounded-full transition ${
          checked ? "bg-fb-pink" : "bg-fb-line"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </span>
      <span className="text-sm text-fb-charcoal">{label}</span>
    </button>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AddProductPage() {
  const [name, setName] = useState("Lace Push Up Bra");
  const [sku, setSku] = useState("FB-BRA-1001");
  const [shortDesc, setShortDesc] = useState(
    "Soft lace push-up bra with everyday comfort.",
  );
  const [fullDesc, setFullDesc] = useState(
    "Premium lace push-up bra designed for lift, comfort, and all-day confidence.",
  );
  const [selectedSizes, setSelectedSizes] = useState<string[]>(["32", "34", "36"]);
  const [selectedColors, setSelectedColors] = useState<string[]>([
    "Black",
    "Pink",
    "Skin",
  ]);
  const [sameForAll, setSameForAll] = useState(true);
  const [regularPrice, setRegularPrice] = useState("2499");
  const [salePrice, setSalePrice] = useState("2199");
  const [costPrice, setCostPrice] = useState("1200");
  const [lowStock, setLowStock] = useState("10");
  const [stockStatus, setStockStatus] = useState("In Stock");
  const [allowBackorders, setAllowBackorders] = useState(false);
  const [brand, setBrand] = useState("FemaleBazaar");
  const [material, setMaterial] = useState("Lace, Soft Cotton");
  const [gender, setGender] = useState("Female");
  const [care, setCare] = useState("Hand wash cold. Do not bleach.");
  const [returnPolicy, setReturnPolicy] = useState("7 Days Easy Return");
  const [metaTitle, setMetaTitle] = useState("Lace Push Up Bra | FemaleBazaar");
  const [metaDesc, setMetaDesc] = useState(
    "Shop Lace Push Up Bra for soft lift and everyday comfort.",
  );
  const [slug, setSlug] = useState("lace-push-up-bra");
  const [keywords, setKeywords] = useState("bra, lace bra, push up bra");

  const activeColors = useMemo(
    () => colors.filter((c) => selectedColors.includes(c.name)),
    [selectedColors],
  );

  function toggleSize(size: string) {
    setSelectedSizes((list) =>
      list.includes(size) ? list.filter((s) => s !== size) : [...list, size],
    );
  }

  function toggleColor(color: string) {
    setSelectedColors((list) =>
      list.includes(color) ? list.filter((c) => c !== color) : [...list, color],
    );
  }

  return (
    <main className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fb-ink sm:text-3xl">
            Add New Product
          </h1>
          <p className="mt-1 text-sm text-fb-mute">
            <Link href="/" className="hover:text-fb-pink">
              Dashboard
            </Link>
            <span className="mx-1.5">›</span>
            <Link href="/products" className="hover:text-fb-pink">
              Products
            </Link>
            <span className="mx-1.5">›</span>
            <span className="text-fb-ink">Add New Product</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/products"
            className="inline-flex h-10 items-center rounded-xl border border-fb-line bg-white px-3 text-xs font-semibold text-fb-charcoal"
          >
            ← Back to Products
          </Link>
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-xl border border-fb-line bg-white px-3 text-xs font-semibold text-fb-charcoal"
          >
            Save as Draft
          </button>
          <button
            type="button"
            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-fb-pink px-4 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-fb-pink-deep sm:flex-none"
          >
            Publish Product
          </button>
        </div>
      </div>

      {/* Info + Media */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Product Information
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <FieldLabel required>Product Name</FieldLabel>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(slugify(e.target.value));
                }}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel required>SKU (Stock Keeping Unit)</FieldLabel>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Short Description</FieldLabel>
              <span className="text-[11px] text-fb-mute">
                {shortDesc.length}/150
              </span>
            </div>
            <textarea
              value={shortDesc}
              maxLength={150}
              onChange={(e) => setShortDesc(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
            />
          </div>

          <div className="mt-3">
            <FieldLabel>Full Description</FieldLabel>
            <div className="overflow-hidden rounded-xl border border-fb-line">
              <div className="flex flex-wrap gap-1 border-b border-fb-line bg-fb-cream/70 px-2 py-2 text-xs text-fb-mute">
                {["B", "I", "U", "• List", "1. List", "Link", "Image"].map(
                  (tool) => (
                    <span
                      key={tool}
                      className="rounded-md border border-fb-line bg-white px-2 py-1 font-semibold"
                    >
                      {tool}
                    </span>
                  ),
                )}
              </div>
              <textarea
                value={fullDesc}
                onChange={(e) => setFullDesc(e.target.value)}
                rows={7}
                className="w-full px-3 py-3 text-sm outline-none"
              />
            </div>
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Product Media
          </h2>

          <div className="mt-4">
            <FieldLabel required>Product Images</FieldLabel>
            <div className="flex min-h-[140px] flex-col items-center justify-center rounded-2xl border border-dashed border-fb-pink/40 bg-fb-pink-mist/50 px-4 py-6 text-center">
              <p className="text-sm font-semibold text-fb-ink">
                Drag & drop images here
              </p>
              <p className="mt-1 text-xs text-fb-mute">
                PNG, JPG up to 5MB each
              </p>
              <button
                type="button"
                className="mt-3 inline-flex h-9 items-center rounded-xl bg-fb-pink px-4 text-xs font-bold text-white uppercase"
              >
                Browse Files
              </button>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
              {sampleImages.map((img) => (
                <div
                  key={img.label}
                  className="relative aspect-square overflow-hidden rounded-xl border border-fb-line"
                  style={{ backgroundColor: img.tone }}
                >
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-fb-mute">
                    {img.label}
                  </span>
                </div>
              ))}
              <button
                type="button"
                className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-fb-line text-xl text-fb-mute hover:border-fb-pink hover:text-fb-pink"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-5">
            <FieldLabel>Product Video</FieldLabel>
            <div className="flex min-h-[110px] flex-col items-center justify-center rounded-2xl border border-dashed border-fb-line bg-fb-cream/50 px-4 py-5 text-center">
              <p className="text-sm font-medium text-fb-ink">Upload product video</p>
              <p className="mt-1 text-xs text-fb-mute">
                MP4, WebM · Max 50MB · Optional
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* Variants */}
      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
          Variants — Size, Color & Stock
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <FieldLabel>Select Sizes</FieldLabel>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {sizes.map((size) => {
                const active = selectedSizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`rounded-xl border px-2 py-2 text-sm font-semibold ${
                      active
                        ? "border-fb-pink bg-fb-pink-wash text-fb-pink"
                        : "border-fb-line bg-white text-fb-charcoal"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="mt-3 text-xs font-semibold text-fb-pink hover:underline"
            >
              + Add Custom Size
            </button>
          </div>

          <div>
            <FieldLabel>Select Colors</FieldLabel>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-3">
              {colors.map((color) => {
                const active = selectedColors.includes(color.name);
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => toggleColor(color.name)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold ${
                      active
                        ? "border-fb-pink bg-fb-pink-wash text-fb-ink"
                        : "border-fb-line bg-white text-fb-charcoal"
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ backgroundColor: color.value }}
                    />
                    {color.name}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="mt-3 text-xs font-semibold text-fb-pink hover:underline"
            >
              + Add New Color
            </button>
          </div>
        </div>

        <div className="mt-5 border-t border-fb-line pt-4">
          <Toggle
            checked={sameForAll}
            onChange={setSameForAll}
            label="Same price & stock for all variants"
          />
        </div>

        <div className="mt-4 overflow-x-auto pb-1">
          <div className="flex min-w-max gap-3">
            {activeColors.map((color) => (
              <div
                key={color.name}
                className="w-[180px] rounded-2xl border border-fb-line bg-fb-cream/40 p-3"
              >
                <div className="mb-3 flex items-center gap-2">
                  <span
                    className="h-4 w-4 rounded-full border border-black/10"
                    style={{ backgroundColor: color.value }}
                  />
                  <p className="text-sm font-semibold text-fb-ink">{color.name}</p>
                </div>
                <label className="mb-2 block">
                  <span className="mb-1 block text-[11px] text-fb-mute">Stock</span>
                  <input
                    defaultValue={sameForAll ? "50" : "20"}
                    className="h-9 w-full rounded-lg border border-fb-line bg-white px-2 text-sm outline-none focus:border-fb-pink"
                  />
                </label>
                <label className="mb-2 block">
                  <span className="mb-1 block text-[11px] text-fb-mute">Price</span>
                  <input
                    defaultValue={salePrice || regularPrice}
                    className="h-9 w-full rounded-lg border border-fb-line bg-white px-2 text-sm outline-none focus:border-fb-pink"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] text-fb-mute">SKU</span>
                  <input
                    defaultValue={`${sku}-${color.name.slice(0, 2).toUpperCase()}`}
                    className="h-9 w-full rounded-lg border border-fb-line bg-white px-2 text-sm outline-none focus:border-fb-pink"
                  />
                </label>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing / Extra / Preview */}
      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Pricing & Inventory
          </h2>

          <div className="mt-4 space-y-3">
            <div>
              <FieldLabel required>Regular Price (PKR)</FieldLabel>
              <input
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <FieldLabel>Sale Price (PKR)</FieldLabel>
                <button type="button" className="text-[11px] font-semibold text-fb-pink">
                  Schedule
                </button>
              </div>
              <input
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Cost Price (PKR)</FieldLabel>
              <input
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Low Stock Threshold</FieldLabel>
              <input
                value={lowStock}
                onChange={(e) => setLowStock(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Stock Status</FieldLabel>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option>In Stock</option>
                <option>Low Stock</option>
                <option>Out of Stock</option>
              </select>
            </div>
            <Toggle
              checked={allowBackorders}
              onChange={setAllowBackorders}
              label="Allow Backorders"
            />
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Additional Information
          </h2>

          <div className="mt-4 space-y-3">
            <div>
              <FieldLabel>Brand</FieldLabel>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option>FemaleBazaar</option>
                <option>SoftLuxe</option>
                <option>DailyComfort</option>
              </select>
            </div>
            <div>
              <FieldLabel>Material</FieldLabel>
              <input
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Gender</FieldLabel>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option>Female</option>
                <option>Unisex</option>
              </select>
            </div>
            <div>
              <FieldLabel>Care Instructions</FieldLabel>
              <textarea
                value={care}
                onChange={(e) => setCare(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
              />
            </div>
            <div>
              <FieldLabel>Return Policy</FieldLabel>
              <select
                value={returnPolicy}
                onChange={(e) => setReturnPolicy(e.target.value)}
                className="h-11 w-full rounded-xl border border-fb-line bg-white px-3 text-sm outline-none"
              >
                <option>7 Days Easy Return</option>
                <option>14 Days Return</option>
                <option>No Return</option>
              </select>
            </div>
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
            Product Preview
          </h2>

          <div className="mt-4 overflow-hidden rounded-2xl border border-fb-line bg-white">
            <div className="relative aspect-[4/5] bg-fb-pink-mist">
              <span className="absolute top-3 left-3 rounded-md bg-fb-pink px-2 py-1 text-[10px] font-bold tracking-wide text-white uppercase">
                New
              </span>
              <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-fb-mute">
                {name || "Product image"}
              </div>
            </div>
            <div className="p-4">
              <p className="text-base font-semibold text-fb-ink">
                {name || "Product name"}
              </p>
              <p className="mt-1 text-xs text-fb-orange">★★★★★ <span className="text-fb-mute">(0)</span></p>
              <p className="mt-2 text-lg font-bold text-fb-ink">
                Rs. {Number(salePrice || regularPrice || 0).toLocaleString("en-PK")}
                {salePrice && regularPrice ? (
                  <span className="ml-2 text-sm font-medium text-fb-mute line-through">
                    Rs. {Number(regularPrice).toLocaleString("en-PK")}
                  </span>
                ) : null}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeColors.map((color) => (
                  <span
                    key={color.name}
                    className="h-5 w-5 rounded-full border border-fb-line"
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {selectedSizes.map((size) => (
                  <span
                    key={size}
                    className="rounded-md border border-fb-line px-2 py-1 text-[11px] font-semibold text-fb-charcoal"
                  >
                    {size}
                  </span>
                ))}
              </div>

              <p className="mt-3 text-xs font-semibold text-fb-green">
                Availability: {stockStatus}
              </p>
              <button
                type="button"
                className="mt-3 text-xs font-semibold text-fb-pink hover:underline"
              >
                View Full Product →
              </button>
            </div>
          </div>
        </article>
      </section>

      {/* SEO */}
      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-fb-ink sm:text-base">
          SEO — Search Engine Optimization
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Meta Title</FieldLabel>
              <span className="text-[11px] text-fb-mute">{metaTitle.length}/60</span>
            </div>
            <input
              value={metaTitle}
              maxLength={60}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel>URL Slug</FieldLabel>
            <input
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="h-11 w-full rounded-xl border border-fb-line px-3 text-sm outline-none focus:border-fb-pink"
            />
            <p className="mt-1 text-xs text-fb-mute">
              Preview: femalebazaar.com/products/{slug || "product-slug"}
            </p>
          </div>
          <div className="lg:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Meta Description</FieldLabel>
              <span className="text-[11px] text-fb-mute">{metaDesc.length}/160</span>
            </div>
            <textarea
              value={metaDesc}
              maxLength={160}
              onChange={(e) => setMetaDesc(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
            />
          </div>
          <div className="lg:col-span-2">
            <FieldLabel>Meta Keywords</FieldLabel>
            <textarea
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              rows={2}
              placeholder="Comma separated tags"
              className="w-full rounded-xl border border-fb-line px-3 py-2.5 text-sm outline-none focus:border-fb-pink"
            />
          </div>
        </div>
      </section>

      {/* Footer actions */}
      <div className="sticky bottom-3 mt-4 flex flex-col gap-2 rounded-2xl border border-fb-line bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/products"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-fb-line px-4 text-xs font-semibold text-fb-charcoal"
        >
          Cancel
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-fb-line px-4 text-xs font-semibold text-fb-charcoal"
          >
            Save as Draft
          </button>
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-fb-pink px-5 text-xs font-bold tracking-wide text-white uppercase transition hover:bg-fb-pink-deep"
          >
            Publish Product
          </button>
        </div>
      </div>
    </main>
  );
}
