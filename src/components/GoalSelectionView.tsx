"use client";

import { useState } from "react";
import {
  Activity,
  Briefcase,
  BookOpen,
  Coins,
  Compass,
  MessageSquareHeart,
  Home,
  Plane,
  Plus,
  Check,
  ArrowRight,
  Sparkles,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";
import { DEFAULT_GOALS } from "@/lib/constants";
import { CharacterProfile, DefaultGoalTemplate, GoalCategory, GoalRecord } from "@/types/vision";

interface GoalSelectionViewProps {
  selectedGoals: GoalRecord[];
  onToggleTemplate: (template: DefaultGoalTemplate) => void;
  onAddCustomGoal: (title: string, description: string, category: GoalCategory) => void;
  onRemoveGoal: (goalId: string) => void;
  character: CharacterProfile;
  onUpdateCharacter: (character: CharacterProfile) => void;
  onContinueToQuestions: () => void;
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

export function GoalSelectionView({
  selectedGoals,
  onToggleTemplate,
  onAddCustomGoal,
  onRemoveGoal,
  character,
  onUpdateCharacter,
  onContinueToQuestions,
}: GoalSelectionViewProps) {
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [showCharacter, setShowCharacter] = useState(false);

  const selectedSlugs = new Set(selectedGoals.map((g) => g.slug));
  const customGoals = selectedGoals.filter((g) => g.isCustom);

  function handleAddCustom(e: React.FormEvent) {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onAddCustomGoal(
      customTitle.trim(),
      customDescription.trim() || "A personal, grounded milestone you are shaping for 2027.",
      "custom"
    );
    setCustomTitle("");
    setCustomDescription("");
    setShowCustomForm(false);
  }

  return (
    <div className="space-y-8 pb-20 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Step 1 of 5 — Curate Your Focus
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            Select your 2027 goals
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
            Pick any combination of life areas or create custom goals. Each one goes through guided questions and individual prompt review before image generation.
          </p>
        </div>

        <button
          onClick={() => setShowCustomForm((prev) => !prev)}
          className="btn-secondary shrink-0 self-start md:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Custom Goal
        </button>
      </div>

      {showCustomForm && (
        <form
          onSubmit={handleAddCustom}
          className="dark-card border-brand-cyan/50 p-6 animate-slide-up"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-ink-primary">
              Create a custom 2027 goal
            </h3>
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="text-xs text-ink-secondary hover:text-ink-primary"
            >
              Cancel
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Goal Title
              </label>
              <input
                type="text"
                required
                className="input-dark"
                placeholder="e.g., Launch an independent design practice"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Short Intention (optional)
              </label>
              <input
                type="text"
                className="input-dark"
                placeholder="e.g., Work with thoughtful clients with balanced hours"
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button type="submit" className="btn-primary">
              <Plus className="h-4 w-4" />
              Add Goal
            </button>
          </div>
        </form>
      )}

      {/* Goal Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DEFAULT_GOALS.map((template) => {
          const isSelected = selectedSlugs.has(template.slug);
          const Icon = CATEGORY_ICONS[template.category];

          return (
            <button
              key={template.slug}
              type="button"
              onClick={() => onToggleTemplate(template)}
              className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 ${
                isSelected
                  ? "border-brand-cyan bg-gradient-to-br from-brand-blue/20 via-navy-750 to-brand-purple/15 shadow-glowCyan"
                  : "border-navy-600/80 bg-navy-750 hover:-translate-y-0.5 hover:border-brand-blue/50"
              }`}
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                      isSelected
                        ? "bg-brand-cyan/20 text-brand-cyan"
                        : "bg-navy-700 text-ink-secondary group-hover:bg-brand-blue/15 group-hover:text-brand-blue"
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                      isSelected
                        ? "border-brand-cyan bg-brand-cyan text-navy-950"
                        : "border-navy-500 bg-navy-800"
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                </div>

                <h3 className="font-display text-base font-semibold leading-snug text-ink-primary">
                  {template.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  {template.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-navy-600/70 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em]">
                <span className={isSelected ? "text-brand-cyan" : "text-ink-muted"}>
                  {isSelected ? "Selected" : "Tap to select"}
                </span>
                <span className="text-ink-muted">{template.suggestedDeadline.slice(0, 7)}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Goals */}
      {customGoals.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Your Custom Goals
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {customGoals.map((goal) => (
              <div
                key={goal.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-brand-purple/50 bg-navy-750 p-4 shadow-glowPurple"
              >
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-purple">
                    Custom Goal
                  </span>
                  <h4 className="mt-1 font-display text-base font-semibold text-ink-primary">
                    {goal.title}
                  </h4>
                  <p className="mt-1 text-xs text-ink-secondary">{goal.description}</p>
                </div>
                <button
                  onClick={() => onRemoveGoal(goal.id)}
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-status-danger/15 hover:text-status-danger"
                  title="Remove custom goal"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Character Consistency */}
      <div className="dark-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowCharacter((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-navy-700/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cyan/15 text-brand-cyan">
              <UserCheck className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-ink-primary">
                Visual Identity & Character Consistency
              </h3>
              <p className="text-xs text-ink-secondary">
                Optional details woven into every prompt so all vision images depict one consistent person.
              </p>
            </div>
          </div>
          {showCharacter ? (
            <ChevronUp className="h-5 w-5 text-ink-secondary" />
          ) : (
            <ChevronDown className="h-5 w-5 text-ink-secondary" />
          )}
        </button>

        {showCharacter && (
          <div className="grid gap-4 border-t border-navy-600/80 bg-navy-800/70 px-6 py-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Age Range
              </label>
              <input
                className="input-dark"
                value={character.ageRange}
                onChange={(e) => onUpdateCharacter({ ...character, ageRange: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Appearance & Features
              </label>
              <input
                className="input-dark"
                value={character.appearance}
                onChange={(e) => onUpdateCharacter({ ...character, appearance: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Hair & Grooming
              </label>
              <input
                className="input-dark"
                value={character.hairStyle}
                onChange={(e) => onUpdateCharacter({ ...character, hairStyle: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Natural Build
              </label>
              <input
                className="input-dark"
                value={character.build}
                onChange={(e) => onUpdateCharacter({ ...character, build: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Wardrobe Aesthetic
              </label>
              <input
                className="input-dark"
                value={character.styleAesthetic}
                onChange={(e) =>
                  onUpdateCharacter({ ...character, styleAesthetic: e.target.value })
                }
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Bar */}
      <div className="sticky bottom-4 z-30 flex flex-col items-center justify-between gap-4 rounded-2xl border border-navy-600 bg-navy-800/95 px-6 py-4 shadow-elevated backdrop-blur-md sm:flex-row">
        <div>
          <div className="text-sm font-semibold text-ink-primary">
            {selectedGoals.length === 0
              ? "Select at least one goal to begin"
              : `${selectedGoals.length} ${
                  selectedGoals.length === 1 ? "goal" : "goals"
                } selected`}
          </div>
          <div className="text-xs text-ink-secondary">
            Next: 7 guided questions asked one at a time for your first goal.
          </div>
        </div>

        <button
          onClick={onContinueToQuestions}
          disabled={selectedGoals.length === 0}
          className="btn-primary w-full shrink-0 sm:w-auto"
        >
          Begin Guided Questions
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
