import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { analyzeAndBuildPrompt } from "@/lib/prompt-builder";
import { IMAGE_QUALITY_RULES } from "@/lib/constants";

const requestSchema = z.object({
  goalTitle: z.string().min(1).max(200),
  category: z.enum([
    "fitness",
    "career",
    "education",
    "finance",
    "personal-dev",
    "communication",
    "lifestyle",
    "travel",
    "custom",
  ]),
  answers: z.object({
    achievement: z.string().default(""),
    currentSituation: z.string().default(""),
    targetResult: z.string().default(""),
    deadline: z.string().default("2027-09-30"),
    habitsActions: z.string().default(""),
    environment: z.string().default(""),
    emotions: z.string().default(""),
  }),
  character: z.object({
    ageRange: z.string().default("late 20s"),
    presentation: z.string().default("adult"),
    appearance: z.string().default(""),
    hairStyle: z.string().default(""),
    build: z.string().default("natural healthy proportions"),
    styleAesthetic: z.string().default("minimalist understated neutral wardrobe"),
  }),
});

async function refineWithGemini(basePrompt: string, payload: z.infer<typeof requestSchema>) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const systemPrompt = [
    "You are an editorial creative director crafting photorealistic 35mm documentary vision-board prompts.",
    "Strictly enforce these rules:",
    ...IMAGE_QUALITY_RULES.map((r) => `- ${r}`),
    "Return valid JSON only with two keys: analysisSummary (2-3 warm grounded sentences summarizing the user's journey and visual story) and prompt (one richly detailed cinematic photography prompt under 220 words with no text/logos/watermarks).",
  ].join("\n");

  const userContent = JSON.stringify({
    goalTitle: payload.goalTitle,
    category: payload.category,
    answers: payload.answers,
    characterConsistency: payload.character,
    draftPrompt: basePrompt,
  });

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\nUSER_INPUT:\n${userContent}` }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.55,
        },
      }),
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  const parsed = JSON.parse(text);
  if (typeof parsed.prompt === "string" && typeof parsed.analysisSummary === "string") {
    return {
      analysisSummary: parsed.analysisSummary,
      prompt: parsed.prompt,
      provider: "gemini" as const,
    };
  }
  return null;
}

async function refineWithOpenAI(basePrompt: string, payload: z.infer<typeof requestSchema>) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.55,
      messages: [
        {
          role: "system",
          content: [
            "You are an editorial creative director crafting photorealistic 35mm documentary vision-board prompts.",
            "Strictly enforce these rules:",
            ...IMAGE_QUALITY_RULES.map((r) => `- ${r}`),
            'Return JSON with keys "analysisSummary" (2-3 grounded warm sentences) and "prompt" (one detailed photorealistic photography prompt under 220 words, no text/logos/watermarks).',
          ].join("\n"),
        },
        {
          role: "user",
          content: JSON.stringify({
            goalTitle: payload.goalTitle,
            category: payload.category,
            answers: payload.answers,
            characterConsistency: payload.character,
            draftPrompt: basePrompt,
          }),
        },
      ],
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) return null;
  const parsed = JSON.parse(content);
  if (typeof parsed.prompt === "string" && typeof parsed.analysisSummary === "string") {
    return {
      analysisSummary: parsed.analysisSummary,
      prompt: parsed.prompt,
      provider: "openai" as const,
    };
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json();
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid prompt analysis request.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const base = analyzeAndBuildPrompt({
      ...parsed.data,
      answers: {
        ...parsed.data.answers,
        updatedAt: new Date().toISOString(),
      },
    });
    const preferred = (process.env.AI_IMAGE_PROVIDER || "auto").toLowerCase();

    let refined: {
      analysisSummary: string;
      prompt: string;
      provider: "gemini" | "openai";
    } | null = null;

    try {
      if (preferred === "openai") {
        refined = await refineWithOpenAI(base.prompt, parsed.data);
      } else if (preferred === "gemini") {
        refined = await refineWithGemini(base.prompt, parsed.data);
      } else {
        refined =
          (await refineWithGemini(base.prompt, parsed.data)) ??
          (await refineWithOpenAI(base.prompt, parsed.data));
      }
    } catch {
      refined = null;
    }

    return NextResponse.json({
      analysisSummary: refined?.analysisSummary ?? base.analysisSummary,
      prompt: refined?.prompt ?? base.prompt,
      negativeConstraints: base.negativeConstraints,
      qualityChecklist: base.qualityChecklist,
      provider: refined?.provider ?? "local",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to analyze answers." },
      { status: 500 }
    );
  }
}
