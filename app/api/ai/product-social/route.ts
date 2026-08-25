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

function asLines(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item || "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, 6);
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
    };

    const name = body.name?.trim() || "";
    const category = body.category?.trim() || "";
    const subcategory = body.subcategory?.trim() || "";
    const idea = body.idea?.trim() || "";
    const material = body.material?.trim() || "";
    const slug = body.slug?.trim() || "";
    const buyUrl = shopProductUrl(slug || name);
    const price = body.salePrice?.trim() || body.price?.trim() || "";

    if (!name || !category) {
      return NextResponse.json(
        { error: "Product name and category are required" },
        { status: 400 },
      );
    }

    const data = await openaiJson<AiSocialFill>({
      system: `You write Facebook and Instagram shop captions for FemaleBazaar, a Pakistan women's store.
Return JSON only. English only. Never use Urdu or Roman Urdu.
Write for THIS product only. Sound warm, pretty, and shoppable. Help the post get found on Facebook and Instagram.`,
      user: `Create social content for:
- Product name: ${name}
- Category: ${category}
- Subcategory: ${subcategory || "None"}
- Material: ${material || "Unknown"}
- Price (PKR): ${price || "Not set"}
- Buy URL (use this exact URL): ${buyUrl}
${idea ? `- Product idea: ${idea}` : ""}

Return this JSON shape:
{
  "hook": "1 short first line that stops the scroll",
  "lines": ["benefit line 1", "benefit line 2", "benefit line 3"],
  "hashtags": ["FemaleBazaar", "BuyOnlinePakistan", "..."],
  "altText": "one sentence image description for accessibility and ranking",
  "firstComment": "a short first comment with extra hashtags and the buy URL"
}

Rules:
- 3 benefit lines, each under 110 characters
- Mention comfort, quality, Pakistan delivery / cash on delivery when it fits
- Do not invent a fake discount
- 12 to 18 hashtags without the # symbol in JSON (we add # later)
- Mix brand, product type, category, Pakistan, and shop intent
- No spam like follow4follow. No competitor brand names
- firstComment must include the exact buy URL ${buyUrl}
- Never use dashboard.femalebazaar.com`,
    });

    const hook = withShopLinks(String(data.hook || "").trim(), buyUrl);
    const lines = asLines(data.lines).map((line) => withShopLinks(line, buyUrl));
    const hashtags = asTags(data.hashtags);
    const altText = withShopLinks(String(data.altText || "").trim(), buyUrl);
    const firstComment = withShopLinks(
      String(data.firstComment || "").trim(),
      buyUrl,
    );

    const post = [
      hook,
      "",
      ...lines,
      "",
      "Shop now:",
      buyUrl,
      "",
      "Cash on delivery · Easy returns · FemaleBazaar Pakistan",
      "",
      hashtags.join(" "),
      altText ? `\nImage alt: ${altText}` : "",
      firstComment ? `\nFirst comment:\n${firstComment}` : "",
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

    return NextResponse.json({ content: post, buyUrl });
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
