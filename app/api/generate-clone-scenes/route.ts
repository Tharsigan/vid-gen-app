import { NextResponse } from "next/server";
import OpenAI from "openai";
import { MOCK_SCENES } from "@/lib/mock-scenes";
import { scenesFromScript } from "@/lib/script-to-scenes";
import { buildCloneSceneSystemPrompt } from "@/lib/scene-generation/clone-scene-prompt";
import {
  mapProfileToSceneConstraints,
} from "@/lib/style-mapper";
import type { AdStyleProfile } from "@/lib/types";
import { parseCloneScenesFromContent } from "@/lib/validate-clone-scenes";
import { validateStyleProfile } from "@/lib/validate-style-profile";

type RequestBody = {
  script?: string;
  images?: string[];
  styleProfile?: AdStyleProfile;
};

export async function POST(request: Request) {
  let script = "";
  let images: string[] = [];
  let styleProfile: AdStyleProfile | null = null;

  try {
    const body = (await request.json()) as RequestBody;
    script = typeof body.script === "string" ? body.script.trim() : "";
    images = Array.isArray(body.images)
      ? body.images.filter(
          (img) => typeof img === "string" && img.startsWith("data:image"),
        )
      : [];
    styleProfile = body.styleProfile
      ? validateStyleProfile(body.styleProfile)
      : null;
  } catch {
    return NextResponse.json({ scenes: MOCK_SCENES });
  }

  if (!styleProfile) {
    return NextResponse.json(
      { error: "styleProfile is required for clone mode" },
      { status: 400 },
    );
  }

  const constraints = mapProfileToSceneConstraints(styleProfile);
  const systemPrompt = buildCloneSceneSystemPrompt(styleProfile, constraints);

  const scriptScenes = script ? scenesFromScript(script) : [];

  if (!script && images.length === 0) {
    return NextResponse.json({
      scenes: scriptScenes.length ? scriptScenes : MOCK_SCENES,
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      scenes: scriptScenes.length ? scriptScenes : MOCK_SCENES,
    });
  }

  try {
    const openai = new OpenAI({ apiKey });

    const userContent: OpenAI.Chat.Completions.ChatCompletionContentPart[] = [
      {
        type: "text",
        text: script
          ? `Ad script (use these exact words/phrases for scene captions):\n${script}`
          : "No script provided — generate compelling ad copy from the product images, matching the reference ad style.",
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
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const scenes = parseCloneScenesFromContent(content, constraints);

    return NextResponse.json({
      scenes: scenes.length ? scenes : scriptScenes.length ? scriptScenes : MOCK_SCENES,
    });
  } catch {
    return NextResponse.json({
      scenes: scriptScenes.length ? scriptScenes : MOCK_SCENES,
    });
  }
}
