"use client";

import { useState } from "react";
import { Award, Plus, Trash2, Trophy } from "lucide-react";
import { AchievementRecord, GoalRecord } from "@/types/vision";
import { EmptyDataState } from "@/components/ui/Skeleton";

interface AchievementsPageProps {
  autoAchievements: AchievementRecord[];
  customAchievements: AchievementRecord[];
  goals: GoalRecord[];
  onAddAchievement: (a: Omit<AchievementRecord, "id">) => void;
  onDeleteAchievement: (id: string) => void;
}

export function AchievementsPage({
  autoAchievements,
  customAchievements,
  goals,
  onAddAchievement,
  onDeleteAchievement,
}: AchievementsPageProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goalId, setGoalId] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAddAchievement({
      title: title.trim(),
      description: description.trim() || "Personal milestone recorded.",
      goalId: goalId || undefined,
      achievedAt: new Date().toISOString(),
      isAuto: false,
    });
    setTitle("");
    setDescription("");
    setGoalId("");
    setShowForm(false);
  }

  const all = [...customAchievements, ...autoAchievements].sort(
    (a, b) => new Date(b.achievedAt).getTime() - new Date(a.achievedAt).getTime()
  );

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Milestone Archive
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
            Achievements
          </h1>
          <p className="mt-1 max-w-xl text-sm text-ink-secondary">
            Unlocked automatically from real streaks, entries, and completed goals — plus personal wins you log manually.
          </p>
        </div>

        <button onClick={() => setShowForm((v) => !v)} className="btn-primary self-start md:self-auto">
          <Plus className="h-4 w-4" />
          Log Milestone
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="dark-card border-brand-cyan/50 p-6 animate-slide-up"
        >
          <h3 className="mb-4 font-display text-lg font-semibold text-ink-primary">
            Record a Personal Achievement
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Achievement Title
              </label>
              <input
                required
                className="input-dark"
                placeholder="e.g., Completed my first 10K run"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Related Goal (optional)
              </label>
              <select
                className="input-dark"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
              >
                <option value="">General personal milestone</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Short Note
            </label>
            <input
              className="input-dark"
              placeholder="Why did this moment matter?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Achievement
            </button>
          </div>
        </form>
      )}

      {all.length === 0 ? (
        <EmptyDataState
          icon={<Trophy className="h-5 w-5" />}
          title="No achievements unlocked yet"
          description="Select a goal, save a vision frame, log a progress entry, or write a journal reflection to unlock milestones."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {all.map((ach) => (
            <div key={ach.id} className="dark-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      ach.isAuto
                        ? "bg-status-warning/15 text-status-warning ring-1 ring-status-warning/30"
                        : "bg-brand-purple/20 text-brand-purple ring-1 ring-brand-purple/35 shadow-glowPurple"
                    }`}
                  >
                    {ach.isAuto ? (
                      <Trophy className="h-5 w-5" strokeWidth={1.8} />
                    ) : (
                      <Award className="h-5 w-5" strokeWidth={1.8} />
                    )}
                  </span>
                  {!ach.isAuto && (
                    <button
                      onClick={() => onDeleteAchievement(ach.id)}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-status-danger/15 hover:text-status-danger"
                      title="Delete milestone"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <h3 className="mt-4 font-display text-base font-semibold text-ink-primary">
                  {ach.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                  {ach.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-navy-600/70 pt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                <span className={ach.isAuto ? "text-status-warning" : "text-brand-cyan"}>
                  {ach.isAuto ? "Auto-Earned" : "Personal Log"}
                </span>
                <span>
                  {new Date(ach.achievedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
