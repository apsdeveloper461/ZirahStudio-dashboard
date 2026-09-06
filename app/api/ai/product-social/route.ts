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
  adsHeadlines?: string[];
  adsPrimary?: string[];
  adsDescriptions?: string[];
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

function asRichLines(value: unknown, max = 4) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) =>
      String(item || "")
        .replace(/\r\n/g, "\n")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim(),
    )
    .filter(Boolean)
    .slice(0, max);
}

function clip(value: string, max: number) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trim()}…`;
}

function padList(values: string[], fallback: string[]) {
  const next = [...values];
  for (const item of fallback) {
    if (next.length >= 4) break;
    if (!next.includes(item)) next.push(item);
  }
  return next.slice(0, 4);
}

function numbered(values: string[]) {
  return values.flatMap((item, index) => {
    const body = item.includes("\n")
      ? item
          .split("\n")
          .map((line, lineIndex) => (lineIndex === 0 ? `${index + 1}) ${line}` : `   ${line}`))
      : [`${index + 1}) ${item}`];
    return index === values.length - 1 ? body : [...body, ""];
  });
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
      system: `You write Facebook and Instagram ad copy for FemaleBazaar, a Pakistan women's store.
Return JSON only. English only. Never use Urdu or Roman Urdu.
Write for THIS product only. Sound exciting, pretty, and shoppable — like a bumper sale ad that stops the scroll.
Use emojis (🔥💥✨💖🎀😍🛍️). Do not invent a fake discount.`,
      user: `Create social + Facebook/Instagram ads copy for:
- Product name: ${name}
- Category: ${category}
- Subcategory: ${subcategory || "None"}
- Material: ${material || "Unknown"}
- Price: ${priceLabel}
- Sale is ${sale.onSale ? `ON — bumper offer, limited sale, ${sale.savePct}% off. Was ${money(sale.regular)}, now ${money(sale.sale)}.` : "OFF — do not write SALE, OFF, or a fake discount. Still make it exciting."}
- Buy URL (use this exact URL): ${buyUrl}
${idea ? `- Product idea: ${idea}` : ""}
${images.length ? `- Product photos:\n${images.map((url) => `  ${url}`).join("\n")}` : ""}

Return this JSON shape:
{
  "hook": "1 short first line with emojis that stops the scroll",
  "lines": ["emoji benefit 1", "emoji benefit 2", "emoji benefit 3", "emoji benefit 4"],
  "hashtags": ["FemaleBazaar", "BuyOnlinePakistan", "..."],
  "altText": "one sentence image description",
  "firstComment": "short first comment with extra hashtags and the buy URL",
  "adsHeadlines": ["headline 1", "headline 2", "headline 3", "headline 4"],
  "adsPrimary": ["primary text 1", "primary text 2", "primary text 3", "primary text 4"],
  "adsDescriptions": ["description 1", "description 2", "description 3", "description 4"]
}

