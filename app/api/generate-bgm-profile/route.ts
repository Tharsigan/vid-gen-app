import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  buildHeuristicMusicProfile,
  inferLanguageFromScript,
  normalizeMusicProfile,
} from "@/lib/bgm-selector";
import { mapProfileToMusicHints } from "@/lib/style-mapper";
import type { AdStyleProfile, MusicProfile, Scene } from "@/lib/types";
import { validateStyleProfile } from "@/lib/validate-style-profile";

const SYSTEM_PROMPT = `You are an expert music supervisor for TikTok, Instagram Reels, and premium marketing ads.
Analyze the ad script and uploaded product images to recommend the perfect background music profile.

Return ONLY valid JSON with this exact shape:
{
  "mood": "luxury | energetic | emotional | hype | calm | cinematic | corporate",
  "tempo": "slow | medium | fast",
  "genre": "lofi | cinematic | trap | pop | corporate | electronic | acoustic",
  "intensity": "low | medium | high",
  "language": "english | hindi | tamil | sinhala | korean | japanese",
  "recommendedBGM": "description of suitable background music style"
}

Rules:
- Match music emotionally to BOTH image content (product type, mood, color tone, environment) AND script tone
- Luxury/fashion ads → soft cinematic piano + ambient pads
- Tech/SaaS ads → clean electronic / minimal synth
- Fitness/sports → high-energy trap / EDM
- Food → warm acoustic / light pop
- Emotional storytelling → piano + strings
- Fashion → deep house / stylish beats
- Infer language from script language, target audience cues, and regional visuals
- Sri Lankan food/hospitality → sinhala or tamil instrumental vibe
- Global SaaS → english electronic/cinematic
- Bollywood-style visuals → hindi upbeat
- Only ONE language per video
- Never suggest random music — always justify the emotional match in recommendedBGM`;

type RequestBody = {
  script?: string;
  scenes?: Scene[];
  images?: string[];
  language?: string;
  styleProfile?: AdStyleProfile;
};

export async function POST(request: Request) {
  let script = "";
  let scenes: Scene[] = [];
  let images: string[] = [];
  let requestedLanguage: string | undefined;
  let styleProfile: AdStyleProfile | null = null;

  try {
    const body = (await request.json()) as RequestBody;
    script = typeof body.script === "string" ? body.script.trim() : "";
    scenes = Array.isArray(body.scenes) ? body.scenes : [];
    images = Array.isArray(body.images)
      ? body.images.filter((img) => typeof img === "string" && img.startsWith("data:image"))
      : [];
    requestedLanguage =
      typeof body.language === "string" ? body.language : undefined;
    styleProfile = body.styleProfile
      ? validateStyleProfile(body.styleProfile)
      : null;
  } catch {
    const fallback = buildHeuristicMusicProfile(scenes, script);
    if (styleProfile) {
      Object.assign(fallback, mapProfileToMusicHints(styleProfile));
    }
    return NextResponse.json({ profile: fallback });
  }

  if (styleProfile && !script && !images.length && !scenes.length) {
    const profile = normalizeMusicProfile({
      ...mapProfileToMusicHints(styleProfile),
      language: (requestedLanguage as MusicProfile["language"]) ?? "english",
      recommendedBGM:
        mapProfileToMusicHints(styleProfile).recommendedBGM ??
        "Style-matched background music",
    });
    return NextResponse.json({ profile });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || (!script && !images.length && !scenes.length)) {
    const fallback = buildHeuristicMusicProfile(scenes, script);
    if (requestedLanguage) {
      fallback.language = normalizeMusicProfile({
        language: requestedLanguage as MusicProfile["language"],
      }).language;
    }
    return NextResponse.json({ profile: fallback });
  }

  try {
    const openai = new OpenAI({ apiKey });

    const sceneSummary = scenes.length
      ? scenes
          .map(
            (s, i) =>
              `Scene ${i + 1}: "${s.text}" (${s.emotion}, ${s.visualStyle})`,
          )
          .join("\n")
      : "No scenes yet";

    const userText = [
      `Ad script:\n${script || "(empty)"}`,
      `\nScene breakdown:\n${sceneSummary}`,
      styleProfile
        ? `\nReference ad audio style:\n${JSON.stringify(mapProfileToMusicHints(styleProfile), null, 2)}`
        : "",
      requestedLanguage
        ? `\nPreferred music language: ${requestedLanguage}`
        : `\nInferred script language hint: ${inferLanguageFromScript(script)}`,
    ].join("");

    const userContent: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [
      { type: "text", text: userText },
    ];

    for (const image of images.slice(0, 3)) {
      userContent.push({
        type: "image_url",
        image_url: { url: image, detail: "low" },
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const parsed = JSON.parse(content) as Partial<MusicProfile>;
    const profile = normalizeMusicProfile({
      ...parsed,
      ...(styleProfile ? mapProfileToMusicHints(styleProfile) : {}),
    });

    if (requestedLanguage) {
      profile.language = normalizeMusicProfile({
        language: requestedLanguage as MusicProfile["language"],
      }).language;
    }

    return NextResponse.json({ profile });
  } catch {
    const fallback = buildHeuristicMusicProfile(scenes, script);
    if (requestedLanguage) {
      fallback.language = normalizeMusicProfile({
        language: requestedLanguage as MusicProfile["language"],
      }).language;
    }
    return NextResponse.json({ profile: fallback });
  }
}
