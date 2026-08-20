import { NextResponse } from "next/server";
import { isAllowedAdmin } from "@/app/lib/auth";
import { openaiImage } from "@/app/lib/openai";
import { createClient } from "@/app/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const KINDS = ["icon", "image", "banner"] as const;
type ImageKind = (typeof KINDS)[number];

function imagePrompt(
  kind: ImageKind,
  name: string,
  parentName?: string,
) {
  const brand =
    "FemaleBazaar women fashion ecommerce, soft blush pink and cream palette, clean modern look, tasteful modest product styling, no text, no logos, no watermarks, no readable letters, soft studio lighting";
  const subject = parentName
    ? `the subcategory "${name}" within the "${parentName}" collection`
    : `the category "${name}"`;

  if (kind === "icon") {
    return `Minimal square app icon inspired by ${subject}. Simple elegant abstract fabric ribbon or soft product silhouette on pale cream-pink background. Flat, clean, ecommerce-friendly. ${brand}`;
  }
  if (kind === "banner") {
    return `Wide ecommerce category banner inspired by ${subject}. Soft lifestyle product styling with premium fabrics that clearly match this subcategory or category, empty soft space on one side for a headline, blush and cream palette, elegant and modest. ${brand}`;
  }
  return `Square ecommerce category cover photo for ${subject}. Tasteful product photography of women's fashion items that belong specifically to this ${parentName ? "subcategory" : "category"}, neatly arranged, blush pink and cream background, premium and modest. ${brand}`;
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
      kind?: string;
      parentName?: string;
    };
    const name = body.name?.trim() || "";
    const parentName = body.parentName?.trim() || "";
    const kind = KINDS.includes(body.kind as ImageKind)
      ? (body.kind as ImageKind)
      : null;

    if (!name || !kind) {
      return NextResponse.json(
        { error: "Category name and image kind are required" },
        { status: 400 },
      );
    }

    const dataUrl = await openaiImage({
      prompt: imagePrompt(kind, name, parentName || undefined),
      size: kind === "banner" ? "1536x1024" : "1024x1024",
    });

    return NextResponse.json({ dataUrl });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not generate category image",
      },
      { status: 500 },
    );
  }
}
