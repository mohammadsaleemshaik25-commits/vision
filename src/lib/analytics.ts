import {
  AchievementRecord,
  DateRangeFilter,
  DateRangePreset,
  GoalMetric,
  GoalRecord,
  HabitLogRecord,
  HabitRecord,
  JournalEntryRecord,
  MetricEntry,
} from "@/types/vision";
import { CATEGORY_LABELS } from "@/lib/metrics-templates";

export function toDateKey(date: Date | string): string {
  if (typeof date === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
    const parsed = new Date(date);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
    return date.slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(dateKey: string, delta: number): string {
  const d = new Date(`${dateKey}T12:00:00`);
  d.setDate(d.getDate() + delta);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function buildDateRangeFilter(preset: DateRangePreset): DateRangeFilter {
  const end = getTodayKey();
  if (preset === "7d") {
    return { preset, startDate: addDays(end, -6), endDate: end };
  }
  if (preset === "30d") {
    return { preset, startDate: addDays(end, -29), endDate: end };
  }
  if (preset === "90d") {
    return { preset, startDate: addDays(end, -89), endDate: end };
  }
  if (preset === "ytd") {
    const year = end.slice(0, 4);
    return { preset, startDate: `${year}-01-01`, endDate: end };
  }
  return { preset: "custom", startDate: addDays(end, -29), endDate: end };
}

function inRange(dateKey: string, start: string, end: string): boolean {
  return dateKey >= start && dateKey <= end;
}

export function computeStreaks(
  habitLogs: HabitLogRecord[],
  metricEntries: MetricEntry[],
  journalEntries: JournalEntryRecord[]
): { currentStreak: number; longestStreak: number; activeDaysCount: number } {
  const activeDates = new Set<string>();

  habitLogs.forEach((l) => {
    if (l.status === "completed") activeDates.add(l.logDate);
  });
  metricEntries.forEach((e) => {
    activeDates.add(toDateKey(e.recordedAt));
  });
  journalEntries.forEach((j) => {
    activeDates.add(j.entryDate);
  });

  if (activeDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDaysCount: 0 };
  }

  const sorted = Array.from(activeDates).sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prevPlus1 = addDays(sorted[i - 1], 1);
    if (sorted[i] === prevPlus1) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const today = getTodayKey();
  let current = 0;
  let cursor = activeDates.has(today) ? today : addDays(today, -1);
  if (activeDates.has(cursor)) {
    while (activeDates.has(cursor)) {
      current += 1;
      cursor = addDays(cursor, -1);
    }
  }

  return {
    currentStreak: current,
    longestStreak: longest,
    activeDaysCount: activeDates.size,
  };
}

export interface OverallStats {
  totalGoals: number;
  completedGoals: number;
  inProgressGoals: number;
  pendingGoals: number;
  overallCompletionPct: number;
  goalAchievementRate: number;
  weeklyConsistencyScore: number | null; // null if no habits/logs
  monthlyConsistencyScore: number | null;
  currentStreak: number;
  longestStreak: number;
  totalEntriesRecorded: number;
  totalActivitiesThisWeek: number;
  totalActivitiesLastWeek: number;
  totalActivitiesThisMonth: number;
  totalActivitiesLastMonth: number;
  missedThisMonth: number;
}

export function computeOverallStats(
  goals: GoalRecord[],
  habits: HabitRecord[],
  habitLogs: HabitLogRecord[],
  metricEntries: MetricEntry[],
  journalEntries: JournalEntryRecord[]
): OverallStats {
  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => g.status === "completed").length;
  const inProgressGoals = goals.filter(
    (g) => g.status !== "completed" && (g.progress > 0 || g.images.length > 0 || g.status === "questions_in_progress" || g.status === "prompt_ready")
  ).length;
  const pendingGoals = Math.max(0, totalGoals - completedGoals - inProgressGoals);

  const overallCompletionPct =
    totalGoals === 0
      ? 0
      : Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / totalGoals);

  const goalAchievementRate =
    totalGoals === 0 ? 0 : Math.round((completedGoals / totalGoals) * 100);

  const today = getTodayKey();
  const weekStart = addDays(today, -6);
  const lastWeekStart = addDays(today, -13);
  const lastWeekEnd = addDays(today, -7);
  const monthStart = addDays(today, -29);
  const lastMonthStart = addDays(today, -59);
  const lastMonthEnd = addDays(today, -30);

  const completedHabitWeek = habitLogs.filter(
    (l) => l.status === "completed" && inRange(l.logDate, weekStart, today)
  ).length;
  const completedHabitMonth = habitLogs.filter(
    (l) => l.status === "completed" && inRange(l.logDate, monthStart, today)
  ).length;
  const missedThisMonth = habitLogs.filter(
    (l) => l.status === "missed" && inRange(l.logDate, monthStart, today)
  ).length;

  const totalWeeklyTarget = habits.reduce((sum, h) => sum + h.targetDaysPerWeek, 0);
  const weeklyConsistencyScore =
    totalWeeklyTarget > 0
      ? Math.min(100, Math.round((completedHabitWeek / totalWeeklyTarget) * 100))
      : null;

  const totalMonthlyTarget = Math.round((totalWeeklyTarget / 7) * 30);
  const monthlyConsistencyScore =
    totalMonthlyTarget > 0
      ? Math.min(100, Math.round((completedHabitMonth / totalMonthlyTarget) * 100))
      : null;

  const countActivityInRange = (start: string, end: string) => {
    const h = habitLogs.filter(
      (l) => l.status === "completed" && inRange(l.logDate, start, end)
    ).length;
    const m = metricEntries.filter((e) =>
      inRange(toDateKey(e.recordedAt), start, end)
    ).length;
    const j = journalEntries.filter((e) => inRange(e.entryDate, start, end)).length;
    return h + m + j;
  };

  const { currentStreak, longestStreak } = computeStreaks(
    habitLogs,
    metricEntries,
    journalEntries
  );

  return {
    totalGoals,
    completedGoals,
    inProgressGoals,
    pendingGoals,
    overallCompletionPct,
    goalAchievementRate,
    weeklyConsistencyScore,
    monthlyConsistencyScore,
    currentStreak,
    longestStreak,
    totalEntriesRecorded: metricEntries.length + habitLogs.length + journalEntries.length,
    totalActivitiesThisWeek: countActivityInRange(weekStart, today),
    totalActivitiesLastWeek: countActivityInRange(lastWeekStart, lastWeekEnd),
    totalActivitiesThisMonth: countActivityInRange(monthStart, today),
    totalActivitiesLastMonth: countActivityInRange(lastMonthStart, lastMonthEnd),
    missedThisMonth,
  };
}

