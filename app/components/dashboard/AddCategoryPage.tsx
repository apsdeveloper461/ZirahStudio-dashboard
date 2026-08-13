"use client";

import Link from "next/link";
import { useState } from "react";

function FieldLabel({
  children,
  required,
  hint,
}: {
  children: React.ReactNode;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="mb-1.5">
      <label className="block text-[13px] font-semibold text-fb-ink">
        {children}
        {required ? <span className="text-fb-pink"> *</span> : null}
      </label>
      {hint ? <p className="mt-0.5 text-[11px] text-fb-mute">{hint}</p> : null}
    </div>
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
      className="flex items-center justify-between gap-3 rounded-lg border border-fb-line bg-white px-3 py-3 text-left"
    >
      <span className="text-[13px] font-medium text-fb-ink">{label}</span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-fb-pink" : "bg-[#d1d5db]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </span>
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

function UploadBox({
  title,
  hint,
  tall,
}: {
  title: string;
  hint: string;
  tall?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-lg border border-dashed border-[#d1d5db] bg-[#fafafa] px-4 text-center ${
        tall ? "min-h-[140px]" : "min-h-[120px]"
      }`}
    >
      <p className="text-[13px] font-semibold text-fb-ink">{title}</p>
      <p className="mt-1 text-[11px] text-fb-mute">{hint}</p>
      <button type="button" className="admin-btn mt-3 h-9 px-3 text-[11px]">
        Browse Files
      </button>
    </div>
  );
}

export default function AddCategoryPage() {
  const [name, setName] = useState("Bras");
  const [slug, setSlug] = useState("bras");
  const [parent, setParent] = useState("none");
  const [description, setDescription] = useState(
    "Soft everyday and statement bras designed for comfort and confidence.",
  );
  const [displayType, setDisplayType] = useState<"standard" | "featured">(
    "standard",
  );
  const [metaTitle, setMetaTitle] = useState("Bras | FemaleBazaar");
  const [metaKeywords, setMetaKeywords] = useState("bras, lace bras, push up");
  const [metaDesc, setMetaDesc] = useState(
    "Shop premium bras for everyday comfort and soft support.",
  );
  const [canonical, setCanonical] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("bras");
  const [thumbShape, setThumbShape] = useState("Square");
  const [perPage, setPerPage] = useState("12");
  const [sortBy, setSortBy] = useState("Newest");
  const [showInMenu, setShowInMenu] = useState(true);
  const [showInHome, setShowInHome] = useState(false);
  const [menuOrder, setMenuOrder] = useState("1");
  const [status, setStatus] = useState("Active");
  const [notes, setNotes] = useState("");

  return (
    <main className="bg-fb-cream px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[28px] leading-none font-bold tracking-tight text-fb-ink">
            Add New Category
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
            <span className="text-fb-ink">Add New Category</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/categories" className="admin-btn">
            Cancel
          </Link>
          <button type="button" className="admin-btn">
            Save as Draft
          </button>
          <button type="button" className="admin-btn admin-btn-primary">
            Save & Publish
          </button>
        </div>
      </div>

      {/* Category info + media */}
      <section className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_0.9fr]">
        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">
            Category Information
          </h2>

          <div className="mt-4 space-y-3.5">
            <div>
              <FieldLabel
                required
                hint="Keep it short and clear for customers."
              >
                Category Name
              </FieldLabel>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(slugify(e.target.value));
                }}
                className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none focus:border-fb-pink"
              />
            </div>

            <div>
              <FieldLabel
                required
                hint="Used in category URL. Auto-generated from name."
              >
                Slug (URL)
              </FieldLabel>
              <input
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none focus:border-fb-pink"
              />
            </div>

            <div>
              <FieldLabel hint="Leave as None for top-level category.">
                Parent Category
              </FieldLabel>
              <select
                value={parent}
                onChange={(e) => setParent(e.target.value)}
                className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
              >
                <option value="none">None (Top Level Category)</option>
                <option value="bras">Bras</option>
                <option value="panties">Panties</option>
                <option value="sets">Lingerie Sets</option>
              </select>
            </div>

            <div>
              <FieldLabel>Description</FieldLabel>
              <div className="overflow-hidden rounded-lg border border-fb-line">
                <div className="flex flex-wrap gap-1 border-b border-fb-line bg-[#fafafa] px-2 py-2 text-[11px] text-fb-mute">
                  {["B", "I", "U", "• List", "1. List", "Link", "Image"].map(
                    (tool) => (
                      <span
                        key={tool}
                        className="rounded border border-fb-line bg-white px-2 py-1 font-semibold"
                      >
                        {tool}
                      </span>
                    ),
                  )}
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-3 text-[13px] outline-none"
                />
              </div>
            </div>

            <div>
              <FieldLabel>Display Type</FieldLabel>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDisplayType("standard")}
                  className={`rounded-lg border px-3 py-3 text-left transition ${
                    displayType === "standard"
                      ? "border-fb-pink bg-fb-pink-wash"
                      : "border-fb-line bg-white"
                  }`}
                >
                  <p
                    className={`text-[13px] font-semibold ${
                      displayType === "standard" ? "text-fb-pink" : "text-fb-ink"
                    }`}
                  >
                    Standard
                  </p>
                  <p className="mt-0.5 text-[11px] text-fb-mute">
                    Normal category listing
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setDisplayType("featured")}
                  className={`rounded-lg border px-3 py-3 text-left transition ${
                    displayType === "featured"
                      ? "border-fb-pink bg-fb-pink-wash"
                      : "border-fb-line bg-white"
                  }`}
                >
                  <p
                    className={`text-[13px] font-semibold ${
                      displayType === "featured" ? "text-fb-pink" : "text-fb-ink"
                    }`}
                  >
                    Featured
                  </p>
                  <p className="mt-0.5 text-[11px] text-fb-mute">
                    Highlight on homepage
                  </p>
                </button>
              </div>
            </div>

            <div>
              <FieldLabel hint="Optional small icon for menus.">Icon</FieldLabel>
              <UploadBox
                title="Upload category icon"
                hint="PNG/SVG · Max 1MB"
              />
            </div>
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">
            Category Images
          </h2>

          <div className="mt-4 space-y-5">
            <div>
              <FieldLabel required hint="Recommended: 600 × 600 px">
                Category Image
              </FieldLabel>
              <UploadBox
                title="Drag & drop image here"
                hint="PNG, JPG up to 5MB"
                tall
              />
              <div className="relative mt-3 overflow-hidden rounded-lg border border-fb-line bg-[#fce7f3]">
                <div className="flex aspect-square items-center justify-center text-[13px] font-semibold text-fb-mute">
                  Preview · {name || "Category"}
                </div>
                <button
                  type="button"
                  aria-label="Remove image"
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-fb-red shadow"
                >
                  ⌫
                </button>
              </div>
            </div>

            <div>
              <FieldLabel hint="Optional · Recommended: 1200 × 400 px">
                Category Banner
              </FieldLabel>
              <UploadBox
                title="Upload banner image"
                hint="PNG, JPG up to 8MB"
              />
              <div className="relative mt-3 overflow-hidden rounded-lg border border-fb-line bg-[#ffe4ef]">
                <div className="flex aspect-[3/1] items-center justify-center text-[12px] font-semibold text-fb-mute">
                  Banner preview
                </div>
                <button
                  type="button"
                  aria-label="Remove banner"
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-fb-red shadow"
                >
                  ⌫
                </button>
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* SEO */}
      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-[15px] font-semibold text-fb-ink">SEO Settings</h2>
        <div className="mt-4 grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Meta Title</FieldLabel>
              <span className="text-[11px] text-fb-mute">{metaTitle.length}/60</span>
            </div>
            <input
              value={metaTitle}
              maxLength={60}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel hint="Comma separated keywords">Meta Keywords</FieldLabel>
            <input
              value={metaKeywords}
              onChange={(e) => setMetaKeywords(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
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
              className="w-full rounded-lg border border-fb-line px-3 py-2.5 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel hint="Leave empty to use default category URL">
              Canonical URL
            </FieldLabel>
            <input
              value={canonical}
              onChange={(e) => setCanonical(e.target.value)}
              placeholder="https://femalebazaar.com/category/bras"
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel>Focus Keyword</FieldLabel>
            <input
              value={focusKeyword}
              onChange={(e) => setFocusKeyword(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
        </div>
      </section>

      {/* Display settings */}
      <section className="admin-card mt-4 p-4 sm:p-5">
        <h2 className="text-[15px] font-semibold text-fb-ink">Display Settings</h2>
        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <FieldLabel>Thumbnail Shape</FieldLabel>
            <select
              value={thumbShape}
              onChange={(e) => setThumbShape(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
            >
              <option>Square</option>
              <option>Circle</option>
              <option>Rounded</option>
            </select>
          </div>
          <div>
            <FieldLabel>Products Per Page</FieldLabel>
            <input
              type="number"
              value={perPage}
              onChange={(e) => setPerPage(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
          <div>
            <FieldLabel>Default Sort By</FieldLabel>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] outline-none"
            >
              <option>Newest</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Best Selling</option>
            </select>
          </div>
          <Toggle
            checked={showInMenu}
            onChange={setShowInMenu}
            label="Show in Menu"
          />
          <Toggle
            checked={showInHome}
            onChange={setShowInHome}
            label="Show in Homepage"
          />
          <div>
            <FieldLabel>Menu Order</FieldLabel>
            <input
              type="number"
              value={menuOrder}
              onChange={(e) => setMenuOrder(e.target.value)}
              className="h-10 w-full rounded-lg border border-fb-line px-3 text-[13px] outline-none focus:border-fb-pink"
            />
          </div>
        </div>
      </section>

      {/* Additional + Preview */}
      <section className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">
            Additional Information
          </h2>
          <div className="mt-4 space-y-3.5">
            <div>
              <FieldLabel>Status</FieldLabel>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`h-10 w-full rounded-lg border border-fb-line bg-white px-3 text-[13px] font-semibold outline-none ${
                  status === "Active" ? "text-fb-green" : "text-fb-ink"
                }`}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <div>
              <FieldLabel hint="Only visible to admin team.">
                Notes (Internal)
              </FieldLabel>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={5}
                placeholder="Write internal notes..."
                className="w-full rounded-lg border border-fb-line px-3 py-2.5 text-[13px] outline-none focus:border-fb-pink"
              />
            </div>
          </div>
        </article>

        <article className="admin-card p-4 sm:p-5">
          <h2 className="text-[15px] font-semibold text-fb-ink">Preview</h2>

          <div className="mt-4 rounded-lg border border-fb-line p-3">
            <p className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
              Category Preview
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#fce7f3] text-sm font-bold text-fb-ink">
                {(name || "C").slice(0, 1)}
              </span>
              <div>
                <p className="text-[15px] font-semibold text-fb-ink">
                  {name || "Category name"}
                </p>
                <p className="text-[12px] text-fb-mute">
                  {displayType === "featured" ? "Featured" : "Standard"} ·{" "}
                  {status}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-lg border border-fb-line p-3">
            <p className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
              URL Preview
            </p>
            <p className="mt-2 break-all text-[13px] text-fb-ink">
              femalebazaar.com/category/{slug || "category-slug"}
            </p>
          </div>
        </article>
      </section>

      {/* Sticky footer */}
      <div className="sticky bottom-3 mt-4 flex flex-col gap-2 rounded-[10px] border border-fb-line bg-white/95 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <Link href="/categories" className="admin-btn justify-center">
          Cancel
        </Link>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" className="admin-btn justify-center">
            Save as Draft
          </button>
          <button type="button" className="admin-btn admin-btn-primary justify-center">
            Save & Publish
          </button>
        </div>
      </div>
    </main>
  );
}
