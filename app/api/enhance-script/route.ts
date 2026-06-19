import { NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are an elite copywriter for TikTok, Instagram Reels, and premium startup ads.
Rewrite the user's ad script to be more scroll-stopping, emotionally compelling, and conversion-focused.

Rules:
- Keep the same core product/message and language as the original
- Use punchy, high-impact marketing language (Apple, Nike, premium SaaS tone)
- Open with a hook or pattern interrupt when possible
- End with a strong, specific CTA — never generic phrases like "try now" or "learn more"
- Keep it concise: roughly 30–80 words unless the original is intentionally longer
- Write for spoken voiceover / on-screen captions
- Return ONLY the enhanced script as plain text — no quotes, labels, markdown, or explanation`;

type RequestBody = {
  script?: string;
  images?: string[];
};

export async function POST(request: Request) {
  let script = "";
  let images: string[] = [];

  try {
    const body = (await request.json()) as RequestBody;
    script = typeof body.script === "string" ? body.script.trim() : "";
    images = Array.isArray(body.images)
      ? body.images.filter((img): img is string => typeof img === "string")
      : [];
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!script) {
    return NextResponse.json({ error: "Script is required" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ script, fallback: true });
  }

  try {
    const openai = new OpenAI({ apiKey });

    const userContent: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [
      {
        type: "text",
        text: `Enhance this ad script:\n\n${script}`,
      },
    ];

    for (const image of images.slice(0, 3)) {
      userContent.push({
        type: "image_url",
        image_url: { url: image, detail: "low" },
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.85,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
    });

    const enhanced =
      completion.choices[0]?.message?.content?.trim().replace(/^["']|["']$/g, "") ??
      "";

    return NextResponse.json({
      script: enhanced || script,
      fallback: !enhanced,
    });
  } catch {
    return NextResponse.json({ script, fallback: true });
  }
}
