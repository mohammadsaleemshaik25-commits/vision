import {
  AchievementRecord,
  GoalMetric,
  GrowthStore,
  HabitLogRecord,
  HabitRecord,
  JournalEntryRecord,
  MetricEntry,
  PriorityItem,
} from "@/types/vision";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const GROWTH_KEY = "mv2027_growth_v1";

export const EMPTY_GROWTH_STORE: GrowthStore = {
  metrics: [],
  metricEntries: [],
  habits: [],
  habitLogs: [],
  journalEntries: [],
  priorities: [],
  achievements: [],
  displayName: "",
};

export function loadLocalGrowthStore(): GrowthStore {
  if (typeof window === "undefined") return EMPTY_GROWTH_STORE;
  try {
    const raw = window.localStorage.getItem(GROWTH_KEY);
    if (!raw) return EMPTY_GROWTH_STORE;
    return { ...EMPTY_GROWTH_STORE, ...JSON.parse(raw) };
  } catch {
    return EMPTY_GROWTH_STORE;
  }
}

export function saveLocalGrowthStore(store: GrowthStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GROWTH_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearAllLocalData(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(GROWTH_KEY);
  window.localStorage.removeItem("mv2027_goals_v1");
  window.localStorage.removeItem("mv2027_character_v1");
}

// Supabase Sync Helpers (activated cleanly when signed in via Supabase Auth)
export async function fetchGrowthFromSupabase(
  userId: string
): Promise<Partial<GrowthStore> | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;

  const [mRes, eRes, hRes, hlRes, jRes, pRes, aRes] = await Promise.all([
    supabase.from("goal_metrics").select("*").eq("user_id", userId),
    supabase
      .from("metric_entries")
      .select("*")
      .eq("user_id", userId)
      .order("recorded_at", { ascending: true }),
    supabase.from("habits").select("*").eq("user_id", userId),
    supabase.from("habit_logs").select("*").eq("user_id", userId),
    supabase
      .from("journal_entries")
      .select("*")
      .eq("user_id", userId)
      .order("entry_date", { ascending: false }),
    supabase.from("priorities").select("*").eq("user_id", userId),
    supabase
      .from("achievements")
      .select("*")
      .eq("user_id", userId)
      .order("achieved_at", { ascending: false }),
  ]);

  if (mRes.error) return null;

  return {
    metrics: (mRes.data ?? []).map((r) => ({
      id: r.id,
      goalId: r.goal_id,
      name: r.name,
      unit: r.unit ?? "",
      baselineValue: r.baseline_value != null ? Number(r.baseline_value) : undefined,
      targetValue: r.target_value != null ? Number(r.target_value) : undefined,
      direction: r.direction,
      isCustom: Boolean(r.is_custom),
      createdAt: r.created_at,
    })),
    metricEntries: (eRes.data ?? []).map((r) => ({
      id: r.id,
      goalId: r.goal_id,
      metricId: r.metric_id,
      value: Number(r.value),
      note: r.note ?? "",
      recordedAt: r.recorded_at,
      createdAt: r.created_at,
    })),
    habits: (hRes.data ?? []).map((r) => ({
      id: r.id,
      goalId: r.goal_id ?? undefined,
      title: r.title,
      category: r.category,
      targetDaysPerWeek: r.target_days_per_week ?? 5,
      createdAt: r.created_at,
    })),
    habitLogs: (hlRes.data ?? []).map((r) => ({
      id: r.id,
      habitId: r.habit_id,
      logDate: r.log_date,
      status: r.status,
      note: r.note ?? "",
      createdAt: r.created_at,
    })),
    journalEntries: (jRes.data ?? []).map((r) => ({
      id: r.id,
      entryDate: r.entry_date,
      mood: r.mood ?? 4,
      energy: r.energy ?? 4,
      gratitude: r.gratitude ?? "",
      topWin: r.top_win ?? "",
      lesson: r.lesson ?? "",
      reflection: r.reflection ?? "",
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
    priorities: (pRes.data ?? []).map((r) => ({
      id: r.id,
      goalId: r.goal_id ?? undefined,
      title: r.title,
      dueDate: r.due_date,
      isDone: Boolean(r.is_done),
      createdAt: r.created_at,
    })),
    achievements: (aRes.data ?? []).map((r) => ({
      id: r.id,
      goalId: r.goal_id ?? undefined,
      title: r.title,
      description: r.description ?? "",
      achievedAt: r.achieved_at,
      isAuto: Boolean(r.is_auto),
    })),
  };
}

export async function upsertMetricRemote(userId: string, m: GoalMetric) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("goal_metrics").upsert({
    id: m.id,
    user_id: userId,
    goal_id: m.goalId,
    name: m.name,
    unit: m.unit,
    baseline_value: m.baselineValue ?? null,
    target_value: m.targetValue ?? null,
    direction: m.direction,
    is_custom: m.isCustom,
  });
}

export async function deleteMetricRemote(userId: string, metricId: string) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("goal_metrics").delete().eq("id", metricId).eq("user_id", userId);
}

export async function upsertMetricEntryRemote(userId: string, e: MetricEntry) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("metric_entries").upsert({
    id: e.id,
    user_id: userId,
    goal_id: e.goalId,
    metric_id: e.metricId,
    value: e.value,
    note: e.note,
    recorded_at: e.recordedAt,
  });
}

export async function deleteMetricEntryRemote(userId: string, entryId: string) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("metric_entries").delete().eq("id", entryId).eq("user_id", userId);
}

export async function upsertHabitRemote(userId: string, h: HabitRecord) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("habits").upsert({
    id: h.id,
    user_id: userId,
    goal_id: h.goalId ?? null,
    title: h.title,
    category: h.category,
    target_days_per_week: h.targetDaysPerWeek,
  });
}

export async function deleteHabitRemote(userId: string, habitId: string) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("habits").delete().eq("id", habitId).eq("user_id", userId);
}

export async function upsertHabitLogRemote(userId: string, log: HabitLogRecord) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("habit_logs").upsert(
    {
      id: log.id,
      user_id: userId,
      habit_id: log.habitId,
      log_date: log.logDate,
      status: log.status,
      note: log.note,
    },
    { onConflict: "habit_id,log_date" }
  );
}

export async function upsertJournalRemote(userId: string, j: JournalEntryRecord) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("journal_entries").upsert({
    id: j.id,
    user_id: userId,
    entry_date: j.entryDate,
    mood: j.mood,
    energy: j.energy,
    gratitude: j.gratitude,
    top_win: j.topWin,
    lesson: j.lesson,
    reflection: j.reflection,
  });
}

export async function deleteJournalRemote(userId: string, id: string) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("journal_entries").delete().eq("id", id).eq("user_id", userId);
}

export async function upsertPriorityRemote(userId: string, p: PriorityItem) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("priorities").upsert({
    id: p.id,
    user_id: userId,
    goal_id: p.goalId ?? null,
    title: p.title,
    due_date: p.dueDate,
    is_done: p.isDone,
  });
}

export async function deletePriorityRemote(userId: string, id: string) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("priorities").delete().eq("id", id).eq("user_id", userId);
}

export async function upsertAchievementRemote(userId: string, a: AchievementRecord) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("achievements").upsert({
    id: a.id,
    user_id: userId,
    goal_id: a.goalId ?? null,
    title: a.title,
    description: a.description,
    achieved_at: a.achievedAt,
    is_auto: a.isAuto,
  });
}

export async function deleteAchievementRemote(userId: string, id: string) {
  const s = createSupabaseBrowserClient();
  if (!s) return;
  await s.from("achievements").delete().eq("id", id).eq("user_id", userId);
}
