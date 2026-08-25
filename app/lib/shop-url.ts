const LIVE_SHOP = "https://femalebazaar.com";

export function shopBaseUrl() {
  const raw = (process.env.NEXT_PUBLIC_FRONTEND_URL || "").replace(/\/$/, "");
  if (raw.includes("localhost") || raw.includes("127.0.0.1")) return raw;
  if (!raw || /dashboard\.femalebazaar\.com/i.test(raw)) return LIVE_SHOP;
  return raw;
}

export function shopProductUrl(slug: string) {
  return `${shopBaseUrl()}/products/${slug.replace(/^\/+|\/+$/g, "")}`;
}

export function shopCategoryUrl(slug: string, parentSlug?: string | null) {
  const params = new URLSearchParams();
  if (parentSlug) {
    params.set("category", parentSlug);
    params.set("sub", slug);
  } else {
    params.set("category", slug);
  }
  return `${shopBaseUrl()}/collections?${params.toString()}`;
}
