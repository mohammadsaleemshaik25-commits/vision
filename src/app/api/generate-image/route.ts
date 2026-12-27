import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CATEGORY_SAMPLE_IMAGE_MAP } from "@/lib/constants";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const requestSchema = z.object({
  goalId: z.string().min(1),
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
  prompt: z.string().min(10).max(4000),
  negativeConstraints: z.string().optional().default(""),
  variationSeed: z.number().optional().default(0),
});

async function generateWithGeminiImagen(prompt: string, negativeConstraints: string) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_IMAGE_MODEL?.trim() || "imagen-3.0-generate-002";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:predict?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      instances: [
        {
          prompt: negativeConstraints
            ? `${prompt}\n\nAvoid strictly: ${negativeConstraints}`
            : prompt,
        },
      ],
      parameters: {
        sampleCount: 1,
        aspectRatio: "4:3",
        personGeneration: "allow_adult",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini Imagen error (${res.status}): ${errText.slice(0, 240)}`);
  }

  const data = await res.json();
  const base64 = data?.predictions?.[0]?.bytesBase64Encoded;
  const mime = data?.predictions?.[0]?.mimeType || "image/png";
  if (!base64) {
    throw new Error("Gemini Imagen did not return an image.");
  }

  return {
    dataUrl: `data:${mime};base64,${base64}`,
    base64,
    mime,
    provider: "gemini" as const,
    model,
  };
}

async function generateWithOpenAI(prompt: string, negativeConstraints: string) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.OPENAI_IMAGE_MODEL?.trim() || "gpt-image-1";
  const fullPrompt = negativeConstraints
    ? `${prompt} Strictly avoid: ${negativeConstraints}.`
    : prompt;

  const body: Record<string, unknown> = {
    model,
    prompt: fullPrompt,
    n: 1,
  };

  if (model.startsWith("gpt-image")) {
    body.size = "1536x1024";
    body.quality = "high";
  } else {
    body.size = "1792x1024";
    body.response_format = "b64_json";
  }

  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI Image API error (${res.status}): ${errText.slice(0, 240)}`);
  }

  const data = await res.json();
  const item = data?.data?.[0];
  if (item?.b64_json) {
    return {
      dataUrl: `data:image/png;base64,${item.b64_json}`,
      base64: item.b64_json,
      mime: "image/png",
      provider: "openai" as const,
      model,
    };
  }
  if (item?.url) {
    return {
      dataUrl: item.url as string,
      base64: null as string | null,
      mime: "image/png",
      provider: "openai" as const,
      model,
    };
  }
  throw new Error("OpenAI did not return an image.");
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.json();
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid image generation request.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { goalId, category, prompt, negativeConstraints, variationSeed } = parsed.data;
    const preferred = (process.env.AI_IMAGE_PROVIDER || "auto").toLowerCase();
    const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
    const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());

    let generated:
      | {
          dataUrl: string;
          base64: string | null;
          mime: string;
          provider: "gemini" | "openai";
          model: string;
        }
      | null = null;

    if (preferred === "openai" && hasOpenAI) {
      generated = await generateWithOpenAI(prompt, negativeConstraints);
    } else if (preferred === "gemini" && hasGemini) {
      generated = await generateWithGeminiImagen(prompt, negativeConstraints);
    } else if (hasGemini) {
      generated = await generateWithGeminiImagen(prompt, negativeConstraints);
    } else if (hasOpenAI) {
      generated = await generateWithOpenAI(prompt, negativeConstraints);
    }

    // If a live AI key generated the image, optionally store in Supabase Storage
    if (generated) {
      let storagePath: string | undefined;
      try {
        const supabase = await createSupabaseServerClient();
        if (supabase && generated.base64) {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            const buffer = Buffer.from(generated.base64, "base64");
            const ext = generated.mime.includes("jpeg") ? "jpg" : "png";
            storagePath = `${user.id}/${goalId}/${Date.now()}.${ext}`;
            const { error: uploadError } = await supabase.storage
              .from("vision-images")
              .upload(storagePath, buffer, {
                contentType: generated.mime,
                upsert: true,
              });
            if (uploadError) {
              storagePath = undefined;
            }
          }
        }
      } catch {
        storagePath = undefined;
      }

      return NextResponse.json({
        imageUrl: generated.dataUrl,
        storagePath,
        provider: generated.provider,
        model: generated.model,
        demoMode: false,
      });
    }

    // Graceful Studio Preview Mode when no backend AI key is configured yet.
    const uniqueSamples = Array.from(new Set(Object.values(CATEGORY_SAMPLE_IMAGE_MAP)));
    const primaryUrl = CATEGORY_SAMPLE_IMAGE_MAP[category] ?? CATEGORY_SAMPLE_IMAGE_MAP.custom;
    let selectedUrl = primaryUrl;
    if (variationSeed > 0 && uniqueSamples.length > 1) {
      const idx = Math.max(0, uniqueSamples.indexOf(primaryUrl));
      selectedUrl = uniqueSamples[(idx + variationSeed) % uniqueSamples.length];
    }

    // Slight intentional pause so the studio transition feels calm & deliberate
    await new Promise((resolve) => setTimeout(resolve, 900));

    return NextResponse.json({
      imageUrl: selectedUrl,
      provider: "demo",
      model: "editorial-preview-v1",
      demoMode: true,
      note: "Showing a photorealistic Studio Preview frame. Add GEMINI_API_KEY or OPENAI_API_KEY in .env.local to generate live custom AI imagery.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Image generation failed. Please verify your backend API key.",
      },
      { status: 500 }
    );
  }
}
