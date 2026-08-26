import { NextResponse } from "next/server";
import { isAllowedAdmin } from "@/app/lib/auth";
import { openaiJson } from "@/app/lib/openai";
import { createClient } from "@/app/lib/supabase/server";

export const runtime = "nodejs";

const ALLOWED_COLORS = [
  "Black",
  "Pink",
  "Skin",
  "White",
  "Maroon",
  "Navy Blue",
  "Purple",
  "Red",
  "Grey",
] as const;

const ALLOWED_BANDS = ["32", "34", "36", "38", "40", "42"] as const;
const ALLOWED_LETTERS = ["A", "B", "C", "D", "XS", "S", "M", "L", "XL"] as const;
const RETURN_POLICIES = [
  "7 Days Easy Return",
  "14 Days Return",
  "No Return",
] as const;

type AiProductFill = {
  sku?: string;
  shortDescription?: string;
  description?: string;
  slug?: string;
  material?: string;
  gender?: string;
  care?: string | string[];
  returnPolicy?: string;
  sizeBands?: string[];
  sizeLetters?: string[];
  colors?: string[];
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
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

function asCareLines(value: unknown): string {
  let lines: string[] = [];
  if (Array.isArray(value)) {
    lines = value.map(String);
  } else {
    const text = String(value || "").trim();
    if (!text) return "";
    lines = /[\n|]/.test(text) ? text.split(/[\n|]/) : [text];
  }
  return lines
    .map((line) => line.replace(/^[-*\d.)\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 8)
    .join("\n");
}

function pickAllowed(values: unknown, allowed: readonly string[]) {
  if (!Array.isArray(values)) return [] as string[];
  const set = new Set(allowed);
  return values
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => set.has(item))
    .filter((item, index, list) => list.indexOf(item) === index);
}

function extractProductId(idea: string) {
  const match = idea.match(/product\s*id\s*[:#.\-]?\s*([A-Za-z0-9_-]{3,32})/i);
  return match?.[1] || "";
}

function extractMentionedColors(idea: string) {
  const aliases: [RegExp, string][] = [
    [/\bnavy\s*blue\b/i, "Navy Blue"],
    [/\bnavy\b/i, "Navy Blue"],
    [/\bmaroon\b/i, "Maroon"],
    [/\bblack\b/i, "Black"],
    [/\bpink\b/i, "Pink"],
    [/\bskin\b|\bbeige\b|\bnude\b/i, "Skin"],
    [/\bwhite\b/i, "White"],
    [/\bpurple\b/i, "Purple"],
    [/\bred\b/i, "Red"],
    [/\bgrey\b|\bgray\b/i, "Grey"],
    [/\bblue\b/i, "Navy Blue"],
  ];
  const found: string[] = [];
  for (const [pattern, name] of aliases) {
    if (pattern.test(idea) && !found.includes(name)) found.push(name);
  }
  return found;
}

function extractMentionedBands(idea: string) {
  const found: string[] = [];
  for (const band of ALLOWED_BANDS) {
    if (new RegExp(`\\b${band}\\b`).test(idea) && !found.includes(band)) {
      found.push(band);
    }
  }
  return found;
}

function extractMentionedLetters(idea: string) {
  const allowed = new Set<string>(ALLOWED_LETTERS);
  const found: string[] = [];

  function add(value: string) {
    const letter = value.trim().toUpperCase();
    if (allowed.has(letter) && !found.includes(letter)) found.push(letter);
  }

  const sizeList = idea.match(
    /\b(?:sizes?|size)\s*[:\-]?\s*((?:XXS|XS|S|M|L|XL|XXL|A|B|C|D)(?:\s*[,/|&]\s*(?:XXS|XS|S|M|L|XL|XXL|A|B|C|D))+)/i,
  );
  if (sizeList?.[1]) {
    for (const part of sizeList[1].split(/[,/|&\s]+/)) add(part);
  }

  for (const letter of ["XXL", "XL", "XS"]) {
    if (new RegExp(`\\b${letter}\\b`, "i").test(idea)) add(letter);
  }

  for (const match of idea.matchAll(/\b(?:32|34|36|38|40|42)\s*([ABCD])\b/gi)) {
    add(match[1]);
  }

  return found;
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
      category?: string;
      subcategory?: string;
      idea?: string;
    };

    const name = body.name?.trim() || "";
    const category = body.category?.trim() || "";
    const subcategory = body.subcategory?.trim() || "";
    const idea = body.idea?.trim() || "";

    if (!name || !category) {
      return NextResponse.json(
        { error: "Product name and category are required" },
        { status: 400 },
      );
    }

    const data = await openaiJson<AiProductFill>({
      system: `You write SEO product copy for FemaleBazaar, a Pakistan women's fashion / lingerie ecommerce store.
Return JSON only. Write natural, helpful English that ranks on Google without keyword stuffing.
All copy must be English only. Never use Urdu or Roman Urdu.
Use search intent like: buy online Pakistan, FemaleBazaar, product type, comfort, quality, cash on delivery.
Keep tone modest, premium, and trustworthy.`,
      user: `Fill product fields for:
- Product name: ${name}
- Category: ${category}
- Subcategory: ${subcategory || "None"}
${subcategory ? `Write specifically for the "${subcategory}" subcategory under "${category}".` : "No subcategory was selected. Write for the parent category only."}

${idea
  ? `Seller's product idea (this is the source of truth — follow it closely):
${idea}

Turn this idea into clear customer-facing copy. Keep the real product facts from the idea (padding, fabric, color, fit, who it is for). Do not invent a different product.
If the idea includes a Product ID, use that exact value as sku. Do not invent a different SKU.
Colors: return ONLY colors named in the idea, from ${ALLOWED_COLORS.join(", ")}. Map Blue to Navy Blue. If no color is named, return [].
Sizes: return ONLY sizes named in the idea. sizeBands from ${ALLOWED_BANDS.join(", ")}. sizeLetters from ${ALLOWED_LETTERS.join(", ")}. If no size is named, return [] for both. Do not add extra sizes or colors.`
  : "No extra product idea was given. Infer details only from the name, category, and subcategory."}

Return this JSON shape:
{
  "sku": "${idea ? "Product ID from the idea if present, otherwise a short unique SKU like FB-XXXX-123" : "short unique SKU like FB-XXXX-123"}",
  "shortDescription": "max 150 chars, benefit-led, includes product type",
  "description": "3 to 5 short paragraphs. Include what it is, who it is for, materials/fit/comfort, why buy from FemaleBazaar Pakistan, and care. No HTML.",
  "slug": "lowercase-seo-url-slug",
  "material": "short material name",
  "gender": "Female or Unisex",
  "care": ["4 to 6 short care lines that match THIS product fabric and category"],
  "returnPolicy": "7 Days Easy Return",
  "sizeBands": ${idea ? "only number sizes named in the idea, or []" : `["32","34","36"] from only ${ALLOWED_BANDS.join(", ")}`},
  "sizeLetters": ${idea ? "only letter sizes named in the idea, or []" : `["A","B","C"] or clothing letters from only ${ALLOWED_LETTERS.join(", ")}. Pick the set that fits this product. Bras use number+letter cups. Apparel may use XS-XL only.`},
  "colors": ${idea ? "only colors named in the idea, or []" : `pick 2 to 5 from only ${ALLOWED_COLORS.join(", ")}`},
  "metaTitle": "max 60 chars. Product name + useful keyword + FemaleBazaar",
  "metaDescription": "max 160 chars. Click-worthy, includes Pakistan online buy intent and a benefit",
  "metaKeywords": "8 to 14 comma-separated keywords, Pakistan + category + product terms"
}

Rules:
- Do not invent prices, stock, or reviews.
- Do not change the product name.
- All text must be English only.
- care must match this product. Silk/satin: dry clean or hand wash cold. Cotton: gentle wash. Bras/lingerie/lace: hand wash, no bleach, air dry. Kitchen/gadgets: wipe clean. Do not use generic care for every product.
- returnPolicy must be one of: ${RETURN_POLICIES.join(" | ")}
- Prefer 7 Days Easy Return unless the product should not be returned.
${idea ? "- Never add extra colors or sizes that are not written in the product idea." : ""}`,
    });

    const slug = slugify(data.slug || name) || slugify(name);
    const gender = data.gender === "Unisex" ? "Unisex" : "Female";
    const returnPolicy = RETURN_POLICIES.includes(
      data.returnPolicy as (typeof RETURN_POLICIES)[number],
    )
      ? (data.returnPolicy as (typeof RETURN_POLICIES)[number])
      : "7 Days Easy Return";

    const productId = extractProductId(idea);
    const mentionedColors = extractMentionedColors(idea);
    const mentionedBands = extractMentionedBands(idea);
    const mentionedLetters = extractMentionedLetters(idea);

    return NextResponse.json({
      sku: (productId || data.sku || `FB-${Date.now().toString().slice(-6)}`).slice(0, 32),
      shortDescription: clip(data.shortDescription || "", 150),
      description: (data.description || "").trim(),
      slug,
      material: (data.material || "").trim().slice(0, 80),
      gender,
      care: asCareLines(data.care),
      returnPolicy,
      sizeBands: idea
        ? mentionedBands
        : pickAllowed(data.sizeBands, ALLOWED_BANDS),
      sizeLetters: idea
        ? mentionedLetters
        : pickAllowed(data.sizeLetters, ALLOWED_LETTERS),
      colors: idea ? mentionedColors : pickAllowed(data.colors, ALLOWED_COLORS),
      metaTitle: clip(data.metaTitle || `${name} | FemaleBazaar`, 60),
      metaDescription: clip(data.metaDescription || "", 160),
      metaKeywords: (data.metaKeywords || "").trim(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Could not fill product with AI",
      },
      { status: 500 },
    );
  }
}
