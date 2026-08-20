const OPENAI_URL = "https://api.openai.com/v1";

export function getOpenAiKey() {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new Error("OPENAI_API_KEY is missing. Add it to .env.local");
  }
  return key;
}

export async function openaiJson<T>(params: {
  system: string;
  user: string;
}): Promise<T> {
  const key = getOpenAiKey();
  const model = process.env.OPENAI_TEXT_MODEL?.trim() || "gpt-4o-mini";
  const res = await fetch(`${OPENAI_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: params.system },
        { role: "user", content: params.user },
      ],
    }),
  });

  const body = (await res.json().catch(() => ({}))) as {
    error?: { message?: string };
    choices?: { message?: { content?: string } }[];
  };

  if (!res.ok) {
    throw new Error(body.error?.message || "OpenAI request failed");
  }

  const text = body.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty AI response");

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("AI returned invalid JSON");
  }
}

export async function openaiImage(params: {
  prompt: string;
  size?: "1024x1024" | "1536x1024" | "1024x1536";
}) {
  const key = getOpenAiKey();
  const model = process.env.OPENAI_IMAGE_MODEL?.trim() || "gpt-image-1-mini";
  const sizes = params.size
    ? [params.size, "1024x1024" as const]
    : (["1024x1024"] as const);

  let lastError = "OpenAI image request failed";

  for (const size of sizes) {
    const res = await fetch(`${OPENAI_URL}/images/generations`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        prompt: params.prompt,
        n: 1,
        size,
      }),
    });

    const body = (await res.json().catch(() => ({}))) as {
      error?: { message?: string };
      data?: { b64_json?: string; url?: string }[];
    };

    if (!res.ok) {
      lastError = body.error?.message || lastError;
      continue;
    }

    const item = body.data?.[0];
    if (item?.b64_json) {
      return `data:image/png;base64,${item.b64_json}`;
    }
    if (item?.url) {
      const img = await fetch(item.url);
      if (!img.ok) throw new Error("Could not download generated image");
      const buf = Buffer.from(await img.arrayBuffer());
      const mime = img.headers.get("content-type") || "image/png";
      return `data:${mime};base64,${buf.toString("base64")}`;
    }
    lastError = "Empty image response";
  }

  throw new Error(lastError);
}
