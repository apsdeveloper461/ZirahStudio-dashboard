import { NextResponse } from "next/server";
import { isAllowedAdmin } from "@/app/lib/auth";
import { openaiJson } from "@/app/lib/openai";
import { createClient } from "@/app/lib/supabase/server";

export const runtime = "nodejs";

type AiCategoryFill = {
  slug?: string;
  description?: string;
  metaTitle?: string;
  metaKeywords?: string;
  metaDescription?: string;
  canonical?: string;
  focusKeyword?: string;
  displayType?: string;
  showInMenu?: boolean;
  showInHome?: boolean;
  notes?: string;
  thumbShape?: string;
  perPage?: string;
  sortBy?: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function clip(value: string, max: number) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "").trim();
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return Boolean(user && isAllowedAdmin(user));
}

export async function POST(request: Request) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      parentName?: string;
      isSubcategory?: boolean;
    };
    const name = body.name?.trim() || "";
    if (!name) {
      return NextResponse.json(
        { error: "Category name is required" },
        { status: 400 },
      );
    }

    const parentName = body.parentName?.trim() || "";
    const isSubcategory = Boolean(body.isSubcategory) || Boolean(parentName);
    if (isSubcategory && !parentName) {
      return NextResponse.json(
        { error: "Pick a parent category for a subcategory" },
        { status: 400 },
      );
    }

    const parentSlug = slugify(parentName);
    const data = await openaiJson<AiCategoryFill>({
      system: `You write SEO copy for FemaleBazaar, a Pakistan women's fashion / lingerie ecommerce store.
Return JSON only.
Write in natural English only. Never use Urdu, Roman Urdu, or mixed language.
No keyword stuffing. Help the page rank on Google.`,
      user: isSubcategory
        ? `This is a SUBCATEGORY page, not a top-level category.
- Subcategory name: ${name}
- Parent category: ${parentName}

Write specifically for "${name}" inside the "${parentName}" collection. Do not describe the whole parent range.

Return this JSON shape:
{
  "slug": "lowercase-seo-url-slug for the subcategory only",
  "description": "2 short English paragraphs about this subcategory, who it is for, and that it sits under ${parentName} at FemaleBazaar Pakistan. No HTML.",
  "metaTitle": "max 60 chars. Subcategory + parent + FemaleBazaar",
  "metaKeywords": "8 to 12 comma-separated English keywords including subcategory, parent, Pakistan, buy online",
  "metaDescription": "max 160 chars. English, click-worthy, Pakistan online shop intent for this subcategory",
  "canonical": "https://femalebazaar.com/category/${parentSlug || "parent"}/SLUG",
  "focusKeyword": "main English search phrase for this subcategory",
  "displayType": "standard",
  "showInMenu": true,
  "showInHome": false,
  "notes": "one short internal English admin note mentioning parent + subcategory",
  "thumbShape": "Square",
  "perPage": "12",
  "sortBy": "Newest"
}

Rules:
- Do not change the subcategory name.
- All text fields must be English only.
- thumbShape must be Square, Circle, or Rounded.
- sortBy must be one of: Newest | Price: Low to High | Price: High to Low | Best Selling
- Keep showInHome false unless this subcategory is a major homepage collection.`
        : `This is a TOP-LEVEL category, not a subcategory.
- Category name: ${name}

Return this JSON shape:
{
  "slug": "lowercase-seo-url-slug",
  "description": "2 short English paragraphs. What shoppers find here, why buy from FemaleBazaar Pakistan. No HTML.",
  "metaTitle": "max 60 chars. Category + useful keyword + FemaleBazaar",
  "metaKeywords": "8 to 12 comma-separated English keywords for Pakistan shoppers",
  "metaDescription": "max 160 chars. English, click-worthy, Pakistan online shop intent",
  "canonical": "https://femalebazaar.com/category/SLUG",
  "focusKeyword": "main English search phrase like bras in pakistan",
  "displayType": "standard or featured",
  "showInMenu": true,
  "showInHome": false,
  "notes": "one short internal English admin note",
  "thumbShape": "Square",
  "perPage": "12",
  "sortBy": "Newest"
}

Rules:
- Do not change the category name.
- All text fields must be English only.
- thumbShape must be Square, Circle, or Rounded.
- sortBy must be one of: Newest | Price: Low to High | Price: High to Low | Best Selling
- featured + showInHome true only if this is a hero category like Bras, Panties, or New Arrivals.`,
    });

    const slug = slugify(data.slug || name) || slugify(name);
    const displayType = data.displayType === "featured" ? "featured" : "standard";
    const thumbShape = ["Square", "Circle", "Rounded"].includes(data.thumbShape || "")
      ? data.thumbShape
      : "Square";
    const sortBy = [
      "Newest",
      "Price: Low to High",
      "Price: High to Low",
      "Best Selling",
    ].includes(data.sortBy || "")
      ? data.sortBy
      : "Newest";

    return NextResponse.json({
      slug,
      description: (data.description || "").trim(),
      metaTitle: clip(
        data.metaTitle ||
          (isSubcategory && parentName
            ? `${name} | ${parentName} | FemaleBazaar`
            : `${name} | FemaleBazaar`),
        60,
      ),
      metaKeywords: (data.metaKeywords || "").trim(),
      metaDescription: clip(data.metaDescription || "", 160),
      canonical:
        (data.canonical || "").trim() ||
        (isSubcategory && parentSlug
          ? `https://femalebazaar.com/category/${parentSlug}/${slug}`
          : `https://femalebazaar.com/category/${slug}`),
      focusKeyword: (data.focusKeyword || name).trim(),
      displayType,
      showInMenu: data.showInMenu !== false,
      showInHome: Boolean(data.showInHome) || displayType === "featured",
      notes: (data.notes || "").trim(),
      thumbShape,
      perPage: String(Number(data.perPage) || 12),
      sortBy,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not fill category with AI",
      },
      { status: 500 },
    );
  }
}