export interface ActivitySeriesPoint {
  label: string;
  dateKey: string;
  activities: number;
  habits: number;
  metrics: number;
  journal: number;
}

export function buildActivityLineSeries(
  range: DateRangeFilter,
  granularity: "day" | "week" | "month",
  habitLogs: HabitLogRecord[],
  metricEntries: MetricEntry[],
  journalEntries: JournalEntryRecord[]
): ActivitySeriesPoint[] {
  const buckets = new Map<string, ActivitySeriesPoint>();

  const ensureBucket = (key: string, label: string) => {
    if (!buckets.has(key)) {
      buckets.set(key, {
        label,
        dateKey: key,
        activities: 0,
        habits: 0,
        metrics: 0,
        journal: 0,
      });
    }
    return buckets.get(key)!;
  };

  const getBucketKeyAndLabel = (dateKey: string) => {
    const d = new Date(`${dateKey}T12:00:00`);
    if (granularity === "month") {
      const key = dateKey.slice(0, 7);
      const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      return { key, label };
    }
    if (granularity === "week") {
      const day = d.getDay();
      const diff = day === 0 ? -6 : 1 - day;
      const mon = new Date(d);
      mon.setDate(d.getDate() + diff);
      const key = `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(mon.getDate()).padStart(2, "0")}`;
      const label = mon.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return { key, label };
    }
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return { key: dateKey, label };
  };

  // Seed continuous daily/weekly/monthly buckets within range (max 120 daily points)
  if (granularity === "day") {
    let cursor = range.startDate;
    let safety = 0;
    while (cursor <= range.endDate && safety < 180) {
      const { key, label } = getBucketKeyAndLabel(cursor);
      ensureBucket(key, label);
      cursor = addDays(cursor, 1);
      safety++;
    }
  } else if (granularity === "week") {
    let cursor = range.startDate;
    let safety = 0;
    while (cursor <= range.endDate && safety < 60) {
      const { key, label } = getBucketKeyAndLabel(cursor);
      ensureBucket(key, label);
      cursor = addDays(cursor, 7);
      safety++;
    }
  } else {
    let cursor = range.startDate;
    let safety = 0;
    while (cursor <= range.endDate && safety < 24) {
      const { key, label } = getBucketKeyAndLabel(cursor);
      ensureBucket(key, label);
      cursor = addDays(cursor, 28);
      safety++;
    }
  }

  habitLogs.forEach((l) => {
    if (l.status !== "completed" || !inRange(l.logDate, range.startDate, range.endDate)) {
      return;
    }
    const { key, label } = getBucketKeyAndLabel(l.logDate);
    const b = ensureBucket(key, label);
    b.habits += 1;
    b.activities += 1;
  });

  metricEntries.forEach((e) => {
    const dk = toDateKey(e.recordedAt);
    if (!inRange(dk, range.startDate, range.endDate)) return;
    const { key, label } = getBucketKeyAndLabel(dk);
    const b = ensureBucket(key, label);
    b.metrics += 1;
    b.activities += 1;
  });

  journalEntries.forEach((j) => {
    if (!inRange(j.entryDate, range.startDate, range.endDate)) return;
    const { key, label } = getBucketKeyAndLabel(j.entryDate);
    const b = ensureBucket(key, label);
    b.journal += 1;
    b.activities += 1;
  });

  return Array.from(buckets.values()).sort((a, b) =>
    a.dateKey.localeCompare(b.dateKey)
  );
}

