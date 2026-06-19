import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  buildConceptSceneSystemPrompt,
  getConceptSceneConstraints,
} from "@/lib/scene-generation/concept-scene-prompt";
import { MOCK_SCENES } from "@/lib/mock-scenes";
import { scenesFromScript } from "@/lib/script-to-scenes";
import type { CreativeConcept } from "@/lib/types";
import { parseScenesFromContent } from "@/lib/validate-scenes";

const SYSTEM_PROMPT = `You are an elite creative director for TikTok, Instagram Reels, and startup marketing ads.
Transform ad scripts into cinematic scene breakdowns that feel like Apple, Nike, or premium SaaS commercials.

Rules:
- Return 3 to 6 scenes only
- First scene MUST be a scroll-stopping hook (pattern interrupt, bold claim, or curiosity gap)
- Last scene MUST be a powerful CTA (specific, urgent, brand-worthy — never generic like "try now" or "learn more")
- Each caption (text): max 7 words, high-impact marketing copy
- Each duration: 3–5 seconds (integer)
- Total duration: 12–25 seconds
- No boring captions — every line must sound like real paid ad copy
- CRITICAL: Each scene caption MUST use actual words and phrases from the provided ad script — do not invent unrelated copy
- Pull hook, benefits, and CTA lines directly from the script; only trim to max word count
- Return ONLY a valid JSON array, no markdown, no explanation

Each scene object must include ALL fields:
{
  "text": string,
  "duration": number,
  "visualStyle": string (cinematic description, e.g. "slow cinematic zoom with parallax depth", "fast glitch cut", "dramatic push-in"),
  "motion": string (one of: zoom-in, parallax, whip-pan, handheld-shake, smooth-drift),
  "transition": string (one of: fade, zoom-blur, glitch, swipe, flash-cut),
  "emotion": string (one of: premium, urgent, energetic, luxury, inspiring),
  "highlightWords": string[] (1-3 keywords from the caption to emphasize in kinetic typography)
}

Example output:
[
  {
    "text": "Your competition already moved on",
    "duration": 4,
    "visualStyle": "slow cinematic zoom with parallax depth",
    "motion": "parallax",
    "transition": "zoom-blur",
    "emotion": "urgent",
    "highlightWords": ["competition", "moved"]
  },
  {
    "text": "Ship faster. Win bigger.",
    "duration": 4,
    "visualStyle": "dramatic push-in with light leak",
    "motion": "zoom-in",
    "transition": "flash-cut",
    "emotion": "energetic",
    "highlightWords": ["Ship", "Win"]
  }
]`;

type RequestBody = {
  script?: string;
  creativeConcept?: CreativeConcept;
};

export async function POST(request: Request) {
  let script = "";
  let creativeConcept: CreativeConcept | undefined;

  try {
    const body = (await request.json()) as RequestBody;
    script = typeof body.script === "string" ? body.script.trim() : "";
    if (body.creativeConcept && typeof body.creativeConcept === "object") {
      creativeConcept = body.creativeConcept;
    }
  } catch {
    return NextResponse.json({ scenes: MOCK_SCENES });
  }

  if (!script) {
    return NextResponse.json({ scenes: MOCK_SCENES });
  }

  const scriptScenes = scenesFromScript(script);

  const constraints = creativeConcept
    ? getConceptSceneConstraints(creativeConcept)
    : undefined;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      scenes: scriptScenes.length ? scriptScenes : MOCK_SCENES,
    });
  }

  try {
    const openai = new OpenAI({ apiKey });

    const systemPrompt = creativeConcept
      ? buildConceptSceneSystemPrompt(creativeConcept, constraints!)
      : SYSTEM_PROMPT;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.85,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Ad script (use these exact words/phrases for scene captions):\n\n${script}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const scenes = parseScenesFromContent(content, constraints);

    return NextResponse.json({
      scenes: scenes.length ? scenes : scriptScenes.length ? scriptScenes : MOCK_SCENES,
    });
  } catch {
    return NextResponse.json({
      scenes: scriptScenes.length ? scriptScenes : MOCK_SCENES,
    });
  }
}
