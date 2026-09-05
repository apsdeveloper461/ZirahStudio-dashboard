import { NextResponse } from "next/server";
import { isAllowedAdmin } from "@/app/lib/auth";
import { openaiJson } from "@/app/lib/openai";
import { createClient } from "@/app/lib/supabase/server";

export const runtime = "nodejs";

type AiSocialFill = {
  hook?: string;
  lines?: string[];
  hashtags?: string[];
  altText?: string;
  firstComment?: string;
  adsHeadline?: string;
  adsWhy?: string[];
  adsWho?: string[];
  adsImageTips?: string[];
};

const SHOP_URL = "https://www.femalebazaar.com";

function shopProductUrl(slug: string) {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, "") || "shop";
  return `${SHOP_URL}/products/${cleanSlug}`;
}

function withShopLinks(text: string, buyUrl: string) {
  return text
    .replace(/https?:\/\/dashboard\.femalebazaar\.com\/products\/[^\s)]+/gi, buyUrl)
    .replace(/https?:\/\/dashboard\.femalebazaar\.com/gi, SHOP_URL);
}

function asLines(value: unknown, max = 6) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item || "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, max);
}

function asTags(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      const tag = String(item || "")
        .replace(/\s+/g, "")
        .replace(/^#+/, "");
      return tag ? `#${tag}` : "";
    })
    .filter(Boolean)
    .filter((item, index, list) => list.indexOf(item) === index)
    .slice(0, 20);
}

function asImageUrls(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item || "").trim())
    .filter((item) => /^https?:\/\//i.test(item))
    .slice(0, 8);
}

function money(value: number) {
  if (!Number.isFinite(value)) return "Add your price";
  return `Rs. ${Math.round(value).toLocaleString("en-PK")}`;
}