Rules:
- 4 benefit lines, each under 110 characters, each starts with an emoji
- Mention comfort, quality, Pakistan delivery / cash on delivery when it fits
- ${sale.onSale ? `Celebrate the real sale: was ${money(sale.regular)}, now ${money(sale.sale)}, save ${sale.savePct}%.` : "Do not invent a fake discount or sale."}
- 12 to 18 hashtags without the # symbol in JSON (we add # later)
- firstComment must include the exact buy URL ${buyUrl}
- adsHeadlines: EXACTLY 4. Max 40 characters each. Include the product name in at least 2. ${sale.onSale ? `At least 2 must feel like a bumper offer / limited sale.` : "Punchy product-name headlines. No fake SALE."}
- adsPrimary: EXACTLY 4. Each 2 to 5 short lines in ONE string using \\n. Emojis. Product name. ${sale.onSale ? "Say bumper offer / limited time and the real prices." : "Shoppable and pretty, no fake discount."} End with a call to shop. Cash on delivery when it fits.
- adsDescriptions: EXACTLY 4. Max 60 characters. Short line under the headline (price, COD, or a benefit).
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
    const adsHeadlines = padList(
      asLines(data.adsHeadlines, 4).map((line) => withShopLinks(line, buyUrl)),
      sale.onSale
        ? [
            `🔥 Bumper Offer ${sale.savePct}% OFF`,
            `Limited Sale · ${clip(name, 22)}`,
            clip(name, 40),
            `Was ${money(sale.regular)} → ${money(sale.sale)}`,
          ]
        : [
            `✨ ${clip(name, 32)}`,
            `Shop ${clip(name, 28)}`,
            `${clip(category, 20)} · FemaleBazaar`,
            `${clip(name, 24)} · COD`,
          ],
    );
    const adsPrimary = padList(
      asRichLines(data.adsPrimary, 4).map((line) => withShopLinks(line, buyUrl)),
      sale.onSale
        ? [
            `🔥 BUMPER OFFER — LIMITED SALE\n${name}\nWas ${money(sale.regular)} → Now ${money(sale.sale)} (${sale.savePct}% OFF)\nCash on delivery across Pakistan. Shop now 💕`,
            `⏳ Limited time only!\nGrab ${name} before the deal ends.\nSave ${sale.savePct}% today — now ${money(sale.sale)}.\nEasy returns · FemaleBazaar 🇵🇰`,
            `😍 ${name}\nThe pretty pick everyone wants — now on a bumper offer.\nWas ${money(sale.regular)}. Now ${money(sale.sale)}.\nTap Shop to order with COD.`,
            `💥 Sale alert on ${name}\n${sale.savePct}% OFF for a short time only.\nSoft, shoppable, and delivered to your door.\nOrder now on FemaleBazaar.`,
          ]
        : [
            `✨ ${name}\nThe pretty pick your cart needs.\nCash on delivery across Pakistan.\nTap Shop — FemaleBazaar 💕`,
            `😍 Meet ${name}\nMade for everyday comfort and a cute look.\nEasy returns. Fast, friendly support.\nShop now on FemaleBazaar.`,
            `🛍️ ${name} is here\nQuality ${category.toLowerCase()} without the fuss.\nOrder today. Pay on delivery.\nFemaleBazaar Pakistan 🇵🇰`,
            `💖 ${name}\nAdd to cart and treat yourself.\nDiscreet box · Easy returns · COD\nShop FemaleBazaar now.`,
          ],
    );
    const adsDescriptions = padList(
      asLines(data.adsDescriptions, 4).map((line) => withShopLinks(line, buyUrl)),
      sale.onSale
        ? [
            `Now ${money(sale.sale)} · ${sale.savePct}% off`,
            `Limited sale · Shop today`,
            `COD across Pakistan`,
            clip(name, 40),
          ]
        : [
            `Shop ${clip(name, 28)}`,
            `Cash on delivery · Easy returns`,
            `FemaleBazaar Pakistan`,
            `Order today · COD`,
          ],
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
      sale.onSale ? "🔥 BUMPER OFFER · LIMITED SALE" : "✨ SHOP THIS LOOK",
      name,
      sale.onSale
        ? `Was ${money(sale.regular)} → Now ${money(sale.sale)} (${sale.savePct}% OFF)`
        : body.price?.trim()
          ? money(Number(body.price))
          : "",
      sale.onSale ? "Hurry — this deal will not last ⏳" : "Cash on delivery · Easy returns",
      "",
      "━━━━━━━━━━━━━━━━",
      "HEADLINES (pick 1)",
      ...numbered(adsHeadlines),
      "━━━━━━━━━━━━━━━━",
      "PRIMARY TEXT (pick 1)",
      ...numbered(adsPrimary),
      "━━━━━━━━━━━━━━━━",
      "DESCRIPTIONS (pick 1)",
      ...numbered(adsDescriptions),
      "━━━━━━━━━━━━━━━━",
      "SHOP LINK",
      buyUrl,
      ...(images.length
        ? ["", "PHOTOS", ...images.map((url, index) => `${index + 1}) ${url}`)]
        : []),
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
