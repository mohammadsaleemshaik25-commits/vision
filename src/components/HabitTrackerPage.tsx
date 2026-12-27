"use client";

import { useState } from "react";
import { Check, Flame, Plus, Trash2, X } from "lucide-react";
import { GoalCategory, GoalRecord, HabitLogRecord, HabitRecord } from "@/types/vision";
import { addDays, getTodayKey } from "@/lib/analytics";
import { CATEGORY_LABELS } from "@/lib/metrics-templates";
import { EmptyDataState } from "@/components/ui/Skeleton";

interface HabitTrackerPageProps {
  goals: GoalRecord[];
  habits: HabitRecord[];
  habitLogs: HabitLogRecord[];
  onAddHabit: (habit: Omit<HabitRecord, "id" | "createdAt">) => void;
  onDeleteHabit: (habitId: string) => void;
  onToggleHabitLog: (habitId: string, logDate: string, status: "completed" | "missed") => void;
}

function computeHabitStreak(habitLogs: HabitLogRecord[], habitId: string): number {
  const doneSet = new Set(
    habitLogs
      .filter((l) => l.habitId === habitId && l.status === "completed")
      .map((l) => l.logDate)
  );
  if (doneSet.size === 0) return 0;
  const today = getTodayKey();
  let cursor = doneSet.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (doneSet.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function HabitTrackerPage({
  goals,
  habits,
  habitLogs,
  onAddHabit,
  onDeleteHabit,
  onToggleHabitLog,
}: HabitTrackerPageProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GoalCategory>("personal-dev");
  const [goalId, setGoalId] = useState<string>("");
  const [targetDays, setTargetDays] = useState(5);

  const today = getTodayKey();
  const last7Days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAddHabit({
      title: title.trim(),
      category,
      goalId: goalId || undefined,
      targetDaysPerWeek: targetDays,
    });
    setTitle("");
    setGoalId("");
    setShowForm(false);
  }

  function getLog(habitId: string, dateKey: string) {
    return habitLogs.find((l) => l.habitId === habitId && l.logDate === dateKey);
  }

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Daily Practice
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
            Habit Tracker
          </h1>
          <p className="mt-1 max-w-xl text-sm text-ink-secondary">
            Click a day to mark completed, click again to mark missed. Updates consistency scores, streaks, and your heatmap instantly.
          </p>
        </div>

        <button onClick={() => setShowForm((v) => !v)} className="btn-primary self-start md:self-auto">
          <Plus className="h-4 w-4" />
          New Habit
        </button>
      </div>

      {/* Modern Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary">
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-md bg-status-success/20 ring-1 ring-status-success/60" />
          Completed
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-md bg-status-danger/20 ring-1 ring-status-danger/60" />
          Missed
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-md bg-navy-700 ring-1 ring-navy-600" />
          Pending
        </span>
      </div>

      {/* Creation Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="dark-card border-brand-cyan/50 p-6 animate-slide-up"
        >
          <h3 className="mb-4 font-display text-lg font-semibold text-ink-primary">
            Create a Daily Habit
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Habit Title
              </label>
              <input
                required
                className="input-dark"
                placeholder="e.g., 30 minutes strength training"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Category
              </label>
              <select
                className="input-dark"
                value={category}
                onChange={(e) => setCategory(e.target.value as GoalCategory)}
              >
                {Object.entries(CATEGORY_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Target Days / Week
              </label>
              <input
                type="number"
                min={1}
                max={7}
                className="input-dark"
                value={targetDays}
                onChange={(e) => setTargetDays(Number(e.target.value))}
              />
            </div>
          </div>

          {goals.length > 0 && (
            <div className="mt-4 max-w-sm">
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Link to Goal (optional)
              </label>
              <select
                className="input-dark"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
              >
                <option value="">No linked goal</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Habit
            </button>
          </div>
        </form>
      )}

      {habits.length === 0 ? (
        <EmptyDataState
          icon={<Flame className="h-5 w-5" />}
          title="No habits tracked yet"
          description="Create your first habit to unlock weekly consistency percentages, streak badges, and heatmap tracking."
          actionLabel="Create Your First Habit"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <div className="grid gap-4">
          {habits.map((habit) => {
            const completed7d = last7Days.filter(
              (dk) => getLog(habit.id, dk)?.status === "completed"
            ).length;
            const rate = Math.min(
              100,
              Math.round((completed7d / Math.max(1, habit.targetDaysPerWeek)) * 100)
            );
            const streak = computeHabitStreak(habitLogs, habit.id);

            return (
              <div key={habit.id} className="dark-card p-5">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  {/* Left Info */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-base font-semibold text-ink-primary">
                        {habit.title}
                      </h3>
                      <span className="rounded-full bg-brand-purple/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-purple">
                        {CATEGORY_LABELS[habit.category]}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-cyan/15 px-2.5 py-0.5 text-[11px] font-medium text-brand-cyan">
                        <Flame className="h-3 w-3" />
                        {streak}d streak
                      </span>
                    </div>

                    <div className="flex max-w-md items-center gap-3">
                      <div className="progress-track flex-1">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-cyan shadow-glowCyan transition-all duration-500"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-brand-cyan">
                        {rate}%
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        ({completed7d}/{habit.targetDaysPerWeek} wk)
                      </span>
                    </div>
                  </div>

                  {/* Weekly Grid */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0">
                    {last7Days.map((dk) => {
                      const d = new Date(`${dk}T12:00:00`);
                      const log = getLog(habit.id, dk);
                      const status = log?.status;
                      const isToday = dk === today;

                      return (
                        <div key={dk} className="flex flex-col items-center gap-1.5">
                          <span
                            className={`text-[10px] font-medium ${
                              isToday ? "text-brand-cyan" : "text-ink-muted"
                            }`}
                          >
                            {d.toLocaleDateString("en-US", { weekday: "narrow" })}{" "}
                            {d.getDate()}
                          </span>
                          <button
                            onClick={() =>
                              onToggleHabitLog(
                                habit.id,
                                dk,
                                status === "completed" ? "missed" : "completed"
                              )
                            }
                            title={
                              status === "completed"
                                ? "Completed (click to mark missed)"
                                : status === "missed"
                                ? "Missed (click to mark completed)"
                                : "Pending (click to mark completed)"
                            }
                            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-150 active:scale-95 ${
                              status === "completed"
                                ? "border-status-success bg-status-success/20 text-status-success shadow-[0_0_14px_-4px_rgba(40,201,151,0.55)]"
                                : status === "missed"
                                ? "border-status-danger bg-status-danger/20 text-status-danger"
                                : isToday
                                ? "border-brand-cyan/60 bg-navy-700 text-transparent hover:bg-brand-cyan/15"
                                : "border-navy-600 bg-navy-700/80 text-transparent hover:border-brand-blue/60"
                            }`}
                          >
                            {status === "completed" ? (
                              <Check className="h-4 w-4" strokeWidth={2.8} />
                            ) : status === "missed" ? (
                              <X className="h-4 w-4" strokeWidth={2.5} />
                            ) : null}
                          </button>
                        </div>
                      );
                    })}

                    <button
                      onClick={() => onDeleteHabit(habit.id)}
                      className="ml-2 mt-5 rounded-lg p-2 text-ink-muted transition-colors hover:bg-status-danger/15 hover:text-status-danger"
                      title="Delete habit"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
