"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AchievementRecord,
  AnswerFieldKey,
  AppPage,
  CharacterProfile,
  DefaultGoalTemplate,
  GoalCategory,
  GoalMetric,
  GoalRecord,
  GrowthStore,
  HabitRecord,
  JournalEntryRecord,
  MetricEntry,
  PriorityItem,
  StudioCapabilities,
  UserSession,
  VisionImageRecord,
  WorkflowView,
} from "@/types/vision";
import {
  DEFAULT_CHARACTER_PROFILE,
  EMPTY_ANSWERS,
  GUIDED_QUESTIONS,
} from "@/lib/constants";
import { analyzeAndBuildPrompt } from "@/lib/prompt-builder";
import {
  computeAutoAchievements,
  computeStreaks,
  getTodayKey,
} from "@/lib/analytics";
import {
  deleteGoalFromSupabase,
  fetchAllFromSupabase,
  loadLocalCharacter,
  loadLocalGoals,
  loadLocalUser,
  saveLocalCharacter,
  saveLocalGoals,
  saveLocalUser,
  syncCharacterToSupabase,
  syncGoalToSupabase,
} from "@/lib/storage";
import {
  EMPTY_GROWTH_STORE,
  clearAllLocalData,
  deleteAchievementRemote,
  deleteHabitRemote,
  deleteJournalRemote,
  deleteMetricEntryRemote,
  deleteMetricRemote,
  deletePriorityRemote,
  fetchGrowthFromSupabase,
  loadLocalGrowthStore,
  saveLocalGrowthStore,
  upsertAchievementRemote,
  upsertHabitLogRemote,
  upsertHabitRemote,
  upsertJournalRemote,
  upsertMetricEntryRemote,
  upsertMetricRemote,
  upsertPriorityRemote,
} from "@/lib/storage-growth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { CommandSidebar } from "@/components/CommandSidebar";
import { WorkflowStepper } from "@/components/WorkflowStepper";
import { LandingView } from "@/components/LandingView";
import { OverviewPage } from "@/components/OverviewPage";
import { MyGoalsPage } from "@/components/MyGoalsPage";
import { GoalDetailPage } from "@/components/GoalDetailPage";
import { AnalyticsPage } from "@/components/AnalyticsPage";
import { HabitTrackerPage } from "@/components/HabitTrackerPage";
import { DailyJournalPage } from "@/components/DailyJournalPage";
import { AchievementsPage } from "@/components/AchievementsPage";
import { SettingsPage } from "@/components/SettingsPage";
import { GoalSelectionView } from "@/components/GoalSelectionView";
import { GuidedQuestionsView } from "@/components/GuidedQuestionsView";
import { PromptReviewView } from "@/components/PromptReviewView";
import { ImageGenerateView } from "@/components/ImageGenerateView";
import { GalleryView } from "@/components/GalleryView";
import { AuthModal } from "@/components/AuthModal";
import { SkeletonCard } from "@/components/ui/Skeleton";

