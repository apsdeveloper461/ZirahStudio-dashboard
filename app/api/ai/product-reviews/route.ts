import { NextResponse } from "next/server";
import { isAllowedAdmin } from "@/app/lib/auth";
import { openaiJson } from "@/app/lib/openai";
import { createClient } from "@/app/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type AiReview = {
  name?: string;
  rating?: number;
  comment?: string;
};

type AiReviewsFill = {
  reviews?: AiReview[];
};

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return Boolean(user && isAllowedAdmin(user));
}

function asReviews(value: unknown, count: number, average: number) {
  const list = Array.isArray(value)
    ? value
    : Array.isArray((value as { reviews?: unknown })?.reviews)
      ? ((value as { reviews?: unknown[] }).reviews as unknown[])
      : [];

  const seen = new Set<string>();
  const reviews: { name: string; rating: number; comment: string }[] = [];

  for (const item of list) {
    if (reviews.length >= count) break;
    const row = item && typeof item === "object" ? (item as AiReview) : {};
    const comment = String(row.comment || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 420);
    if (!comment) continue;
    const key = comment.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const rating = Math.min(
      5,
      Math.max(3, Math.round(Number(row.rating) || average)),
    );
    const name =
      String(row.name || "Customer")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 40) || "Customer";

    reviews.push({ name, rating, comment });
  }

  return reviews;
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
      material?: string;
      colors?: string[];
      sizes?: string[];
      count?: number;
      rating?: number;
    };

    const name = body.name?.trim() || "";
    const category = body.category?.trim() || "";
    const subcategory = body.subcategory?.trim() || "";
    const idea = body.idea?.trim() || "";
    const material = body.material?.trim() || "";
    const colors = Array.isArray(body.colors)
      ? body.colors.map(String).filter(Boolean).slice(0, 8)
      : [];
    const sizes = Array.isArray(body.sizes)
      ? body.sizes.map(String).filter(Boolean).slice(0, 10)
      : [];
    const count = Math.min(25, Math.max(1, Math.floor(Number(body.count) || 0)));
    const average = Math.min(5, Math.max(3, Math.round(Number(body.rating) || 5)));

    if (!name || !category) {
      return NextResponse.json(
        { error: "Product name and category are required" },
        { status: 400 },
      );
    }

    const englishCount = Math.ceil(count / 2)
    const romanCount = count - englishCount

    const data = await openaiJson<AiReviewsFill>({
      system: `You write realistic customer reviews for FemaleBazaar, a Pakistan women's store.
Return JSON only.
Each review is ONE language only. Never mix English and Roman Urdu in the same comment.
Reviews must sound like real shoppers, not ads. Each review must be about THIS product only.`,
      user: `Write exactly ${count} unique reviews for:
- Product name: ${name}
- Category: ${category}
- Subcategory: ${subcategory || "None"}
- Material: ${material || "Unknown"}
- Colors: ${colors.join(", ") || "Not set"}
- Sizes: ${sizes.join(", ") || "Not set"}
${idea ? `- Product idea: ${idea}` : ""}

Language split:
- First ${englishCount} reviews: English only. Every word English. No Urdu. No Roman Urdu.
- Next ${romanCount} reviews: Roman Urdu only (Urdu written in English letters). No English sentences mixed in.

Bad mixed example (never do this): "Fit zabardast hai, very comfortable and packing was neat."
Good English: "The fit is perfect and the packing was neat."
Good Roman Urdu: "Fit zabardast hai aur packing bhi bohat achi thi."

Target average rating: ${average} stars.
Most reviews should be ${average} stars. If there are 6 or more, include 1 or 2 honest ${Math.max(3, average - 1)}-star notes (small things like shade, wait time, or snug first wear) that still recommend the product.

Return this JSON shape:
{
  "reviews": [
    { "name": "Ayesha K.", "rating": 5, "comment": "..." }
  ]
}

Rules:
- Pakistani women's first names. Mix first-name-only and first name + last initial.
- Comments must mention something real about THIS item (fit, fabric, color, use, packing). A kitchen product must not talk about bras. A bra must not talk about pans.
- Vary length: some 1 sentence, some 2-3 short sentences.
- Do not copy the same sentence. Do not say "FemaleBazaar" in every review. Do not invent prices.
- No hashtags. No all-caps. No fake order IDs.
- Never mix languages inside one comment.`,
    })

    const reviews = asReviews(data.reviews, count, average);
    if (!reviews.length) {
      return NextResponse.json(
        { error: "AI did not return reviews" },
        { status: 502 },
      );
    }

    return NextResponse.json({ reviews });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Could not generate reviews",
      },
      { status: 500 },
    );
  }
}
