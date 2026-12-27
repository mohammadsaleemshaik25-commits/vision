"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Download,
  Loader2,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  LayoutDashboard,
} from "lucide-react";
import { formatDeadlineHuman } from "@/lib/prompt-builder";
import { GoalRecord, VisionImageRecord } from "@/types/vision";

interface ImageGenerateViewProps {
  goal: GoalRecord;
  activeImage?: VisionImageRecord;
  nextPendingGoal?: GoalRecord;
  isGenerating: boolean;
  generationError: string | null;
  demoNote: string | null;
  onRegenerate: () => Promise<void>;
  onSaveImage: (imageId: string) => void;
  onBackToPrompt: () => void;
  onProceedToNextGoal: (nextGoalId: string) => void;
  onGoToDashboard: () => void;
  onGoToGallery: () => void;
  allGoalsHaveImages: boolean;
}

export function ImageGenerateView({
  goal,
  activeImage,
  nextPendingGoal,
  isGenerating,
  generationError,
  demoNote,
  onRegenerate,
  onSaveImage,
  onBackToPrompt,
  onProceedToNextGoal,
  onGoToDashboard,
  onGoToGallery,
  allGoalsHaveImages,
}: ImageGenerateViewProps) {
  const [confirmNextOpen, setConfirmNextOpen] = useState(false);

  async function handleDownload() {
    if (!activeImage) return;
    try {
      const link = document.createElement("a");
      link.href = activeImage.imageUrl;
      link.download = `my-vision-2027-${goal.slug}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      window.open(activeImage.imageUrl, "_blank");
    }
  }

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Step 4 of 5 — Single Image Review
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
            {goal.title}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Target: <strong className="text-ink-primary">{formatDeadlineHuman(goal.answers.deadline)}</strong>
            {goal.answers.emotions && (
              <>
                {" "}• Tone: <span className="text-brand-cyan">{goal.answers.emotions}</span>
              </>
            )}
          </p>
        </div>

        <button onClick={onBackToPrompt} className="btn-secondary self-start md:self-auto">
          <ArrowLeft className="h-4 w-4" />
          Refine Prompt
        </button>
      </div>

      <div className="dark-card p-4 sm:p-6">
        <div className="relative mx-auto aspect-[4/3] max-w-4xl overflow-hidden rounded-2xl border border-navy-600 bg-navy-900 shadow-elevated">
          {isGenerating ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-cyan/40 bg-brand-cyan/10 shadow-glowCyan">
                <Loader2 className="h-6 w-6 animate-spin text-brand-cyan" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-xl font-semibold text-ink-primary">
                  Generating your 2027 frame…
                </p>
                <p className="max-w-md text-xs text-ink-secondary">
                  Applying photorealistic lighting, grounded proportions, and your character consistency profile.
                </p>
              </div>
            </div>
          ) : generationError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
              <p className="font-display text-xl font-semibold text-ink-primary">
                Generation failed
              </p>
              <p className="max-w-md text-xs text-status-danger">{generationError}</p>
              <button onClick={onRegenerate} className="btn-primary">
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          ) : activeImage ? (
            <img
              src={activeImage.imageUrl}
              alt={`Vision board image for ${goal.title}`}
              className="h-full w-full object-cover animate-fade-in"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
              <Sparkles className="h-8 w-8 text-brand-cyan" />
              <p className="font-display text-lg font-semibold text-ink-primary">
                Ready to render your image
              </p>
              <button onClick={onRegenerate} className="btn-primary">
                Generate One Image
              </button>
            </div>
          )}

          {activeImage && !isGenerating && (
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full border border-navy-600 bg-navy-950/85 px-3.5 py-1.5 text-[11px] font-medium text-ink-primary backdrop-blur-md">
              <span
                className={`h-2 w-2 rounded-full ${
                  activeImage.provider === "demo"
                    ? "bg-brand-cyan shadow-glowCyan"
                    : "bg-status-success"
                }`}
              />
              {activeImage.provider === "demo"
                ? "Studio Preview Frame"
                : `${activeImage.provider.toUpperCase()} • ${activeImage.model}`}
            </div>
          )}
        </div>

        {demoNote && activeImage?.provider === "demo" && !isGenerating && (
          <div className="mx-auto mt-4 max-w-4xl rounded-xl border border-brand-cyan/30 bg-brand-cyan/10 px-4 py-2.5 text-center text-xs text-ink-secondary">
            {demoNote}
          </div>
        )}

        {activeImage && !isGenerating && (
          <div className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-between gap-4 border-t border-navy-600/80 pt-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button onClick={onRegenerate} className="btn-secondary">
                <RefreshCw className="h-4 w-4" />
                Regenerate
              </button>

              <button onClick={handleDownload} className="btn-secondary">
                <Download className="h-4 w-4" />
                Download
              </button>

              <button
                onClick={() => onSaveImage(activeImage.id)}
                className={activeImage.isSaved ? "btn-cyan" : "btn-primary"}
              >
                {activeImage.isSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    Saved to Gallery
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-4 w-4" />
                    Save Image
                  </>
                )}
              </button>
            </div>

            {nextPendingGoal ? (
              <button onClick={() => setConfirmNextOpen(true)} className="btn-primary">
                Next Goal: {nextPendingGoal.title.split(" ")[0]}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={onGoToDashboard} className="btn-primary">
                <LayoutDashboard className="h-4 w-4" />
                {allGoalsHaveImages ? "Open Dashboard" : "Go to Dashboard"}
              </button>
            )}
          </div>
        )}
      </div>

      {confirmNextOpen && nextPendingGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-navy-600 bg-navy-750 p-7 shadow-elevated">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cyan/15 text-brand-cyan">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-ink-primary">
              Continue to next goal?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {activeImage?.isSaved
                ? `"${goal.title}" is saved in your gallery.`
                : `"${goal.title}" will remain saved as a draft.`}
              {" "}Proceed to{" "}
              <strong className="text-ink-primary">{nextPendingGoal.title}</strong>?
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <button onClick={() => setConfirmNextOpen(false)} className="btn-secondary">
                Stay here
              </button>
              <button
                onClick={() => {
                  setConfirmNextOpen(false);
                  onProceedToNextGoal(nextPendingGoal.id);
                }}
                className="btn-primary"
              >
                Yes, Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {activeImage && (
        <div className="dark-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs text-ink-secondary">
          <span>
            Saved prompt for <strong className="text-ink-primary">{goal.title}</strong>.
          </span>
          <button
            onClick={onGoToGallery}
            className="font-medium text-brand-cyan hover:underline"
          >
            Open Vision Gallery →
          </button>
        </div>
      )}
    </div>
  );
}