export interface WeeklyBarPoint {
  week: string;
  completed: number;
  missed: number;
  metrics: number;
}

export function buildWeeklyComparisonBars(
  habitLogs: HabitLogRecord[],
  metricEntries: MetricEntry[],
  weeksCount = 6
): WeeklyBarPoint[] {
  const today = getTodayKey();
  const points: WeeklyBarPoint[] = [];

  for (let i = weeksCount - 1; i >= 0; i--) {
    const end = addDays(today, -i * 7);
    const start = addDays(end, -6);
    const labelDate = new Date(`${start}T12:00:00`);
    const label = labelDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    const completed = habitLogs.filter(
      (l) => l.status === "completed" && inRange(l.logDate, start, end)
    ).length;
    const missed = habitLogs.filter(
      (l) => l.status === "missed" && inRange(l.logDate, start, end)
    ).length;
    const metrics = metricEntries.filter((e) =>
      inRange(toDateKey(e.recordedAt), start, end)
    ).length;

    points.push({ week: label, completed, missed, metrics });
  }
  return points;
}

export function buildCategoryRadarData(goals: GoalRecord[]) {
  const map = new Map<string, { category: string; score: number; count: number }>();
  goals.forEach((g) => {
    const label = CATEGORY_LABELS[g.category] ?? g.category;
    const existing = map.get(label) ?? { category: label, score: 0, count: 0 };
    existing.score += g.progress;
    existing.count += 1;
    map.set(label, existing);
  });

  return Array.from(map.values()).map((item) => ({
    category: item.category,
    progress: Math.round(item.score / item.count),
    fullMark: 100,
  }));
}

export function buildHeatmapDays(
  days: number,
  habitLogs: HabitLogRecord[],
  metricEntries: MetricEntry[],
  journalEntries: JournalEntryRecord[]
): Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }> {
  const today = getTodayKey();
  const counts = new Map<string, number>();

  const bump = (dk: string) => counts.set(dk, (counts.get(dk) ?? 0) + 1);
  habitLogs.forEach((l) => l.status === "completed" && bump(l.logDate));
  metricEntries.forEach((e) => bump(toDateKey(e.recordedAt)));
  journalEntries.forEach((j) => bump(j.entryDate));

  const out: Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }> = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const count = counts.get(date) ?? 0;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
    out.push({ date, count, level });
  }
  return out;
}

export function computePlannedProgressPct(goal: GoalRecord): number | null {
  const targetStr = goal.targetDate || goal.answers.deadline;
  if (!targetStr) return null;
  const start = new Date(goal.createdAt).getTime();
  const target = new Date(`${targetStr}T23:59:59`).getTime();
  const now = Date.now();
  if (Number.isNaN(start) || Number.isNaN(target) || target <= start) return null;
  const ratio = ((now - start) / (target - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(ratio)));
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  kind: "goal" | "vision" | "metric" | "achievement" | "journal";
}

