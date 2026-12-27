import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

function detectProviders() {
  const preferred = (process.env.AI_IMAGE_PROVIDER || "auto").toLowerCase();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());

  let imageProvider: "gemini" | "openai" | "demo" = "demo";
  let promptProvider: "gemini" | "openai" | "local" = "local";

  if (preferred === "gemini" && hasGemini) {
    imageProvider = "gemini";
    promptProvider = "gemini";
  } else if (preferred === "openai" && hasOpenAI) {
    imageProvider = "openai";
    promptProvider = "openai";
  } else if (hasGemini) {
    imageProvider = "gemini";
    promptProvider = "gemini";
  } else if (hasOpenAI) {
    imageProvider = "openai";
    promptProvider = "openai";
  }

  return { imageProvider, promptProvider };
}

export async function GET() {
  const { imageProvider, promptProvider } = detectProviders();

  return NextResponse.json({
    supabaseConfigured: isSupabaseConfigured(),
    imageProvider,
    promptProvider,
  });
}