function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function VisionStudioApp() {
  const [hydrated, setHydrated] = useState(false);
  const [activePage, setActivePage] = useState<AppPage>("overview");
  const [studioStep, setStudioStep] = useState<WorkflowView>("select");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [goals, setGoals] = useState<GoalRecord[]>([]);
  const [activeGoalId, setActiveGoalId] = useState<string | null>(null);
  const [detailGoalId, setDetailGoalId] = useState<string | null>(null);
  const [character, setCharacter] = useState<CharacterProfile>(
    DEFAULT_CHARACTER_PROFILE
  );
  const [growth, setGrowth] = useState<GrowthStore>(EMPTY_GROWTH_STORE);
  const [user, setUser] = useState<UserSession | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [capabilities, setCapabilities] = useState<StudioCapabilities>({
    supabaseConfigured: false,
    imageProvider: "demo",
    promptProvider: "local",
  });

  const [isAnalyzingPrompt, setIsAnalyzingPrompt] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [demoNote, setDemoNote] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Hydrate local state + check backend capabilities + Supabase session
  useEffect(() => {
    const localGoals = loadLocalGoals();
    const localChar = loadLocalCharacter();
    const localUser = loadLocalUser();
    const localGrowth = loadLocalGrowthStore();

    setGoals(localGoals);
    setCharacter(localChar);
    setUser(localUser);
    setGrowth(localGrowth);
    if (localGoals.length > 0) {
      setActiveGoalId(localGoals[0].id);
      setActivePage("overview");
    } else if (localGrowth.journalEntries.length > 0 || localGrowth.habits.length > 0) {
      setActivePage("overview");
    } else {
      setActivePage("landing");
    }
    setHydrated(true);

    fetch("/api/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: StudioCapabilities | null) => {
        if (data) setCapabilities(data);
      })
      .catch(() => {});

    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      supabase.auth.getUser().then(async ({ data }) => {
        if (!data.user) return;
        const sessionUser: UserSession = {
          id: data.user.id,
          email: data.user.email || "",
          displayName:
            (data.user.user_metadata?.display_name as string) ||
            (data.user.email || "").split("@")[0],
          mode: "supabase",
        };
        setUser(sessionUser);

        const [remoteVision, remoteGrowth] = await Promise.all([
          fetchAllFromSupabase(data.user.id),
          fetchGrowthFromSupabase(data.user.id),
        ]);

        if (remoteVision && remoteVision.goals.length > 0) {
          setGoals(remoteVision.goals);
          setCharacter(remoteVision.character);
          setActiveGoalId(remoteVision.goals[0].id);
          setActivePage("overview");
        }
        if (remoteGrowth) {
          setGrowth((prev) => ({
            ...prev,
            ...remoteGrowth,
            displayName: prev.displayName || sessionUser.displayName,
          }));
        }
      });
    }
  }, []);

  // Persist local storage automatically
  useEffect(() => {
    if (!hydrated) return;
    saveLocalGoals(goals);
  }, [goals, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveLocalCharacter(character);
  }, [character, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveLocalGrowthStore(growth);
  }, [growth, hydrated]);

  const activeGoal = useMemo(
    () => goals.find((g) => g.id === activeGoalId) ?? goals[0] ?? null,
    [goals, activeGoalId]
  );

  const detailGoal = useMemo(
    () => goals.find((g) => g.id === detailGoalId) ?? activeGoal,
    [goals, detailGoalId, activeGoal]
  );

  const totalImages = useMemo(
    () => goals.reduce((acc, g) => acc + (g.images.length > 0 ? 1 : 0), 0),
    [goals]
  );

  const { longestStreak } = useMemo(
    () =>
      computeStreaks(
        growth.habitLogs,
        growth.metricEntries,
        growth.journalEntries
      ),
    [growth.habitLogs, growth.metricEntries, growth.journalEntries]
  );

  const autoAchievements = useMemo(
    () =>
      computeAutoAchievements(
        goals,
        growth.metricEntries,
        growth.habitLogs,
        growth.journalEntries,
        longestStreak
      ),
    [goals, growth.metricEntries, growth.habitLogs, growth.journalEntries, longestStreak]
  );

  const allAchievements = useMemo(
    () => [...growth.achievements, ...autoAchievements],
    [growth.achievements, autoAchievements]
  );

  const nextPendingGoal = useMemo(() => {
    if (!activeGoal) return undefined;
    const idx = goals.findIndex((g) => g.id === activeGoal.id);
    return (
      goals.slice(idx + 1).find((g) => g.images.length === 0) ??
      goals.find((g) => g.id !== activeGoal.id && g.images.length === 0)
    );
  }, [goals, activeGoal]);

  const persistGoalRemote = useCallback(
    (goal: GoalRecord) => {
      if (user?.mode === "supabase") {
        syncGoalToSupabase(user.id, goal).catch(() => {});
      }
    },
    [user]
  );

  // Vision Studio Handlers
  function handleUpdateCharacter(next: CharacterProfile) {
    setCharacter(next);
    if (user?.mode === "supabase") {
      syncCharacterToSupabase(user.id, next).catch(() => {});
    }
  }

  function handleToggleTemplate(template: DefaultGoalTemplate) {
    setGoals((prev) => {
      const existing = prev.find((g) => g.slug === template.slug);
      if (existing) {
        const next = prev.filter((g) => g.slug !== template.slug);
        if (activeGoalId === existing.id) {
          setActiveGoalId(next[0]?.id ?? null);
        }
        if (user?.mode === "supabase") {
          deleteGoalFromSupabase(user.id, existing.id).catch(() => {});
        }
        return next;
      }

      const now = new Date().toISOString();
      const newGoal: GoalRecord = {
        id: generateId(),
        slug: template.slug,
        title: template.title,
        category: template.category,
        description: template.description,
        isCustom: false,
        targetDate: template.suggestedDeadline,
        status: "selected",
        progress: 0,
        sortOrder: prev.length,
        answers: {
          ...EMPTY_ANSWERS,
          deadline: template.suggestedDeadline,
          updatedAt: now,
        },
        images: [],
        createdAt: now,
        updatedAt: now,
      };
      if (!activeGoalId) setActiveGoalId(newGoal.id);
      persistGoalRemote(newGoal);
      return [...prev, newGoal];
    });
  }

  function handleAddCustomGoal(
    title: string,
    description: string,
    category: GoalCategory
  ) {
    const now = new Date().toISOString();
    const slug = `custom-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32)}-${Date.now().toString().slice(-4)}`;

    const newGoal: GoalRecord = {
      id: generateId(),
      slug,
      title,
      category,
      description,
      isCustom: true,
      targetDate: "2027-10-31",
      status: "selected",
      progress: 0,
      sortOrder: goals.length,
      answers: {
        ...EMPTY_ANSWERS,
        deadline: "2027-10-31",
        updatedAt: now,
      },
      images: [],
      createdAt: now,
      updatedAt: now,
    };

    setGoals((prev) => [...prev, newGoal]);
    setActiveGoalId(newGoal.id);
    persistGoalRemote(newGoal);
    showToast(`Added custom goal: "${title}"`);
  }

  function handleRemoveGoal(goalId: string) {
    setGoals((prev) => {
      const next = prev.filter((g) => g.id !== goalId);
      if (activeGoalId === goalId) setActiveGoalId(next[0]?.id ?? null);
      if (detailGoalId === goalId) setDetailGoalId(next[0]?.id ?? null);
      return next;
    });
    if (user?.mode === "supabase") {
      deleteGoalFromSupabase(user.id, goalId).catch(() => {});
    }
    showToast("Goal removed.");
  }

  function handleSaveAnswer(
    goalId: string,
    key: AnswerFieldKey,
    value: string,
    isFinal?: boolean
  ) {
    const now = new Date().toISOString();
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const updated: GoalRecord = {
          ...g,
          answers: {
            ...g.answers,
            [key]: value,
            updatedAt: now,
            ...(isFinal ? { completedAt: now } : {}),
          },
          targetDate: key === "deadline" ? value : g.targetDate,
          status:
            g.status === "selected" ? "questions_in_progress" : g.status,
          updatedAt: now,
        };
        persistGoalRemote(updated);
        return updated;
      })
    );
  }

  async function handleCreateOrAnalyzePrompt(targetGoalId?: string) {
    const goal = targetGoalId
      ? goals.find((g) => g.id === targetGoalId)
      : activeGoal;
    if (!goal) return;

    setIsAnalyzingPrompt(true);
    try {
      const res = await fetch("/api/analyze-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalTitle: goal.title,
          category: goal.category,
          answers: {
            achievement: goal.answers.achievement,
            currentSituation: goal.answers.currentSituation,
            targetResult: goal.answers.targetResult,
            deadline: goal.answers.deadline,
            habitsActions: goal.answers.habitsActions,
            environment: goal.answers.environment,
            emotions: goal.answers.emotions,
          },
          character,
        }),
      });

      const data = res.ok
        ? await res.json()
        : analyzeAndBuildPrompt({
            goalTitle: goal.title,
            category: goal.category,
            answers: goal.answers,
            character,
          });

      setGoals((prev) =>
        prev.map((g) => {
          if (g.id !== goal.id) return g;
          const updated: GoalRecord = {
            ...g,
            currentPrompt: data.prompt,
            analysisSummary: data.analysisSummary,
            negativeConstraints: data.negativeConstraints,
            status: g.images.length > 0 ? g.status : "prompt_ready",
            updatedAt: new Date().toISOString(),
          };
          persistGoalRemote(updated);
          return updated;
        })
      );

      setActiveGoalId(goal.id);
      setActivePage("studio");
      setStudioStep("prompt");
      showToast("Detailed photorealistic prompt ready for review.");
    } catch {
      const fallback = analyzeAndBuildPrompt({
        goalTitle: goal.title,
        category: goal.category,
        answers: goal.answers,
        character,
      });
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goal.id
            ? {
                ...g,
                currentPrompt: fallback.prompt,
                analysisSummary: fallback.analysisSummary,
                negativeConstraints: fallback.negativeConstraints,
                status: g.images.length > 0 ? g.status : "prompt_ready",
              }
            : g
        )
      );
      setActiveGoalId(goal.id);
      setActivePage("studio");
      setStudioStep("prompt");
    } finally {
      setIsAnalyzingPrompt(false);
    }
  }

  function handlePromptChange(goalId: string, prompt: string) {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, currentPrompt: prompt, updatedAt: new Date().toISOString() }
          : g
      )
    );
  }

  async function handleGenerateOneImage(goalId?: string, isRegenerate = false) {
    const goal = goalId ? goals.find((g) => g.id === goalId) : activeGoal;
    if (!goal || !goal.currentPrompt) return;

    setActiveGoalId(goal.id);
    setActivePage("studio");
    setStudioStep("generate");
    setGenerationError(null);
    setIsGeneratingImage(true);

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalId: goal.id,
          goalTitle: goal.title,
          category: goal.category,
          prompt: goal.currentPrompt,
          negativeConstraints: goal.negativeConstraints || "",
          variationSeed: isRegenerate ? goal.images.length + 1 : 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Image generation failed.");

      setDemoNote(data.demoMode && data.note ? data.note : null);

      const newImage: VisionImageRecord = {
        id: generateId(),
        goalId: goal.id,
        analysisSummary: goal.analysisSummary || "",
        prompt: goal.currentPrompt,
        negativeConstraints: goal.negativeConstraints || "",
        imageUrl: data.imageUrl,
        storagePath: data.storagePath,
        provider: data.provider || "demo",
        model: data.model || "editorial-preview",
        isSaved: false,
        createdAt: new Date().toISOString(),
      };

      setGoals((prev) =>
        prev.map((g) => {
          if (g.id !== goal.id) return g;
          const updated: GoalRecord = {
            ...g,
            images: [...g.images, newImage],
            activeImageId: newImage.id,
            status: g.status === "completed" ? "completed" : "image_generated",
            updatedAt: new Date().toISOString(),
          };
          persistGoalRemote(updated);
          return updated;
        })
      );

      showToast(
        isRegenerate
          ? "Generated a fresh variation."
          : "Vision image generated. Review and save when ready."
      );
    } catch (err) {
      setGenerationError(
        err instanceof Error ? err.message : "Failed to generate image."
      );
    } finally {
      setIsGeneratingImage(false);
    }
  }

  function handleSaveImage(goalId: string, imageId: string) {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const updated: GoalRecord = {
          ...g,
          images: g.images.map((img) =>
            img.id === imageId ? { ...img, isSaved: true } : img
          ),
          status: g.status === "completed" ? "completed" : "saved",
          progress: g.progress < 10 ? 10 : g.progress,
          updatedAt: new Date().toISOString(),
        };
        persistGoalRemote(updated);
        return updated;
      })
    );
    showToast("Saved to your Vision Gallery.");
  }

  function handleUpdateProgress(goalId: string, progress: number) {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const updated: GoalRecord = {
          ...g,
          progress,
          status:
            progress === 100
              ? "completed"
              : g.status === "completed"
              ? "saved"
              : g.status,
          updatedAt: new Date().toISOString(),
        };
        persistGoalRemote(updated);
        return updated;
      })
    );
  }

  function handleToggleComplete(goalId: string) {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== goalId) return g;
        const nowDone = g.status !== "completed";
        const updated: GoalRecord = {
          ...g,
          status: nowDone ? "completed" : g.images.length > 0 ? "saved" : "selected",
          progress: nowDone ? 100 : Math.min(g.progress, 80),
          updatedAt: new Date().toISOString(),
        };
        persistGoalRemote(updated);
        return updated;
      })
    );
  }

  // Growth Store Handlers (Metrics, Entries, Habits, Journal, Priorities, Achievements)
  function handleAddMetric(metric: Omit<GoalMetric, "id" | "createdAt">) {
    const newMetric: GoalMetric = {
      ...metric,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setGrowth((prev) => ({ ...prev, metrics: [...prev.metrics, newMetric] }));
    if (user?.mode === "supabase") upsertMetricRemote(user.id, newMetric).catch(() => {});
    showToast(`Added metric: ${newMetric.name}`);
  }

  function handleDeleteMetric(metricId: string) {
    setGrowth((prev) => ({
      ...prev,
      metrics: prev.metrics.filter((m) => m.id !== metricId),
      metricEntries: prev.metricEntries.filter((e) => e.metricId !== metricId),
    }));
    if (user?.mode === "supabase") deleteMetricRemote(user.id, metricId).catch(() => {});
  }

  function handleAddMetricEntry(entry: Omit<MetricEntry, "id" | "createdAt">) {
    const newEntry: MetricEntry = {
      ...entry,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setGrowth((prev) => ({
      ...prev,
      metricEntries: [...prev.metricEntries, newEntry],
    }));
    if (user?.mode === "supabase") {
      upsertMetricEntryRemote(user.id, newEntry).catch(() => {});
    }
    showToast("Progress entry recorded.");
  }

  function handleUpdateMetricEntry(
    entryId: string,
    value: number,
    note: string,
    recordedAt: string
  ) {
    setGrowth((prev) => {
      const updatedList = prev.metricEntries.map((e) =>
        e.id === entryId ? { ...e, value, note, recordedAt } : e
      );
      const changed = updatedList.find((e) => e.id === entryId);
      if (changed && user?.mode === "supabase") {
        upsertMetricEntryRemote(user.id, changed).catch(() => {});
      }
      return { ...prev, metricEntries: updatedList };
    });
    showToast("Entry updated.");
  }

  function handleDeleteMetricEntry(entryId: string) {
    setGrowth((prev) => ({
      ...prev,
      metricEntries: prev.metricEntries.filter((e) => e.id !== entryId),
    }));
    if (user?.mode === "supabase") {
      deleteMetricEntryRemote(user.id, entryId).catch(() => {});
    }
    showToast("Entry deleted.");
  }

  function handleAddHabit(habit: Omit<HabitRecord, "id" | "createdAt">) {
    const newHabit: HabitRecord = {
      ...habit,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setGrowth((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
    if (user?.mode === "supabase") upsertHabitRemote(user.id, newHabit).catch(() => {});
    showToast(`Added habit: ${newHabit.title}`);
  }

  function handleDeleteHabit(habitId: string) {
    setGrowth((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
      habitLogs: prev.habitLogs.filter((l) => l.habitId !== habitId),
    }));
    if (user?.mode === "supabase") deleteHabitRemote(user.id, habitId).catch(() => {});
  }

  function handleToggleHabitLog(
    habitId: string,
    logDate: string,
    status: "completed" | "missed"
  ) {
    setGrowth((prev) => {
      const existing = prev.habitLogs.find(
        (l) => l.habitId === habitId && l.logDate === logDate
      );
      let nextLogs;
      let targetLog;
      if (existing) {
        targetLog = { ...existing, status };
        nextLogs = prev.habitLogs.map((l) => (l.id === existing.id ? targetLog! : l));
      } else {
        targetLog = {
          id: generateId(),
          habitId,
          logDate,
          status,
          note: "",
          createdAt: new Date().toISOString(),
        };
        nextLogs = [...prev.habitLogs, targetLog];
      }
      if (user?.mode === "supabase") {
        upsertHabitLogRemote(user.id, targetLog).catch(() => {});
      }
      return { ...prev, habitLogs: nextLogs };
    });
  }

  function handleSaveJournal(
    entry: Omit<JournalEntryRecord, "id" | "createdAt" | "updatedAt">,
    existingId?: string
  ) {
    const now = new Date().toISOString();
    setGrowth((prev) => {
      let saved: JournalEntryRecord;
      let nextEntries: JournalEntryRecord[];
      if (existingId) {
        nextEntries = prev.journalEntries.map((j) =>
          j.id === existingId ? { ...j, ...entry, updatedAt: now } : j
        );
        saved = nextEntries.find((j) => j.id === existingId)!;
      } else {
        saved = {
          ...entry,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        nextEntries = [saved, ...prev.journalEntries];
      }
      if (user?.mode === "supabase") upsertJournalRemote(user.id, saved).catch(() => {});
      return { ...prev, journalEntries: nextEntries };
    });
    showToast(existingId ? "Reflection updated." : "Daily reflection saved.");
  }

  function handleDeleteJournal(id: string) {
    setGrowth((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((j) => j.id !== id),
    }));
    if (user?.mode === "supabase") deleteJournalRemote(user.id, id).catch(() => {});
  }

  function handleAddPriority(title: string, goalId?: string) {
    const p: PriorityItem = {
      id: generateId(),
      goalId,
      title,
      dueDate: getTodayKey(),
      isDone: false,
      createdAt: new Date().toISOString(),
    };
    setGrowth((prev) => ({ ...prev, priorities: [...prev.priorities, p] }));
    if (user?.mode === "supabase") upsertPriorityRemote(user.id, p).catch(() => {});
  }

  function handleTogglePriority(id: string) {
    setGrowth((prev) => {
      const next = prev.priorities.map((p) =>
        p.id === id ? { ...p, isDone: !p.isDone } : p
      );
      const changed = next.find((p) => p.id === id);
      if (changed && user?.mode === "supabase") {
        upsertPriorityRemote(user.id, changed).catch(() => {});
      }
      return { ...prev, priorities: next };
    });
  }

  function handleDeletePriority(id: string) {
    setGrowth((prev) => ({
      ...prev,
      priorities: prev.priorities.filter((p) => p.id !== id),
    }));
    if (user?.mode === "supabase") deletePriorityRemote(user.id, id).catch(() => {});
  }

  function handleAddAchievement(a: Omit<AchievementRecord, "id">) {
    const created: AchievementRecord = { ...a, id: generateId() };
    setGrowth((prev) => ({
      ...prev,
      achievements: [created, ...prev.achievements],
    }));
    if (user?.mode === "supabase") upsertAchievementRemote(user.id, created).catch(() => {});
    showToast("Achievement recorded.");
  }

  function handleDeleteAchievement(id: string) {
    setGrowth((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((a) => a.id !== id),
    }));
    if (user?.mode === "supabase") deleteAchievementRemote(user.id, id).catch(() => {});
  }

  function handleExportAll() {
    const payload = {
      exportedAt: new Date().toISOString(),
      goals,
      character,
      growth,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-vision-2027-full-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Full backup exported.");
  }

  function handleClearLocalData() {
    clearAllLocalData();
    setGoals([]);
    setGrowth(EMPTY_GROWTH_STORE);
    setCharacter(DEFAULT_CHARACTER_PROFILE);
    setActiveGoalId(null);
    setDetailGoalId(null);
    showToast("Local data cleared.");
  }

  async function handleAuthChange(nextUser: UserSession | null) {
    setUser(nextUser);
    saveLocalUser(nextUser);
    if (nextUser?.mode === "supabase") {
      const [remoteVision, remoteGrowth] = await Promise.all([
        fetchAllFromSupabase(nextUser.id),
        fetchGrowthFromSupabase(nextUser.id),
      ]);
      if (remoteVision && remoteVision.goals.length > 0) {
        setGoals(remoteVision.goals);
        setCharacter(remoteVision.character);
        setActiveGoalId(remoteVision.goals[0].id);
      } else {
        for (const g of goals) await syncGoalToSupabase(nextUser.id, g).catch(() => {});
        await syncCharacterToSupabase(nextUser.id, character).catch(() => {});
      }
      if (remoteGrowth) {
        setGrowth((prev) => ({ ...prev, ...remoteGrowth }));
      }
      showToast("Supabase Cloud sync active.");
    }
  }

  function canNavigateStudioStep(step: WorkflowView): boolean {
    if (step === "select" || step === "dashboard") return true;
    if (step === "questions") return goals.length > 0;
    if (step === "prompt") {
      if (!activeGoal) return false;
      const answered = GUIDED_QUESTIONS.filter((q) =>
        Boolean(activeGoal.answers[q.key]?.toString().trim())
      ).length;
      return Boolean(activeGoal.currentPrompt) || answered > 0;
    }
    if (step === "generate") {
      return Boolean(activeGoal && (activeGoal.images.length > 0 || activeGoal.currentPrompt));
    }
    return true;
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-6 py-12">
        <SkeletonCard className="h-44" />
        <div className="grid gap-4 md:grid-cols-4">
          <SkeletonCard className="h-28" />
          <SkeletonCard className="h-28" />
          <SkeletonCard className="h-28" />
          <SkeletonCard className="h-28" />
        </div>
        <SkeletonCard className="h-72" />
      </div>
    );
  }

  // Dedicated full-bleed Landing View
  if (activePage === "landing") {
    return (
      <div className="min-h-screen">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <LandingView
            onStartStudio={() => {
              setActivePage("studio");
              setStudioStep("select");
            }}
            onOpenDashboard={() => setActivePage("overview")}
            hasExistingGoals={goals.length > 0}
            sampleImages={{
              fitness: "/vision-samples/fitness.jpg",
              personalDev: "/vision-samples/personal-dev.jpg",
              career: "/vision-samples/personal-dev.jpg",
              travel: "/vision-samples/fitness.jpg",
            }}
          />
          <div className="pb-14 text-center">
            <button
              onClick={() => setActivePage("overview")}
              className="btn-secondary text-xs"
            >
              Enter Personal Growth Command Center →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <CommandSidebar
        activePage={activePage}
        onNavigate={(page) => {
          setActivePage(page);
          if (page === "studio") setStudioStep("select");
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={setMobileMenuOpen}
        goalsCount={goals.length}
        imagesCount={totalImages}
        achievementsCount={allAchievements.length}
        capabilities={capabilities}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <main className="min-w-0 flex-1 px-4 pt-6 sm:px-6 lg:px-10 lg:pt-8">
        <div className="mx-auto max-w-6xl">
          {activePage === "overview" && (
            <OverviewPage
              displayName={growth.displayName || user?.displayName || ""}
              goals={goals}
              habits={growth.habits}
              habitLogs={growth.habitLogs}
              metricEntries={growth.metricEntries}
              journalEntries={growth.journalEntries}
              priorities={growth.priorities}
              achievements={allAchievements}
              onAddPriority={handleAddPriority}
              onTogglePriority={handleTogglePriority}
              onDeletePriority={handleDeletePriority}
              onNavigate={(page) => {
                setActivePage(page);
                if (page === "studio") setStudioStep("select");
              }}
              onOpenGoalDetail={(id) => {
                setDetailGoalId(id);
                setActivePage("goal-detail");
              }}
            />
          )}

          {activePage === "goals" && (
            <MyGoalsPage
              goals={goals}
              metricEntries={growth.metricEntries}
              onOpenGoalDetail={(id) => {
                setDetailGoalId(id);
                setActivePage("goal-detail");
              }}
              onOpenStudio={() => {
                setActivePage("studio");
                setStudioStep("select");
              }}
              onUpdateProgress={handleUpdateProgress}
              onToggleComplete={handleToggleComplete}
              onDeleteGoal={handleRemoveGoal}
            />
          )}

          {activePage === "goal-detail" && detailGoal && (
            <GoalDetailPage
              goal={detailGoal}
              metrics={growth.metrics.filter((m) => m.goalId === detailGoal.id)}
              entries={growth.metricEntries.filter((e) => e.goalId === detailGoal.id)}
              onBack={() => setActivePage("goals")}
              onAddMetric={handleAddMetric}
              onDeleteMetric={handleDeleteMetric}
              onAddEntry={handleAddMetricEntry}
              onUpdateEntry={handleUpdateMetricEntry}
              onDeleteEntry={handleDeleteMetricEntry}
              onOpenStudioForGoal={(id) => {
                setActiveGoalId(id);
                setActivePage("studio");
                const g = goals.find((item) => item.id === id);
                setStudioStep(
                  g && g.images.length > 0
                    ? "generate"
                    : g && g.currentPrompt
                    ? "prompt"
                    : "questions"
                );
              }}
              onUpdateProgress={handleUpdateProgress}
            />
          )}

          {activePage === "analytics" && (
            <AnalyticsPage
              goals={goals}
              metrics={growth.metrics}
              metricEntries={growth.metricEntries}
              habits={growth.habits}
              habitLogs={growth.habitLogs}
              journalEntries={growth.journalEntries}
              achievements={allAchievements}
            />
          )}

          {activePage === "habits" && (
            <HabitTrackerPage
              goals={goals}
              habits={growth.habits}
              habitLogs={growth.habitLogs}
              onAddHabit={handleAddHabit}
              onDeleteHabit={handleDeleteHabit}
              onToggleHabitLog={handleToggleHabitLog}
            />
          )}

          {activePage === "journal" && (
            <DailyJournalPage
              entries={growth.journalEntries}
              onSaveEntry={handleSaveJournal}
              onDeleteEntry={handleDeleteJournal}
            />
          )}

          {activePage === "achievements" && (
            <AchievementsPage
              autoAchievements={autoAchievements}
              customAchievements={growth.achievements}
              goals={goals}
              onAddAchievement={handleAddAchievement}
              onDeleteAchievement={handleDeleteAchievement}
            />
          )}

          {activePage === "gallery" && (
            <GalleryView
              goals={goals}
              onStartStudio={() => {
                setActivePage("studio");
                setStudioStep("select");
              }}
            />
          )}

          {activePage === "settings" && (
            <SettingsPage
              displayName={growth.displayName}
              onUpdateDisplayName={(name) =>
                setGrowth((prev) => ({ ...prev, displayName: name }))
              }
              character={character}
              onUpdateCharacter={handleUpdateCharacter}
              capabilities={capabilities}
              user={user}
              onOpenAuth={() => setAuthModalOpen(true)}
              onExportAll={handleExportAll}
              onClearLocalData={handleClearLocalData}
            />
          )}

          {activePage === "studio" && (
            <div>
              <WorkflowStepper
                activeView={studioStep}
                canNavigateTo={canNavigateStudioStep}
                onSelectView={(v) => {
                  if (v === "dashboard") {
                    setActivePage("overview");
                    return;
                  }
                  setStudioStep(v);
                }}
                activeGoalTitle={activeGoal?.title}
              />

              {studioStep === "select" && (
                <GoalSelectionView
                  selectedGoals={goals}
                  onToggleTemplate={handleToggleTemplate}
                  onAddCustomGoal={handleAddCustomGoal}
                  onRemoveGoal={handleRemoveGoal}
                  character={character}
                  onUpdateCharacter={handleUpdateCharacter}
                  onContinueToQuestions={() => {
                    if (goals.length === 0) return;
                    const nextGoal =
                      goals.find((g) => g.images.length === 0) ?? goals[0];
                    setActiveGoalId(nextGoal.id);
                    setStudioStep("questions");
                  }}
                />
              )}

              {studioStep === "questions" && activeGoal && (
                <GuidedQuestionsView
                  goals={goals}
                  activeGoal={activeGoal}
                  onSelectGoal={(id) => setActiveGoalId(id)}
                  onSaveAnswer={handleSaveAnswer}
                  onCreatePrompt={() => handleCreateOrAnalyzePrompt(activeGoal.id)}
                  isAnalyzingPrompt={isAnalyzingPrompt}
                />
              )}

              {studioStep === "prompt" && activeGoal && (
                <PromptReviewView
                  goal={activeGoal}
                  character={character}
                  onPromptChange={(prompt) => handlePromptChange(activeGoal.id, prompt)}
                  onBackToQuestions={() => setStudioStep("questions")}
                  onRegeneratePrompt={() => handleCreateOrAnalyzePrompt(activeGoal.id)}
                  onGenerateOneImage={() => handleGenerateOneImage(activeGoal.id, false)}
                  isAnalyzingPrompt={isAnalyzingPrompt}
                  isGeneratingImage={isGeneratingImage}
                  imageProvider={capabilities.imageProvider}
                />
              )}

              {studioStep === "generate" && activeGoal && (
                <ImageGenerateView
                  goal={activeGoal}
                  activeImage={
                    activeGoal.images.find((i) => i.id === activeGoal.activeImageId) ??
                    activeGoal.images[activeGoal.images.length - 1]
                  }
                  nextPendingGoal={nextPendingGoal}
                  isGenerating={isGeneratingImage}
                  generationError={generationError}
                  demoNote={demoNote}
                  onRegenerate={() => handleGenerateOneImage(activeGoal.id, true)}
                  onSaveImage={(imgId) => handleSaveImage(activeGoal.id, imgId)}
                  onBackToPrompt={() => setStudioStep("prompt")}
                  onProceedToNextGoal={(nextId) => {
                    setActiveGoalId(nextId);
                    setStudioStep("questions");
                  }}
                  onGoToDashboard={() => setActivePage("overview")}
                  onGoToGallery={() => setActivePage("gallery")}
                  allGoalsHaveImages={
                    goals.length > 0 && goals.every((g) => g.images.length > 0)
                  }
                />
              )}
            </div>
          )}
        </div>
      </main>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        capabilities={capabilities}
        user={user}
        onAuthChange={handleAuthChange}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-brand-cyan/45 bg-navy-950/95 px-5 py-2.5 text-xs font-medium text-ink-primary shadow-glowCyan backdrop-blur-md animate-slide-up">
          {toast}
        </div>
      )}
    </div>
  );
}
