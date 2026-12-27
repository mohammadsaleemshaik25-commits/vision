"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Sparkles,
  MessageCircle,
  Edit3,
} from "lucide-react";
import { GUIDED_QUESTIONS } from "@/lib/constants";
import { AnswerFieldKey, GoalAnswer, GoalRecord } from "@/types/vision";

interface GuidedQuestionsViewProps {
  goals: GoalRecord[];
  activeGoal: GoalRecord;
  onSelectGoal: (goalId: string) => void;
  onSaveAnswer: (goalId: string, key: AnswerFieldKey, value: string, isFinal?: boolean) => void;
  onCreatePrompt: () => Promise<void>;
  isAnalyzingPrompt: boolean;
}

export function GuidedQuestionsView({
  goals,
  activeGoal,
  onSelectGoal,
  onSaveAnswer,
  onCreatePrompt,
  isAnalyzingPrompt,
}: GuidedQuestionsViewProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const firstEmpty = GUIDED_QUESTIONS.findIndex(
      (q) => !activeGoal.answers[q.key]?.toString().trim()
    );
    const nextIdx = firstEmpty === -1 ? GUIDED_QUESTIONS.length - 1 : firstEmpty;
    setStepIndex(nextIdx);
    setDraft(activeGoal.answers[GUIDED_QUESTIONS[nextIdx].key] || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGoal.id]);

  const currentQuestion = GUIDED_QUESTIONS[stepIndex];
  const answeredCount = GUIDED_QUESTIONS.filter((q) =>
    Boolean(activeGoal.answers[q.key]?.toString().trim())
  ).length;
  const allAnswered = answeredCount === GUIDED_QUESTIONS.length;
  const progressPct = Math.round(((stepIndex + 1) / GUIDED_QUESTIONS.length) * 100);

  function goToStep(idx: number) {
    if (draft.trim() !== (activeGoal.answers[currentQuestion.key] || "")) {
      onSaveAnswer(activeGoal.id, currentQuestion.key, draft.trim(), false);
    }
    setStepIndex(idx);
    setDraft(activeGoal.answers[GUIDED_QUESTIONS[idx].key] || "");
  }

  function handleNext() {
    const val = draft.trim();
    if (!val) return;
    const isFinal = stepIndex === GUIDED_QUESTIONS.length - 1;
    onSaveAnswer(activeGoal.id, currentQuestion.key, val, isFinal);
    if (!isFinal) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      setDraft(activeGoal.answers[GUIDED_QUESTIONS[nextIdx].key] || "");
    }
  }

  function handleSuggestionClick(suggestion: string) {
    if (!draft.trim()) {
      setDraft(suggestion);
    } else if (!draft.toLowerCase().includes(suggestion.toLowerCase())) {
      setDraft(`${draft.trim()}, ${suggestion.toLowerCase()}`);
    }
  }

  async function handleFinishAndAnalyze() {
    const val = draft.trim();
    if (val) {
      onSaveAnswer(activeGoal.id, currentQuestion.key, val, true);
    }
    await onCreatePrompt();
  }

  return (
    <div className="grid gap-6 pb-20 lg:grid-cols-12 animate-fade-in">
      <aside className="space-y-4 lg:col-span-4">
        <div className="dark-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
              Selected Goals
            </span>
            <span className="text-[11px] text-ink-muted">{goals.length} total</span>
          </div>
          <div className="space-y-2">
            {goals.map((goal) => {
              const isCurrent = goal.id === activeGoal.id;
              const qDone = GUIDED_QUESTIONS.filter((q) =>
                Boolean(goal.answers[q.key]?.toString().trim())
              ).length;
              const isReady = qDone === GUIDED_QUESTIONS.length;

              return (
                <button
                  key={goal.id}
                  onClick={() => onSelectGoal(goal.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${
                    isCurrent
                      ? "border-brand-cyan/70 bg-brand-cyan/15 text-ink-primary"
                      : "border-navy-600/70 bg-navy-800 text-ink-secondary hover:border-brand-blue/50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-semibold text-ink-primary">
                      {goal.title}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] ${
                        isCurrent ? "text-brand-cyan" : "text-ink-muted"
                      }`}
                    >
                      {goal.images.length > 0
                        ? "Image created"
                        : isReady
                        ? "Answers complete"
                        : `${qDone} / ${GUIDED_QUESTIONS.length} answered`}
                    </div>
                  </div>
                  {isReady || goal.images.length > 0 ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
                  ) : (
                    <span className="text-[11px] font-semibold text-ink-muted">
                      {qDone}/7
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="dark-card p-5">
          <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Saved Reflections — {activeGoal.title}
          </div>
          <div className="space-y-2">
            {GUIDED_QUESTIONS.map((q, idx) => {
              const value = activeGoal.answers[q.key as keyof GoalAnswer] as string;
              const active = idx === stepIndex;
              return (
                <button
                  key={q.key}
                  onClick={() => goToStep(idx)}
                  className={`group flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors ${
                    active
                      ? "bg-brand-blue/15 text-ink-primary ring-1 ring-brand-blue/35"
                      : "text-ink-secondary hover:bg-navy-700"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      {idx + 1}. {q.label}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-primary">
                      {value?.trim() ? value : "Waiting for answer…"}
                    </p>
                  </div>
                  {value?.trim() && (
                    <Edit3 className="mt-1 h-3 w-3 shrink-0 text-brand-cyan opacity-0 transition-opacity group-hover:opacity-100" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <section className="lg:col-span-8">
        <div className="dark-card p-6 sm:p-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <MessageCircle className="h-4 w-4 text-brand-cyan" />
              <span>
                Question <strong className="text-ink-primary">{stepIndex + 1}</strong> of{" "}
                {GUIDED_QUESTIONS.length}
              </span>
              <span className="text-navy-500">•</span>
              <span className="font-semibold text-brand-cyan">{currentQuestion.label}</span>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-status-success">
              Auto-saved
            </span>
          </div>

          <div className="progress-track mb-7">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          {stepIndex > 0 && activeGoal.answers[GUIDED_QUESTIONS[stepIndex - 1].key] && (
            <div className="dark-subcard mb-6 px-4 py-3 text-xs text-ink-secondary">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Previous Answer
              </span>
              <p className="mt-1 line-clamp-2 text-ink-primary">
                “{activeGoal.answers[GUIDED_QUESTIONS[stepIndex - 1].key]}”
              </p>
            </div>
          )}

          <div className="space-y-3 animate-slide-up" key={`${activeGoal.id}-${stepIndex}`}>
            <h2 className="font-display text-2xl font-bold leading-snug text-ink-primary sm:text-3xl">
              {currentQuestion.question}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
              {currentQuestion.helper}
            </p>

            <div className="pt-3">
              {currentQuestion.inputType === "date" ? (
                <div className="max-w-xs space-y-2">
                  <input
                    type="date"
                    className="input-dark text-sm"
                    value={draft}
                    min="2026-12-27"
                    max="2030-12-31"
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <p className="text-[11px] text-ink-muted">
                    Choose a realistic target date in 2027.
                  </p>
                </div>
              ) : (
                <textarea
                  rows={5}
                  className="input-dark resize-none text-sm leading-relaxed"
                  placeholder={currentQuestion.placeholder}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  autoFocus
                />
              )}
            </div>

            {currentQuestion.suggestions && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-[11px] text-ink-muted">Suggestions:</span>
                {currentQuestion.suggestions.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSuggestionClick(chip)}
                    className="rounded-lg border border-navy-600 bg-navy-800 px-3 py-1 text-xs text-ink-secondary transition-all hover:border-brand-cyan/50 hover:text-brand-cyan"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-navy-600/80 pt-5">
            <button
              type="button"
              onClick={() => goToStep(Math.max(0, stepIndex - 1))}
              disabled={stepIndex === 0}
              className="btn-ghost"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            <div className="flex flex-wrap items-center gap-3">
              {allAnswered && stepIndex < GUIDED_QUESTIONS.length - 1 && (
                <button
                  type="button"
                  onClick={handleFinishAndAnalyze}
                  disabled={isAnalyzingPrompt}
                  className="btn-secondary"
                >
                  <Sparkles className="h-4 w-4 text-brand-cyan" />
                  Review Prompt
                </button>
              )}

              {stepIndex < GUIDED_QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!draft.trim()}
                  className="btn-primary"
                >
                  Save & Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishAndAnalyze}
                  disabled={!draft.trim() || isAnalyzingPrompt}
                  className="btn-primary px-6"
                >
                  {isAnalyzingPrompt ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing answers…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Create Detailed Prompt
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