function saleInfo(price?: string, salePrice?: string) {
  const regular = Number(price);
  const sale = Number(salePrice);
  const onSale =
    Number.isFinite(regular) &&
    Number.isFinite(sale) &&
    sale > 0 &&
    regular > 0 &&
    sale < regular;
  const savePct = onSale ? Math.round(((regular - sale) / regular) * 100) : 0;
  return { onSale, regular, sale, savePct };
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
      slug?: string;
      category?: string;
      subcategory?: string;
      idea?: string;
      material?: string;
      price?: string;
      salePrice?: string;
      images?: unknown;
    };

    const name = body.name?.trim() || "";
    const category = body.category?.trim() || "";
    const subcategory = body.subcategory?.trim() || "";
    const idea = body.idea?.trim() || "";
    const material = body.material?.trim() || "";
    const slug = body.slug?.trim() || "";
    const buyUrl = shopProductUrl(slug || name);
    const images = asImageUrls(body.images);
    const sale = saleInfo(body.price, body.salePrice);
    const priceLabel = sale.onSale
      ? `${money(sale.sale)} (was ${money(sale.regular)}, ${sale.savePct}% off)`
      : body.price?.trim()
        ? money(Number(body.price))
        : "Not set";

    if (!name || !category) {
      return NextResponse.json(
        { error: "Product name and category are required" },
        { status: 400 },
      );
    }

    const data = await openaiJson<AiSocialFill>({
      system: `You write Facebook, Instagram, and ad copy for FemaleBazaar, a Pakistan women's store.
Return JSON only. English only. Never use Urdu or Roman Urdu.
Write for THIS product only. Sound warm, pretty, exciting, and shoppable.
Use lots of pretty emojis (🌸💖✨🎀💕🔥😍🛍️). Every social line should start with an emoji.`,
      user: `Create social + ads content for:
- Product name: ${name}
- Category: ${category}
- Subcategory: ${subcategory || "None"}
- Material: ${material || "Unknown"}
- Price: ${priceLabel}
- Sale is ${sale.onSale ? `ON (${sale.savePct}% off)` : "OFF — do not invent a discount"}
- Buy URL (use this exact URL): ${buyUrl}
${idea ? `- Product idea: ${idea}` : ""}
${images.length ? `- Product photos:\n${images.map((url) => `  ${url}`).join("\n")}` : "- Product photos: none uploaded yet"}

Return this JSON shape:
{
  "hook": "1 short first line with emojis that stops the scroll",
  "lines": ["emoji benefit 1", "emoji benefit 2", "emoji benefit 3", "emoji benefit 4"],
  "hashtags": ["FemaleBazaar", "BuyOnlinePakistan", "..."],
  "altText": "one sentence image description",
  "firstComment": "short first comment with extra hashtags and the buy URL",
  "adsHeadline": "short punchy ad heading with 1-2 emojis",
  "adsWhy": ["reason 1", "reason 2", "reason 3"],
  "adsWho": ["who it is for 1", "who it is for 2"],
  "adsImageTips": ["how to use photo 1", "how to use photo 2", "how to use photo 3"]
}

Rules:
- 4 benefit lines, each under 110 characters, each starts with an emoji
- Mention comfort, quality, Pakistan delivery / cash on delivery when it fits
- ${sale.onSale ? `Celebrate the real sale: was ${money(sale.regular)}, now ${money(sale.sale)}, save ${sale.savePct}%.` : "Do not invent a fake discount or sale."}
- 12 to 18 hashtags without the # symbol in JSON (we add # later)
- Mix brand, product type, category, Pakistan, and shop intent
- No spam like follow4follow. No competitor brand names
- firstComment must include the exact buy URL ${buyUrl}
- adsHeadline max 40 characters
- adsWhy, adsWho, adsImageTips: short, pretty, each under 90 characters
- adsImageTips must talk about using the product photos as a carousel / ad images
- Never use dashboard.femalebazaar.com`,
    });

    const hook = withShopLinks(String(data.hook || "").trim(), buyUrl);
    const lines = asLines(data.lines, 5).map((line) => withShopLinks(line, buyUrl));
    const hashtags = asTags(data.hashtags);
    const altText = withShopLinks(String(data.altText || "").trim(), buyUrl);
    const firstComment = withShopLinks(
      String(data.firstComment || "").trim(),
      buyUrl,
    );
    const adsHeadline = withShopLinks(
      String(data.adsHeadline || "").trim() ||
        (sale.onSale ? `🔥 ${sale.savePct}% Off ${name}` : `✨ ${name}`),
      buyUrl,
    );
    const adsWhy = asLines(data.adsWhy, 4).map((line) => withShopLinks(line, buyUrl));
    const adsWho = asLines(data.adsWho, 3).map((line) => withShopLinks(line, buyUrl));
    const adsImageTips = asLines(data.adsImageTips, 4).map((line) =>
      withShopLinks(line, buyUrl),
    );

    const saleBlock = sale.onSale
      ? [
          `🔥 SALE IS ON — ${sale.savePct}% OFF`,
          `Was ${money(sale.regular)} → Now ${money(sale.sale)}`,
          `You save ${money(sale.regular - sale.sale)} today`,
        ]
      : [];

    const post = [
      hook,
      "",
      ...lines,
      ...(saleBlock.length ? ["", ...saleBlock] : []),
      "",
      "🛒 Shop now:",
      buyUrl,
      "",
      "💸 Cash on delivery · Easy returns · FemaleBazaar Pakistan 🇵🇰",
      "",
      hashtags.join(" "),
      altText ? `\n🖼️ Image alt: ${altText}` : "",
      firstComment ? `\n💬 First comment:\n${firstComment}` : "",
    ]
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    const adsContent = [
      "✨ HEADLINE",
      adsHeadline,
      "",
      ...(sale.onSale
        ? [
            "🔥 SALE",
            `Was ${money(sale.regular)}`,
            `Now ${money(sale.sale)}`,
            `You save ${sale.savePct}% today`,
            "",
          ]
        : ["💰 PRICE", body.price?.trim() ? money(Number(body.price)) : "Add your price", ""]),
      "💖 WHY YOU'LL LOVE IT",
      ...(adsWhy.length ? adsWhy.map((line) => `• ${line}`) : [`• Soft, pretty, and made for everyday comfort`]),
      "",
      "👩 WHO IT'S FOR",
      ...(adsWho.length
        ? adsWho.map((line) => `• ${line}`)
        : [`• Women who want cute ${category.toLowerCase()} without the fuss`]),
      "",
      "📸 USE THESE IMAGES",
      ...(adsImageTips.length
        ? adsImageTips.map((line, index) => `${index + 1}) ${line}`)
        : [
            "1) First photo = best hero shot, zoom in on the product",
            "2) Second photo = close-up of fabric / detail",
            "3) Third photo = lifestyle / how it looks on",
          ]),
      ...(images.length
        ? ["", "Product photos to upload:", ...images.map((url) => `• ${url}`)]
        : ["", "Upload the product photos as a 3-image carousel. Put the prettiest shot first."]),
      "",
      "🛒 SHOP NOW",
      buyUrl,
      "",
      "✅ WHY BUY FROM FEMALEBAZAAR",
      "• Cash on delivery across Pakistan",
      "• Easy returns",
      "• Fast, friendly support",
    ]
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (!post) {
      return NextResponse.json(
        { error: "AI did not return social content" },
        { status: 502 },
      );
    }

    return NextResponse.json({ content: post, adsContent, buyUrl });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not generate social content",
      },
      { status: 500 },
    );
  }
}
