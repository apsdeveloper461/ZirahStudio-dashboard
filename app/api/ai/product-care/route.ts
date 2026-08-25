import { NextResponse } from "next/server";
import { isAllowedAdmin } from "@/app/lib/auth";
import { openaiJson } from "@/app/lib/openai";
import { createClient } from "@/app/lib/supabase/server";

export const runtime = "nodejs";

type AiCareFill = {
  care?: string | string[];
};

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
      material?: string;
    };

    const name = body.name?.trim() || "";
    const category = body.category?.trim() || "";
    const subcategory = body.subcategory?.trim() || "";
    const idea = body.idea?.trim() || "";
    const material = body.material?.trim() || "";

    if (!name || !category) {
      return NextResponse.json(
        { error: "Product name and category are required" },
        { status: 400 },
      );
    }

    const data = await openaiJson<AiCareFill>({
      system: `You write wash-and-care instructions for FemaleBazaar products.
Return JSON only. English only. Never use Urdu or Roman Urdu.
Instructions must match THIS product's fabric, category, and use. Do not use generic one-size-fits-all care.`,
      user: `Write care instructions for:
- Product name: ${name}
- Category: ${category}
- Subcategory: ${subcategory || "None"}
- Material: ${material || "Unknown"}
${idea ? `- Product idea: ${idea}` : ""}

Match the real item. Examples:
- Silk / satin / delicate dress: dry clean or hand wash cold, no wring, dry in shade
- Cotton everyday wear: gentle machine wash, do not bleach
- Bras / lingerie / lace: hand wash, no bleach, air dry, do not tumble dry, do not iron lace
- Kitchen / plastic / gadgets: wipe clean, keep dry, no dishwasher unless it fits
- Beauty / wellness: keep away from eyes/heat as relevant

Return this JSON shape:
{
  "care": ["line 1", "line 2", "line 3", "line 4"]
}

Rules:
- 4 to 6 short lines
- One action per line
- No numbering, no extra commentary
- Do not mention prices or brand slogans`,
    });

    const care = asCareLines(data.care);
    if (!care) {
      return NextResponse.json(
        { error: "AI did not return care instructions" },
        { status: 502 },
      );
    }

    return NextResponse.json({ care });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not generate care instructions",
      },
      { status: 500 },
    );
  }
}