export function buildProgressTimeline(
  goals: GoalRecord[],
  metricEntries: MetricEntry[],
  metrics: GoalMetric[],
  achievements: AchievementRecord[],
  journalEntries: JournalEntryRecord[]
): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  const metricMap = new Map(metrics.map((m) => [m.id, m]));
  const goalMap = new Map(goals.map((g) => [g.id, g]));

  goals.forEach((g) => {
    if (g.status === "completed") {
      events.push({
        id: `goal-done-${g.id}`,
        date: g.updatedAt,
        title: `Completed: ${g.title}`,
        subtitle: "Goal marked 100% achieved",
        kind: "goal",
      });
    }
    const savedImg = g.images.find((i) => i.isSaved);
    if (savedImg) {
      events.push({
        id: `img-${savedImg.id}`,
        date: savedImg.createdAt,
        title: `Vision Frame Saved`,
        subtitle: g.title,
        kind: "vision",
      });
    }
  });

  metricEntries.slice(-15).forEach((e) => {
    const m = metricMap.get(e.metricId);
    const g = goalMap.get(e.goalId);
    if (!m || !g) return;
    events.push({
      id: `me-${e.id}`,
      date: e.recordedAt,
      title: `${m.name}: ${e.value} ${m.unit}`.trim(),
      subtitle: e.note ? `${g.title} — ${e.note}` : g.title,
      kind: "metric",
    });
  });

  achievements.forEach((a) => {
    events.push({
      id: `ach-${a.id}`,
      date: a.achievedAt,
      title: a.title,
      subtitle: a.description,
      kind: "achievement",
    });
  });

  journalEntries.slice(-8).forEach((j) => {
    if (j.topWin?.trim()) {
      events.push({
        id: `j-${j.id}`,
        date: `${j.entryDate}T12:00:00`,
        title: `Daily Win Logged`,
        subtitle: j.topWin,
        kind: "journal",
      });
    }
  });

  return events
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 20);
}

export interface RealInsight {
  id: string;
  tone: "positive" | "neutral" | "attention";
  headline: string;
  detail: string;
}

/**
 * Generates strictly data-grounded insights.
 * Never fabricates statistics — returns empty or minimal list when no real entries exist.
 */
export function generateRealInsights(
  stats: OverallStats,
  goals: GoalRecord[],
  weeklyBars: WeeklyBarPoint[]
): RealInsight[] {
  const insights: RealInsight[] = [];

  if (stats.totalEntriesRecorded === 0) {
    return insights;
  }

  // Monthly productivity comparison (only when last month has recorded baseline OR this month has data)
  if (stats.totalActivitiesLastMonth > 0) {
    const delta =
      ((stats.totalActivitiesThisMonth - stats.totalActivitiesLastMonth) /
        stats.totalActivitiesLastMonth) *
      100;
    const pct = Math.round(Math.abs(delta));
    if (delta > 3) {
      insights.push({
        id: "mom-up",
        tone: "positive",
        headline: `Your recorded activity increased by ${pct}% compared with last month.`,
        detail: `${stats.totalActivitiesThisMonth} logged actions in the last 30 days versus ${stats.totalActivitiesLastMonth} in the prior 30-day window.`,
      });
    } else if (delta < -3) {
      insights.push({
        id: "mom-down",
        tone: "attention",
        headline: `Your recorded activity decreased by ${pct}% compared with last month.`,
        detail: `${stats.totalActivitiesThisMonth} logged actions in the last 30 days versus ${stats.totalActivitiesLastMonth} previously. A gentle check-in may help restore rhythm.`,
      });
    } else {
      insights.push({
        id: "mom-stable",
        tone: "neutral",
        headline: `Your monthly pace is remaining stable.`,
        detail: `${stats.totalActivitiesThisMonth} actions logged this month compared with ${stats.totalActivitiesLastMonth} last month.`,
      });
    }
  } else if (stats.totalActivitiesThisMonth > 0) {
    insights.push({
      id: "mom-first",
      tone: "neutral",
      headline: `You have recorded ${stats.totalActivitiesThisMonth} real actions over the past 30 days.`,
      detail: `Keep logging regularly so next month's comparison against this baseline becomes active.`,
    });
  }

  // Trend direction (this week vs last week)
  if (stats.totalActivitiesLastWeek > 0) {
    const diff = stats.totalActivitiesThisWeek - stats.totalActivitiesLastWeek;
    insights.push({
      id: "wow-trend",
      tone: diff > 0 ? "positive" : diff < 0 ? "attention" : "neutral",
      headline:
        diff > 0
          ? `Progress trend is improving (+${diff} actions vs last week).`
          : diff < 0
          ? `Progress trend is softer this week (${diff} actions vs last week).`
          : `Weekly pace is steady (${stats.totalActivitiesThisWeek} actions in both weeks).`,
      detail: `Based on completed habits, metric check-ins, and journal reflections.`,
    });
  }

  // Most consistent week from weekly bar chart
  const activeWeeks = weeklyBars.filter((w) => w.completed + w.metrics > 0);
  if (activeWeeks.length >= 2) {
    const best = activeWeeks.reduce((prev, curr) =>
      curr.completed + curr.metrics > prev.completed + prev.metrics ? curr : prev
    );
    insights.push({
      id: "best-week",
      tone: "positive",
      headline: `You were most consistent during the week of ${best.week}.`,
      detail: `${best.completed} completed habit check-ins and ${best.metrics} recorded metric entries.`,
    });
  }

  // Strongest-performing goal
  const activeGoals = goals.filter((g) => g.progress > 0);
  if (activeGoals.length > 0) {
    const strongest = activeGoals.reduce((p, c) => (c.progress > p.progress ? c : p));
    insights.push({
      id: "strongest-goal",
      tone: "positive",
      headline: `Your strongest-performing goal is "${strongest.title}".`,
      detail: `Currently tracked at ${strongest.progress}% completion.`,
    });
  }

  // Missed planned activities
  if (stats.missedThisMonth > 0) {
    insights.push({
      id: "missed-month",
      tone: "attention",
      headline: `You marked ${stats.missedThisMonth} planned habit ${
        stats.missedThisMonth === 1 ? "activity" : "activities"
      } missed this month.`,
      detail: `Reviewing friction points on those days helps turn consistency back upward.`,
    });
  }

  return insights;
}

