"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Sparkles,
  Calendar,
} from "lucide-react";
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
import {
  buildActivityLineSeries,
  buildCategoryRadarData,
  buildDateRangeFilter,
  buildHeatmapDays,
  buildProgressTimeline,
  buildWeeklyComparisonBars,
  computeOverallStats,
  generateRealInsights,
} from "@/lib/analytics";
import {
  ActivityLineChart,
  CategoryRadarChart,
  ConsistencyHeatmap,
  GoalStatusDonut,
  ProgressTimeline,
  WeeklyBarChart,
} from "@/components/charts/AnalyticsCharts";
import { EmptyDataState } from "@/components/ui/Skeleton";

interface AnalyticsPageProps {
  goals: GoalRecord[];
  metrics: GoalMetric[];
  metricEntries: MetricEntry[];
  habits: HabitRecord[];
  habitLogs: HabitLogRecord[];
  journalEntries: JournalEntryRecord[];
  achievements: AchievementRecord[];
}

export function AnalyticsPage({
  goals,
  metrics,
  metricEntries,
  habits,
  habitLogs,
  journalEntries,
  achievements,
}: AnalyticsPageProps) {
  const [range, setRange] = useState<DateRangeFilter>(() =>
    buildDateRangeFilter("30d")
  );
  const [granularity, setGranularity] = useState<"day" | "week" | "month">("day");

  const stats = useMemo(
    () => computeOverallStats(goals, habits, habitLogs, metricEntries, journalEntries),
    [goals, habits, habitLogs, metricEntries, journalEntries]
  );

  const lineSeries = useMemo(
    () =>
      buildActivityLineSeries(
        range,
        granularity,
        habitLogs,
        metricEntries,
        journalEntries
      ),
    [range, granularity, habitLogs, metricEntries, journalEntries]
  );

  const weeklyBars = useMemo(
    () => buildWeeklyComparisonBars(habitLogs, metricEntries, 6),
    [habitLogs, metricEntries]
  );

  const radarData = useMemo(() => buildCategoryRadarData(goals), [goals]);

  const heatmapDays = useMemo(
    () => buildHeatmapDays(84, habitLogs, metricEntries, journalEntries),
    [habitLogs, metricEntries, journalEntries]
  );

  const timelineEvents = useMemo(
    () =>
      buildProgressTimeline(
        goals,
        metricEntries,
        metrics,
        achievements,
        journalEntries
      ),
    [goals, metricEntries, metrics, achievements, journalEntries]
  );

  const insights = useMemo(
    () => generateRealInsights(stats, goals, weeklyBars),
    [stats, goals, weeklyBars]
  );

  function selectPreset(preset: DateRangePreset) {
    if (preset === "custom") {
      setRange((prev) => ({ ...prev, preset: "custom" }));
      return;
    }
    setRange(buildDateRangeFilter(preset));
  }

  const weekDelta = stats.totalActivitiesThisWeek - stats.totalActivitiesLastWeek;
  const monthDelta = stats.totalActivitiesThisMonth - stats.totalActivitiesLastMonth;

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Evidence-Based Growth Analytics
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
            Progress Analytics
          </h1>
          <p className="mt-1 max-w-xl text-sm text-ink-secondary">
            Computed strictly from your real timestamped entries — zero fabricated metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-navy-600 bg-navy-800 p-1">
            {(
              [
                { id: "7d", label: "7D" },
                { id: "30d", label: "30D" },
                { id: "90d", label: "90D" },
                { id: "ytd", label: "YTD" },
                { id: "custom", label: "Custom" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                onClick={() => selectPreset(p.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  range.preset === p.id
                    ? "bg-brand-blue text-white shadow-glowBlue"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {range.preset === "custom" && (
            <div className="flex items-center gap-2 rounded-xl border border-navy-600 bg-navy-800 px-3 py-1.5 text-xs text-ink-primary">
              <Calendar className="h-3.5 w-3.5 text-brand-cyan" />
              <input
                type="date"
                value={range.startDate}
                onChange={(e) =>
                  setRange((prev) => ({ ...prev, startDate: e.target.value }))
                }
                className="bg-transparent focus:outline-none"
              />
              <span className="text-ink-muted">→</span>
              <input
                type="date"
                value={range.endDate}
                onChange={(e) =>
                  setRange((prev) => ({ ...prev, endDate: e.target.value }))
                }
                className="bg-transparent focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {[
          { label: "Total Goals", value: stats.totalGoals, accent: "text-ink-primary" },
          { label: "Completed", value: stats.completedGoals, accent: "text-status-success" },
          { label: "In Progress", value: stats.inProgressGoals, accent: "text-brand-blue" },
          {
            label: "Achievement Rate",
            value: `${stats.goalAchievementRate}%`,
            accent: "text-brand-cyan",
          },
          {
            label: "Monthly Consistency",
            value:
              stats.monthlyConsistencyScore !== null
                ? `${stats.monthlyConsistencyScore}%`
                : "—",
            accent: "text-brand-purple",
          },
          {
            label: "Streak (Now / Best)",
            value: `${stats.currentStreak} / ${stats.longestStreak}`,
            accent: "text-status-warning",
          },
        ].map((kpi) => (
          <div key={kpi.label} className="dark-card p-4">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              {kpi.label}
            </div>
            <div className={`mt-1.5 font-display text-2xl font-bold ${kpi.accent}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Comparisons */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="dark-card p-5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            This Week vs Last Week
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <span className="font-display text-3xl font-bold text-ink-primary">
                {stats.totalActivitiesThisWeek}
              </span>
              <span className="ml-2 text-xs text-ink-secondary">
                vs {stats.totalActivitiesLastWeek} actions
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                weekDelta > 0
                  ? "bg-status-success/15 text-status-success"
                  : weekDelta < 0
                  ? "bg-status-danger/15 text-status-danger"
                  : "bg-navy-700 text-ink-secondary"
              }`}
            >
              {weekDelta > 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : weekDelta < 0 ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <Minus className="h-3.5 w-3.5" />
              )}
              {weekDelta > 0 ? `+${weekDelta}` : weekDelta}
            </span>
          </div>
        </div>

        <div className="dark-card p-5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            This Month vs Last Month
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <span className="font-display text-3xl font-bold text-ink-primary">
                {stats.totalActivitiesThisMonth}
              </span>
              <span className="ml-2 text-xs text-ink-secondary">
                vs {stats.totalActivitiesLastMonth} actions
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                monthDelta > 0
                  ? "bg-status-success/15 text-status-success"
                  : monthDelta < 0
                  ? "bg-status-danger/15 text-status-danger"
                  : "bg-navy-700 text-ink-secondary"
              }`}
            >
              {monthDelta > 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : monthDelta < 0 ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <Minus className="h-3.5 w-3.5" />
              )}
              {monthDelta > 0 ? `+${monthDelta}` : monthDelta}
            </span>
          </div>
        </div>

        <div className="dark-card p-5">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            Overall Goal Completion
          </div>
          <div className="mt-2 flex items-end justify-between">
            <span className="font-display text-3xl font-bold text-brand-cyan">
              {stats.overallCompletionPct}%
            </span>
            <span className="text-xs text-ink-secondary">
              {stats.missedThisMonth} missed (30d)
            </span>
          </div>
          <div className="progress-track mt-3">
            <div
              className="progress-fill"
              style={{ width: `${stats.overallCompletionPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Real Insights */}
      <section className="dark-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-cyan" />
          <h2 className="font-display text-lg font-semibold text-ink-primary">
            Statistical Insights
          </h2>
        </div>

        {insights.length === 0 ? (
          <EmptyDataState
            icon={<Sparkles className="h-5 w-5" />}
            title="Not enough recorded data yet"
            description="Complete habit check-ins, log goal metrics, or add journal entries. Insights are generated exclusively from actual recorded data."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className={`rounded-xl border p-4 ${
                  ins.tone === "positive"
                    ? "border-status-success/35 bg-status-success/10"
                    : ins.tone === "attention"
                    ? "border-status-warning/35 bg-status-warning/10"
                    : "border-navy-600 bg-navy-700/70"
                }`}
              >
                <div className="text-sm font-medium text-ink-primary">
                  {ins.headline}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {ins.detail}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Chart 1: Line Chart */}
      <section className="dark-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
              Longitudinal Curve
            </span>
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              Improvement Over Time
            </h2>
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-navy-600 bg-navy-800 p-1">
            {(["day", "week", "month"] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition-all ${
                  granularity === g
                    ? "bg-brand-cyan text-navy-950 font-semibold"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <ActivityLineChart data={lineSeries} height={290} />
      </section>

      {/* Chart 2 & 3 */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="dark-card p-6 lg:col-span-7">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
            Monthly / Weekly Performance
          </span>
          <h2 className="mb-4 font-display text-lg font-semibold text-ink-primary">
            6-Week Comparison
          </h2>
          <WeeklyBarChart data={weeklyBars} height={260} />
        </section>

        <section className="dark-card p-6 lg:col-span-5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
            Goal Completion
          </span>
          <h2 className="mb-4 font-display text-lg font-semibold text-ink-primary">
            Status Breakdown
          </h2>
          <GoalStatusDonut
            completed={stats.completedGoals}
            inProgress={stats.inProgressGoals}
            pending={stats.pendingGoals}
            height={210}
          />
        </section>
      </div>

      {/* Chart 4 & 5 */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="dark-card p-6 lg:col-span-5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-purple">
            Category Balance
          </span>
          <h2 className="mb-4 font-display text-lg font-semibold text-ink-primary">
            Life Area Radar
          </h2>
          <CategoryRadarChart data={radarData} height={270} />
        </section>

        <section className="dark-card p-6 lg:col-span-7">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
            Habit Consistency
          </span>
          <h2 className="mb-4 font-display text-lg font-semibold text-ink-primary">
            Daily Activity Heatmap (84 Days)
          </h2>
          <ConsistencyHeatmap days={heatmapDays} />
        </section>
      </div>

      {/* Chart 6 */}
      <section className="dark-card p-6">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-blue">
          Milestone Record
        </span>
        <h2 className="mb-5 font-display text-lg font-semibold text-ink-primary">
          Progress Timeline
        </h2>
        <ProgressTimeline events={timelineEvents} />
      </section>
    </div>
  );
}
