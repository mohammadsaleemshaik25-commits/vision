"use client";

import { useState } from "react";
import { BookOpen, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { JournalEntryRecord } from "@/types/vision";
import { getTodayKey } from "@/lib/analytics";
import { EmptyDataState } from "@/components/ui/Skeleton";

interface DailyJournalPageProps {
  entries: JournalEntryRecord[];
  onSaveEntry: (
    entry: Omit<JournalEntryRecord, "id" | "createdAt" | "updatedAt">,
    existingId?: string
  ) => void;
  onDeleteEntry: (id: string) => void;
}

export function DailyJournalPage({
  entries,
  onSaveEntry,
  onDeleteEntry,
}: DailyJournalPageProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [entryDate, setEntryDate] = useState(getTodayKey());
  const [mood, setMood] = useState(4);
  const [energy, setEnergy] = useState(4);
  const [gratitude, setGratitude] = useState("");
  const [topWin, setTopWin] = useState("");
  const [lesson, setLesson] = useState("");
  const [reflection, setReflection] = useState("");
  const [search, setSearch] = useState("");

  function resetForm() {
    setEditingId(null);
    setEntryDate(getTodayKey());
    setMood(4);
    setEnergy(4);
    setGratitude("");
    setTopWin("");
    setLesson("");
    setReflection("");
  }

  function startEdit(entry: JournalEntryRecord) {
    setEditingId(entry.id);
    setEntryDate(entry.entryDate);
    setMood(entry.mood);
    setEnergy(entry.energy);
    setGratitude(entry.gratitude);
    setTopWin(entry.topWin);
    setLesson(entry.lesson);
    setReflection(entry.reflection);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!gratitude.trim() && !topWin.trim() && !lesson.trim() && !reflection.trim()) {
      return;
    }
    onSaveEntry(
      {
        entryDate,
        mood,
        energy,
        gratitude: gratitude.trim(),
        topWin: topWin.trim(),
        lesson: lesson.trim(),
        reflection: reflection.trim(),
      },
      editingId ?? undefined
    );
    resetForm();
  }

  const filtered = entries
    .filter((en) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        en.entryDate.includes(q) ||
        en.gratitude.toLowerCase().includes(q) ||
        en.topWin.toLowerCase().includes(q) ||
        en.lesson.toLowerCase().includes(q) ||
        en.reflection.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.entryDate.localeCompare(a.entryDate));

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
          Personal Reflection
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
          Daily Journal
        </h1>
        <p className="mt-1 max-w-xl text-sm text-ink-secondary">
          Log daily wins, gratitude, and lessons. Every reflection feeds your streak and progress timeline.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="dark-card space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink-primary">
            {editingId ? "Edit Reflection" : "Write Today’s Reflection"}
          </h2>
          <input
            type="date"
            className="input-dark w-auto py-1.5 text-xs"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-ink-secondary">
              <span>Mood</span>
              <strong className="text-brand-cyan">{mood} / 5</strong>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMood(n)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition-all ${
                    mood === n
                      ? "border-brand-blue bg-brand-blue text-white shadow-glowBlue"
                      : "border-navy-600 bg-navy-800 text-ink-secondary hover:border-brand-blue/50"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-ink-secondary">
              <span>Energy</span>
              <strong className="text-brand-purple">{energy} / 5</strong>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setEnergy(n)}
                  className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition-all ${
                    energy === n
                      ? "border-brand-purple bg-brand-purple text-white shadow-glowPurple"
                      : "border-navy-600 bg-navy-800 text-ink-secondary hover:border-brand-purple/50"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Today’s Top Win
            </label>
            <input
              type="text"
              className="input-dark"
              placeholder="Even a small promise kept counts…"
              value={topWin}
              onChange={(e) => setTopWin(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Gratitude
            </label>
            <input
              type="text"
              className="input-dark"
              placeholder="One thing you appreciated today"
              value={gratitude}
              onChange={(e) => setGratitude(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Lesson Learned
          </label>
          <input
            type="text"
            className="input-dark"
            placeholder="What did today clarify or teach you?"
            value={lesson}
            onChange={(e) => setLesson(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Free Reflection
          </label>
          <textarea
            rows={4}
            className="input-dark resize-y"
            placeholder="Write freely…"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2">
          {editingId && (
            <button type="button" onClick={resetForm} className="btn-ghost">
              Cancel Edit
            </button>
          )}
          <button type="submit" className="btn-primary">
            <Plus className="h-4 w-4" />
            {editingId ? "Update Entry" : "Save Journal Entry"}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink-primary">
            Past Reflections ({entries.length})
          </h2>
          {entries.length > 0 && (
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                className="input-dark py-2 pl-10 text-xs"
                placeholder="Search reflections…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <EmptyDataState
            icon={<BookOpen className="h-5 w-5" />}
            title="Your journal begins today"
            description="Write a brief reflection above to build a searchable archive of wins and lessons."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((en) => (
              <article key={en.id} className="dark-card flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-base font-semibold text-ink-primary">
                      {new Date(`${en.entryDate}T12:00:00`).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                    <div className="mt-0.5 flex gap-2 text-[11px] text-ink-secondary">
                      <span>Mood {en.mood}/5</span>
                      <span className="text-navy-500">•</span>
                      <span>Energy {en.energy}/5</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => startEdit(en)}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-navy-700 hover:text-brand-cyan"
                      title="Edit"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteEntry(en.id)}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-status-danger/15 hover:text-status-danger"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {en.topWin && (
                  <div className="text-xs">
                    <span className="font-semibold text-brand-cyan">Win: </span>
                    <span className="text-ink-primary">{en.topWin}</span>
                  </div>
                )}
                {en.gratitude && (
                  <div className="text-xs">
                    <span className="font-semibold text-brand-purple">Gratitude: </span>
                    <span className="text-ink-secondary">{en.gratitude}</span>
                  </div>
                )}
                {en.lesson && (
                  <div className="text-xs">
                    <span className="font-semibold text-status-success">Lesson: </span>
                    <span className="text-ink-secondary">{en.lesson}</span>
                  </div>
                )}
                {en.reflection && (
                  <p className="mt-1 border-t border-navy-600/70 pt-3 text-xs leading-relaxed text-ink-secondary">
                    {en.reflection}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
