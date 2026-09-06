"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatProductDate, type Product } from "@/app/lib/api";
import { shopProductUrl } from "@/app/lib/shop-url";

type Field = {
  label: string;
  value: string;
  href?: string;
};

function money(value: number | null | undefined) {
  if (value == null || !Number.isFinite(Number(value))) return "";
  return `Rs. ${Number(value).toLocaleString("en-PK")}`;
}

function yesNo(value: boolean) {
  return value ? "Yes" : "No";
}

function lines(value: string[] | undefined) {
  return (value || []).filter(Boolean).join("\n");
}

function fieldsFromProduct(product: Product): Field[] {
  const parents = (product.category_links || [])
    .filter((item) => !item.parent_id)
    .map((item) => item.name)
    .join(", ");
  const subs = (product.category_links || [])
    .filter((item) => item.parent_id)
    .map((item) => item.name)
    .join(", ");
  const shopUrl = shopProductUrl(product.slug);
  const dropship = String(product.dropship_url || "").trim();

  return [
    { label: "Product name", value: product.name },
    { label: "SKU", value: product.sku || "" },
    { label: "Slug", value: product.slug },
    { label: "Shop link", value: shopUrl, href: shopUrl },
    { label: "Status", value: product.status },
    { label: "Brand", value: product.brand || "" },
    { label: "Material", value: product.material || "" },
    { label: "Gender", value: product.gender || "" },
    { label: "Category", value: parents || product.parent_category_name || product.category_name || "" },
    { label: "Subcategory", value: subs },
    { label: "Regular price", value: money(product.price) },
    { label: "Sale price", value: money(product.sale_price) },
    { label: "Cost price", value: money(product.cost_price) },
    {
      label: "Pack",
      value:
        product.pack_qty && product.pack_qty >= 2
          ? `${product.pack_qty} items (${product.pack_display || "pack"})`
          : "",
    },
    { label: "Stock", value: String(product.stock ?? "") },
    { label: "Stock status", value: product.stock_status || "" },
    { label: "Low stock threshold", value: String(product.low_stock_threshold ?? "") },
    { label: "Allow backorders", value: yesNo(product.allow_backorders) },
    { label: "Number sizes", value: (product.size_bands || []).join(", ") },
    { label: "Letter sizes", value: (product.size_letters || []).join(", ") },
    { label: "Colors", value: (product.colors || []).map((item) => item.name).join(", ") },
    { label: "Short description", value: product.short_description || "" },
    { label: "Full description", value: product.description || "" },
    { label: "Highlights", value: lines(product.highlights) },
    { label: "Details", value: lines(product.details) },
    { label: "Features", value: lines(product.features) },
    { label: "Fabric & care", value: lines(product.fabric_care) },
    { label: "Return policy", value: product.return_policy || "" },
    { label: "New", value: yesNo(product.is_new) },
    { label: "Best seller", value: yesNo(product.is_best_seller) },
    { label: "Show on home", value: yesNo(product.show_in_home) },
    { label: "Rating", value: String(product.rating ?? "") },
    { label: "Review count", value: String(product.review_count ?? "") },
    { label: "Sold count", value: String(product.sold_count ?? "") },
    { label: "Viewing count", value: String(product.viewing_count ?? "") },
    { label: "Meta title", value: product.meta_title || "" },
    { label: "Meta description", value: product.meta_description || "" },
    { label: "Meta keywords", value: product.meta_keywords || "" },
    {
      label: "Dropshipping link",
      value: dropship,
      href: dropship
        ? /^https?:\/\//i.test(dropship)
          ? dropship
          : `https://${dropship}`
        : undefined,
    },
    { label: "Social content", value: product.social_content || "" },
    { label: "Ads content", value: product.ads_content || "" },
    { label: "Image URLs", value: (product.images || []).filter(Boolean).join("\n") },
    { label: "Video URLs", value: (product.videos || []).filter(Boolean).join("\n") },
    {
      label: "Fake reviews",
      value: (product.fake_reviews || [])
        .map(
          (review) =>
            `${review.name} (${review.rating}/5): ${review.comment || ""}`.trim(),
        )
        .join("\n\n"),
    },
    { label: "Date added", value: formatProductDate(product.created_at) },
    { label: "Product ID", value: product.id },
  ];
}

function CopyIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export default function ProductPreviewModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState("");
  const fields = fieldsFromProduct(product);

  async function copyValue(label: string, value: string) {
    const text = value.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 1600);
    } catch {
      setCopied("");
    }
  }

  async function copyAll() {
    const text = fields
      .map((field) => `${field.label}: ${field.value.trim() || "—"}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied("all");
      window.setTimeout(() => setCopied(""), 1600);
    } catch {
      setCopied("");
    }
  }

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-black/40 p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close preview"
        className="absolute inset-0"
        onClick={onClose}
      />
      <div className="relative z-[91] my-4 w-full max-w-3xl rounded-2xl border border-fb-line bg-white shadow-[0_20px_50px_rgba(17,24,39,0.22)]">
        <div className="sticky top-0 flex items-start justify-between gap-3 border-b border-fb-line bg-white px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
              Admin preview
            </p>
            <h2 className="mt-0.5 truncate text-base font-semibold text-fb-ink">
              {product.name}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" className="admin-btn h-9 px-3" onClick={() => void copyAll()}>
              {copied === "all" ? "Copied all" : "Copy all"}
            </button>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-fb-mute hover:bg-fb-pink-wash hover:text-fb-pink"
            >
              ×
            </button>
          </div>
        </div>

        {(product.images || []).length ? (
          <div className="flex gap-2 overflow-x-auto border-b border-fb-line px-4 py-3 sm:px-5">
            {product.images.slice(0, 8).map((src) => (
              <img
                key={src}
                src={src}
                alt=""
                className="h-16 w-16 shrink-0 rounded-lg object-cover"
              />
            ))}
          </div>
        ) : null}

        <div className="max-h-[70vh] overflow-y-auto px-4 py-2 sm:px-5">
          {fields.map((field) => (
            <div
              key={field.label}
              className="flex items-start justify-between gap-3 border-b border-fb-line py-2.5 last:border-b-0"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold tracking-wide text-fb-mute uppercase">
                  {field.label}
                </p>
                {field.href && field.value.trim() ? (
                  <a
                    href={field.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 block break-all text-[13px] font-medium text-fb-pink hover:underline"
                  >
                    {field.value}
                  </a>
                ) : (
                  <p className="mt-0.5 whitespace-pre-wrap break-words text-[13px] text-fb-charcoal">
                    {field.value.trim() || "—"}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label={`Copy ${field.label}`}
                disabled={!field.value.trim()}
                onClick={() => void copyValue(field.label, field.value)}
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-fb-mute hover:bg-fb-pink-wash hover:text-fb-pink disabled:opacity-30"
              >
                {copied === field.label ? (
                  <span className="text-[10px] font-bold text-fb-pink">OK</span>
                ) : (
                  <CopyIcon />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
