import { NextResponse } from "next/server";
import OpenAI from "openai";
import { pickRandomConcept, selectBestConcept } from "@/lib/concept-selector";
import { MOCK_CONCEPTS } from "@/lib/mock-concepts";
import { ALL_RENDER_MODE_IDS } from "@/lib/motion-presets";
import type { CreativeMode, ImageAnalysis } from "@/lib/types";
import {
  ensureUniqueConcepts,
  parseConceptsFromContent,
} from "@/lib/validate-ad-concepts";

const SYSTEM_PROMPT = `You are an elite creative director for short-form video ads (TikTok, Reels, Instagram).
Given an ad script and product images, generate 3-5 DISTINCT creative video editing concepts.

Each concept must map to exactly one renderModeId from this list:
${ALL_RENDER_MODE_IDS.join(", ")}

Rules:
- Return 3-5 concepts with unique flashy names (e.g. "Neon Reveal Blast", "Luxury 3D Poster Float")
- Each concept must feel visually DIFFERENT from the others
- transitions must only use: fade, zoom-blur, glitch, swipe, flash-cut
- Infer imageCategory from images: product, food, fashion, tech, or general
- Return ONLY valid JSON, no markdown

Output format:
{
  "concepts": [
    {
      "id": "string (kebab-case unique id)",
      "name": "string (creative concept name)",
      "description": "string (1-2 sentences describing the visual direction)",
      "renderModeId": "neon-reveal | luxury-3d | cinematic-story | viral-hype",
      "style": "string (e.g. high-energy, luxury, emotional, hype)",
      "transitions": ["glitch", "flash-cut"],
      "motion": "string (motion feel description)",
      "typography": "string (caption style description)",
      "bgStyle": "string (background treatment)"
    }
  ],
  "imageCategory": "product | food | fashion | tech | general"
}`;

type RequestBody = {
  script?: string;
  images?: string[];
  imageAnalysis?: ImageAnalysis;
  creativeMode?: CreativeMode;
};

export async function POST(request: Request) {
  let script = "";
  let images: string[] = [];
  let imageAnalysis: ImageAnalysis | undefined;
  let creativeMode: CreativeMode = "auto";

  try {
    const body = (await request.json()) as RequestBody;
    script = typeof body.script === "string" ? body.script.trim() : "";
    images = Array.isArray(body.images)
      ? body.images.filter((img): img is string => typeof img === "string")
      : [];
    imageAnalysis = body.imageAnalysis;
    if (body.creativeMode === "manual" || body.creativeMode === "shuffle") {
      creativeMode = body.creativeMode;
    }
  } catch {
    return NextResponse.json({
      concepts: MOCK_CONCEPTS,
      selectedConceptId: MOCK_CONCEPTS[0].id,
      selectionReason: "Fallback concepts",
      fallback: true,
    });
  }

  const defaultAnalysis: ImageAnalysis = imageAnalysis ?? {
    avgBrightness: 0.5,
    avgSaturation: 0.4,
    dominantMood: "cinematic",
    imageCategory: "general",
  };

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const concepts = MOCK_CONCEPTS;
    const selected =
      creativeMode === "shuffle"
        ? pickRandomConcept(concepts)
        : concepts[0];
    return NextResponse.json({
      concepts,
      selectedConceptId: selected.id,
      selectionReason: "Using preset creative concepts (no API key)",
      fallback: true,
    });
  }

  try {
    const openai = new OpenAI({ apiKey });

    const analysisBlock = imageAnalysis
      ? `\nImage analysis: brightness=${imageAnalysis.avgBrightness.toFixed(2)}, saturation=${imageAnalysis.avgSaturation.toFixed(2)}, mood=${imageAnalysis.dominantMood}`
      : "";

    const userContent: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [
      {
        type: "text",
        text: `Ad script:\n${script || "(no script — infer from images)"}${analysisBlock}`,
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
      temperature: 0.9,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    let concepts = parseConceptsFromContent(content);
    concepts = ensureUniqueConcepts(concepts);

    if (imageAnalysis && defaultAnalysis.imageCategory === "general") {
      try {
        const parsed = JSON.parse(content.trim());
        const cat = parsed?.imageCategory;
        if (typeof cat === "string") {
          defaultAnalysis.imageCategory = cat as ImageAnalysis["imageCategory"];
        }
      } catch {
        // ignore
      }
    }

    let selectedConceptId: string;
    let selectionReason: string;

    if (creativeMode === "shuffle") {
      const picked = pickRandomConcept(concepts);
      selectedConceptId = picked.id;
      selectionReason = `Shuffled to "${picked.name}"`;
    } else if (creativeMode === "manual") {
      selectedConceptId = concepts[0].id;
      selectionReason = "Manual selection — pick your preferred concept";
    } else {
      const result = selectBestConcept(concepts, {
        script,
        imageAnalysis: defaultAnalysis,
      });
      selectedConceptId = result.selectedId;
      selectionReason = result.reason;
    }

    return NextResponse.json({
      concepts,
      selectedConceptId,
      selectionReason,
      imageAnalysis: defaultAnalysis,
    });
  } catch {
    const concepts = MOCK_CONCEPTS;
    return NextResponse.json({
      concepts,
      selectedConceptId: concepts[0].id,
      selectionReason: "AI unavailable — using preset concepts",
      fallback: true,
    });
  }
}