export function computeAutoAchievements(
  goals: GoalRecord[],
  metricEntries: MetricEntry[],
  habitLogs: HabitLogRecord[],
  journalEntries: JournalEntryRecord[],
  longestStreak: number
): AchievementRecord[] {
  const earned: AchievementRecord[] = [];
  const now = new Date().toISOString();

  if (goals.length >= 1) {
    earned.push({
      id: "auto-first-goal",
      title: "First Horizon Chosen",
      description: "Selected your first 2027 life goal.",
      achievedAt: goals[0].createdAt || now,
      isAuto: true,
    });
  }

  const savedImages = goals.flatMap((g) => g.images.filter((i) => i.isSaved));
  if (savedImages.length >= 1) {
    earned.push({
      id: "auto-first-vision",
      title: "First Vision Frame Saved",
      description: "Generated and saved a photorealistic vision image to your board.",
      achievedAt: savedImages[0].createdAt || now,
      isAuto: true,
    });
  }

  if (metricEntries.length >= 1) {
    earned.push({
      id: "auto-first-metric",
      title: "Baseline Established",
      description: "Recorded your first timestamped progress measurement.",
      achievedAt: metricEntries[0].recordedAt || now,
      isAuto: true,
    });
  }

  if (metricEntries.length >= 10) {
    earned.push({
      id: "auto-ten-metrics",
      title: "Evidence Builder",
      description: "Logged 10 historical progress entries across your goals.",
      achievedAt: metricEntries[9].recordedAt || now,
      isAuto: true,
    });
  }

  if (journalEntries.length >= 1) {
    earned.push({
      id: "auto-first-journal",
      title: "Quiet Reflection",
      description: "Wrote your first daily journal reflection.",
      achievedAt: `${journalEntries[0].entryDate}T12:00:00`,
      isAuto: true,
    });
  }

  if (longestStreak >= 3) {
    earned.push({
      id: "auto-streak-3",
      title: "3-Day Momentum",
      description: "Stayed active across 3 consecutive days.",
      achievedAt: now,
      isAuto: true,
    });
  }

  if (longestStreak >= 7) {
    earned.push({
      id: "auto-streak-7",
      title: "Full-Week Consistency",
      description: "Maintained a 7-day recorded streak.",
      achievedAt: now,
      isAuto: true,
    });
  }

  if (longestStreak >= 30) {
    earned.push({
      id: "auto-streak-30",
      title: "30-Day Identity Shift",
      description: "Logged real progress across 30 consecutive days.",
      achievedAt: now,
      isAuto: true,
    });
  }

  const completedGoals = goals.filter((g) => g.status === "completed");
  if (completedGoals.length >= 1) {
    earned.push({
      id: "auto-first-completed",
      title: "Goal Achieved",
      description: `Marked "${completedGoals[0].title}" as completed.`,
      achievedAt: completedGoals[0].updatedAt || now,
      isAuto: true,
    });
  }

  const completedHabits = habitLogs.filter((l) => l.status === "completed").length;
  if (completedHabits >= 20) {
    earned.push({
      id: "auto-habits-20",
      title: "20 Promises Kept",
      description: "Completed 20 recorded daily habit check-ins.",
      achievedAt: now,
      isAuto: true,
    });
  }

  return earned;
}
