"use client";

import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { IMAGE_QUALITY_RULES } from "@/lib/constants";
import { buildCharacterAnchor, formatDeadlineHuman } from "@/lib/prompt-builder";
import { CharacterProfile, GoalRecord } from "@/types/vision";

interface PromptReviewViewProps {
  goal: GoalRecord;
  character: CharacterProfile;
  onPromptChange: (prompt: string) => void;
  onBackToQuestions: () => void;
  onRegeneratePrompt: () => Promise<void>;
  onGenerateOneImage: () => Promise<void>;
  isAnalyzingPrompt: boolean;
  isGeneratingImage: boolean;
  imageProvider: "gemini" | "openai" | "demo";
}

export function PromptReviewView({
  goal,
  character,
  onPromptChange,
  onBackToQuestions,
  onRegeneratePrompt,
  onGenerateOneImage,
  isAnalyzingPrompt,
  isGeneratingImage,
  imageProvider,
}: PromptReviewViewProps) {
  const [showNegative, setShowNegative] = useState(false);

  const promptValue = goal.currentPrompt || "";
  const characterSummary = buildCharacterAnchor(character);

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Step 3 of 5 — Prompt Review
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
            Review prompt for {goal.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
            Edit any wording below before generating your single photorealistic vision frame.
          </p>
        </div>

        <button
          onClick={onRegeneratePrompt}
          disabled={isAnalyzingPrompt}
          className="btn-secondary shrink-0 self-start md:self-auto"
        >
          {isAnalyzingPrompt ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Rebuild from Answers
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-brand-cyan/35 bg-brand-cyan/10 p-5">
            <div className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
              <Sparkles className="h-3.5 w-3.5" />
              Analysis Summary
            </div>
            <p className="text-sm leading-relaxed text-ink-primary">
              {goal.analysisSummary ||
                `Translating "${goal.title}" into a grounded ${formatDeadlineHuman(
                  goal.answers.deadline
                )} documentary frame.`}
            </p>
          </div>

          <div className="dark-card p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="vision-prompt-editor"
                className="font-display text-lg font-semibold text-ink-primary"
              >
                Detailed Image-Generation Prompt
              </label>
              <span className="rounded-full bg-navy-700 px-3 py-1 text-[11px] font-medium text-ink-secondary">
                Editable • {promptValue.trim().split(/\s+/).filter(Boolean).length} words
              </span>
            </div>

            <textarea
              id="vision-prompt-editor"
              rows={9}
              value={promptValue}
              onChange={(e) => onPromptChange(e.target.value)}
              className="input-dark resize-y text-sm leading-relaxed"
              placeholder="Your detailed cinematic vision-board prompt…"
            />

            <div className="mt-4 rounded-xl border border-navy-600 bg-navy-800">
              <button
                type="button"
                onClick={() => setShowNegative((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
              >
                <span>Strict Realism Exclusions</span>
                {showNegative ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {showNegative && (
                <div className="border-t border-navy-600 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                  {goal.negativeConstraints}
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-navy-600/80 pt-5">
              <button onClick={onBackToQuestions} className="btn-ghost">
                <ArrowLeft className="h-4 w-4" />
                Edit Answers
              </button>

              <div className="flex flex-col items-end gap-2">
                <button
                  onClick={onGenerateOneImage}
                  disabled={!promptValue.trim() || isGeneratingImage}
                  className="btn-primary px-7 py-3"
                >
                  {isGeneratingImage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating one image…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate One Image
                    </>
                  )}
                </button>
                <span className="text-[11px] text-ink-muted">
                  {imageProvider === "demo"
                    ? "Studio Preview Mode (configure API key for live generation)"
                    : `Secured backend: ${
                        imageProvider === "gemini" ? "Gemini Imagen" : "OpenAI Image API"
                      }`}
                </span>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="dark-card p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink-primary">
              <UserCheck className="h-4 w-4 text-brand-cyan" />
              Character Consistency Lock
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">{characterSummary}</p>
            <div className="dark-subcard mt-4 px-3.5 py-2.5 text-[11px] text-ink-secondary">
              Target Date:{" "}
              <strong className="text-brand-cyan">
                {formatDeadlineHuman(goal.answers.deadline)}
              </strong>
            </div>
          </div>

          <div className="dark-card p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink-primary">
              <ShieldCheck className="h-4 w-4 text-status-success" />
              Mandatory Quality Rules
            </div>
            <ul className="space-y-2.5">
              {IMAGE_QUALITY_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5 text-xs text-ink-secondary">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-success" />
                  <span className="leading-relaxed">{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
