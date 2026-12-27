"use client";

import { useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Coins,
  Compass,
  Home,
  MessageSquareHeart,
  Plane,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { GoalCategory, GoalRecord, MetricEntry } from "@/types/vision";
import { CATEGORY_LABELS } from "@/lib/metrics-templates";
import { formatDeadlineHuman } from "@/lib/prompt-builder";
import { EmptyDataState } from "@/components/ui/Skeleton";

interface MyGoalsPageProps {
  goals: GoalRecord[];
  metricEntries: MetricEntry[];
  onOpenGoalDetail: (goalId: string) => void;
  onOpenStudio: () => void;
  onUpdateProgress: (goalId: string, progress: number) => void;
  onToggleComplete: (goalId: string) => void;
  onDeleteGoal: (goalId: string) => void;
}

const CATEGORY_ICONS: Record<
  GoalCategory,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  fitness: Activity,
  career: Briefcase,
  education: BookOpen,
  finance: Coins,
  "personal-dev": Compass,
  communication: MessageSquareHeart,
  lifestyle: Home,
  travel: Plane,
  custom: Sparkles,
};

export function MyGoalsPage({
  goals,
  metricEntries,
  onOpenGoalDetail,
  onOpenStudio,
  onUpdateProgress,
  onToggleComplete,
  onDeleteGoal,
}: MyGoalsPageProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed">("all");

  const filtered = goals.filter((g) => {
    const matchesSearch =
      g.title.toLowerCase().includes(search.toLowerCase()) ||
      CATEGORY_LABELS[g.category].toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (statusFilter === "completed") return g.status === "completed";
    if (statusFilter === "active") return g.status !== "completed";
    return true;
  });

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Goal Directory
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
            My 2027 Goals
          </h1>
          <p className="mt-1 max-w-xl text-sm text-ink-secondary">
            Manage targets, monitor progress bars, and drill into each goal’s dedicated metrics and history.
          </p>
        </div>

        <button onClick={onOpenStudio} className="btn-primary self-start md:self-auto">
          <Plus className="h-4 w-4" />
          Select / Create Goals
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            className="input-dark py-2.5 pl-10 text-sm"
            placeholder="Search goals or categories…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-navy-600 bg-navy-800 p-1">
          {(["all", "active", "completed"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-4 py-1.5 text-xs font-medium capitalize transition-all ${
                statusFilter === tab
                  ? "bg-brand-blue text-white shadow-glowBlue"
                  : "text-ink-secondary hover:text-ink-primary"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyDataState
          icon={<Sparkles className="h-5 w-5" />}
          title={goals.length === 0 ? "No goals added yet" : "No matching goals"}
          description="Select goals inside AI Vision Studio to begin planning and tracking real progress."
          actionLabel="Open AI Vision Studio"
          onAction={onOpenStudio}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((goal) => {
            const Icon = CATEGORY_ICONS[goal.category];
            const entryCount = metricEntries.filter((e) => e.goalId === goal.id).length;
            const isCompleted = goal.status === "completed";

            return (
              <article
                key={goal.id}
                className="dark-card dark-card-hover flex flex-col p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue/20 to-brand-cyan/15 text-brand-cyan ring-1 ring-brand-blue/30">
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-purple">
                        {CATEGORY_LABELS[goal.category]}
                      </span>
                      <button
                        onClick={() => onOpenGoalDetail(goal.id)}
                        className="block truncate text-left font-display text-base font-semibold text-ink-primary hover:text-brand-cyan"
                      >
                        {goal.title}
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-status-danger/15 hover:text-status-danger"
                    title="Delete goal"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-brand-cyan" />
                    {formatDeadlineHuman(goal.answers.deadline)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BarChart3 className="h-3.5 w-3.5 text-brand-blue" />
                    {entryCount} {entryCount === 1 ? "entry" : "entries"}
                  </span>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-secondary">Progress</span>
                    <span className="font-display text-sm font-bold text-brand-cyan">
                      {goal.progress}%
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={goal.progress}
                    onChange={(e) => onUpdateProgress(goal.id, Number(e.target.value))}
                    className="range-dark w-full"
                    aria-label={`Adjust progress for ${goal.title}`}
                  />
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-navy-600/70 pt-4 mt-5">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                      isCompleted
                        ? "bg-status-success/15 text-status-success"
                        : "bg-navy-700 text-ink-secondary"
                    }`}
                  >
                    {goal.status.replace(/_/g, " ")}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggleComplete(goal.id)}
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isCompleted
                          ? "bg-status-success/15 text-status-success hover:bg-status-success/25"
                          : "bg-navy-700 text-ink-secondary hover:text-ink-primary"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onOpenGoalDetail(goal.id)}
                      className="btn-cyan px-3.5 py-1.5 text-xs"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
