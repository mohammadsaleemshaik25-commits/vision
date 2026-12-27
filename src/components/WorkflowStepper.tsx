"use client";

import { Check } from "lucide-react";
import { WorkflowView } from "@/types/vision";

interface WorkflowStepperProps {
  activeView: WorkflowView;
  canNavigateTo: (view: WorkflowView) => boolean;
  onSelectView: (view: WorkflowView) => void;
  activeGoalTitle?: string;
}

const STEPS: Array<{ id: WorkflowView; label: string; short: string }> = [
  { id: "select", label: "Select Goals", short: "Select" },
  { id: "questions", label: "Guided Questions", short: "Questions" },
  { id: "prompt", label: "Review Prompt", short: "Prompt" },
  { id: "generate", label: "Generate One Image", short: "Generate" },
  { id: "dashboard", label: "Dashboard", short: "Home" },
];

export function WorkflowStepper({
  activeView,
  canNavigateTo,
  onSelectView,
  activeGoalTitle,
}: WorkflowStepperProps) {
  const currentIdx = STEPS.findIndex((s) => s.id === activeView);

  return (
    <div className="mb-7 rounded-2xl border border-navy-600/80 bg-navy-750 px-4 py-3.5 shadow-card sm:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-y-2">
          {STEPS.map((step, idx) => {
            const isActive = step.id === activeView;
            const isDone = currentIdx > idx;
            const unlocked = canNavigateTo(step.id);

            return (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => unlocked && onSelectView(step.id)}
                  disabled={!unlocked}
                  className={`group flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs transition-all ${
                    isActive
                      ? "bg-brand-cyan/15 font-semibold text-brand-cyan ring-1 ring-brand-cyan/35"
                      : isDone
                      ? "text-ink-primary hover:bg-navy-700"
                      : unlocked
                      ? "text-ink-secondary hover:bg-navy-700 hover:text-ink-primary"
                      : "cursor-not-allowed text-ink-muted/60"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold transition-all ${
                      isActive
                        ? "bg-brand-cyan text-navy-950 shadow-glowCyan"
                        : isDone
                        ? "bg-status-success/20 text-status-success"
                        : "border border-navy-600 bg-navy-800 text-ink-muted"
                    }`}
                  >
                    {isDone ? <Check className="h-3 w-3" strokeWidth={2.5} /> : idx + 1}
                  </span>
                  <span className="hidden sm:inline">{step.label}</span>
                  <span className="sm:hidden">{step.short}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`mx-1.5 h-px w-4 sm:w-6 ${
                      currentIdx > idx ? "bg-brand-cyan/60" : "bg-navy-600"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {activeGoalTitle && activeView !== "select" && activeView !== "dashboard" && (
          <div className="flex items-center gap-2 text-xs text-ink-secondary lg:border-l lg:border-navy-600 lg:pl-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-cyan">
              Active
            </span>
            <span className="max-w-[220px] truncate font-medium text-ink-primary">
              {activeGoalTitle}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
