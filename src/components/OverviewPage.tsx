"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  CheckCircle2,
  Flame,
  Plus,
  Search,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  TrendingUp,
  Images,
  Calendar,
  Activity,
  Briefcase,
  BookOpen,
  Coins,
  Compass,
  MessageSquareHeart,
  Home,
  Plane,
} from "lucide-react";
import {
  AchievementRecord,
  AppPage,
  DateRangePreset,
  GoalCategory,
  GoalRecord,
  HabitLogRecord,
  HabitRecord,
  JournalEntryRecord,
  MetricEntry,
  PriorityItem,
} from "@/types/vision";
import {
  buildWeeklyComparisonBars,
  computeOverallStats,
  getTodayKey,
} from "@/lib/analytics";
import { CATEGORY_LABELS } from "@/lib/metrics-templates";
import { formatDeadlineHuman } from "@/lib/prompt-builder";
import { WeeklyBarChart } from "@/components/charts/AnalyticsCharts";

interface OverviewPageProps {
  displayName: string;
  goals: GoalRecord[];
  habits: HabitRecord[];
  habitLogs: HabitLogRecord[];
  metricEntries: MetricEntry[];
  journalEntries: JournalEntryRecord[];
  priorities: PriorityItem[];
  achievements: AchievementRecord[];
  onAddPriority: (title: string, goalId?: string) => void;
  onTogglePriority: (id: string) => void;
  onDeletePriority: (id: string) => void;
  onNavigate: (page: AppPage) => void;
  onOpenGoalDetail: (goalId: string) => void;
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

export function OverviewPage({
  displayName,
  goals,
  habits,
  habitLogs,
  metricEntries,
  journalEntries,
  priorities,
  achievements,
  onAddPriority,
  onTogglePriority,
  onDeletePriority,
  onNavigate,
  onOpenGoalDetail,
}: OverviewPageProps) {
  const [newPriority, setNewPriority] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState<DateRangePreset>("30d");
  const [notifOpen, setNotifOpen] = useState(false);

  const today = getTodayKey();
  const todaysPriorities = priorities.filter((p) => p.dueDate === today);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const stats = useMemo(
    () =>
      computeOverallStats(goals, habits, habitLogs, metricEntries, journalEntries),
    [goals, habits, habitLogs, metricEntries, journalEntries]
  );

  const weeksCount = dateFilter === "7d" ? 2 : dateFilter === "90d" ? 8 : 5;
  const weeklyBars = useMemo(
    () => buildWeeklyComparisonBars(habitLogs, metricEntries, weeksCount),
    [habitLogs, metricEntries, weeksCount]
  );

  const filteredGoals = useMemo(() => {
    if (!searchQuery.trim()) return goals.slice(0, 6);
    const q = searchQuery.toLowerCase();
    return goals.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        CATEGORY_LABELS[g.category].toLowerCase().includes(q)
    );
  }, [goals, searchQuery]);

  const savedGallery = goals
    .map((g) => ({
      goal: g,
      img:
        g.images.find((i) => i.id === g.activeImageId) ??
        g.images[g.images.length - 1],
    }))
    .filter((item) => Boolean(item.img))
    .slice(0, 4);

  const notifications = useMemo(() => {
    const items: Array<{ id: string; text: string; tone: string }> = [];
    const pendingPriorities = todaysPriorities.filter((p) => !p.isDone).length;
    if (pendingPriorities > 0) {
      items.push({
        id: "prio",
        text: `${pendingPriorities} priority ${
          pendingPriorities === 1 ? "item" : "items"
        } left for today.`,
        tone: "text-brand-cyan",
      });
    }
    const goalsNoImg = goals.filter((g) => g.images.length === 0).length;
    if (goalsNoImg > 0) {
      items.push({
        id: "vision",
        text: `${goalsNoImg} ${
          goalsNoImg === 1 ? "goal is" : "goals are"
        } ready for AI Vision Studio imagery.`,
        tone: "text-brand-purple",
      });
    }
    if (stats.missedThisMonth > 0) {
      items.push({
        id: "missed",
        text: `${stats.missedThisMonth} missed habit check-ins recorded this month.`,
        tone: "text-status-warning",
      });
    }
    if (achievements.length > 0) {
      items.push({
        id: "ach",
        text: `Latest milestone: "${achievements[0].title}"`,
        tone: "text-status-success",
      });
    }
    return items;
  }, [todaysPriorities, goals, stats.missedThisMonth, achievements]);

  const initials = (displayName || "MV")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const weekDiff = stats.totalActivitiesThisWeek - stats.totalActivitiesLastWeek;

  function handlePrioritySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newPriority.trim()) return;
    onAddPriority(newPriority.trim());
    setNewPriority("");
  }

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      {/* Top SaaS Header Bar */}
      <header className="flex flex-col gap-4 border-b border-navy-600/70 pb-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {greeting}
            {displayName ? `, ${displayName}` : ""}
          </h1>
          <p className="mt-0.5 text-sm text-ink-secondary">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}{" "}
            — Your 2027 growth analytics at a glance
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Bar */}
          <div className="relative min-w-[200px] flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              className="input-dark py-2 pl-9 text-xs"
              placeholder="Search goals or categories…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Date-Range Filter */}
          <div className="flex items-center gap-1 rounded-xl border border-navy-600 bg-navy-800 p-1">
            {(["7d", "30d", "90d"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setDateFilter(p)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium uppercase transition-all ${
                  dateFilter === p
                    ? "bg-brand-blue text-white shadow-glowBlue"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Notification Icon */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-navy-600 bg-navy-750 text-ink-secondary transition-colors hover:border-brand-cyan/50 hover:text-ink-primary"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" strokeWidth={1.8} />
              {notifications.length > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-cyan shadow-glowCyan" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-11 z-40 w-72 rounded-2xl border border-navy-600 bg-navy-750 p-4 shadow-elevated animate-fade-in">
                <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-ink-primary">
                  <span>Activity Updates</span>
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] font-normal text-ink-muted hover:text-ink-primary"
                  >
                    Close
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-ink-secondary">You are all caught up.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className="rounded-xl border border-navy-600/70 bg-navy-800 px-3 py-2 text-xs text-ink-secondary"
                      >
                        <span className={`font-medium ${n.tone}`}>• </span>
                        {n.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Profile Avatar */}
          <button
            onClick={() => onNavigate("settings")}
            className="flex items-center gap-2.5 rounded-xl border border-navy-600 bg-navy-750 py-1 pl-1 pr-3 transition-colors hover:border-brand-blue/50"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-purple to-brand-blue text-[11px] font-bold text-white">
              {initials}
            </span>
            <span className="hidden text-xs font-medium text-ink-primary sm:inline">
              {displayName || "Visionary"}
            </span>
          </button>
        </div>
      </header>

      {/* 4 Primary KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="dark-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Total Goals</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue/15 text-brand-blue shadow-glowBlue">
              <Target className="h-4 w-4" strokeWidth={2} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-display text-3xl font-bold text-ink-primary">
              {stats.totalGoals}
            </span>
            <span className="text-[11px] font-medium text-brand-cyan">
              {stats.inProgressGoals} active
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-ink-muted">
            {stats.pendingGoals} pending start
          </p>
        </div>

        <div className="dark-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Completed Goals</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-success/15 text-status-success">
              <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-display text-3xl font-bold text-ink-primary">
              {stats.completedGoals}
            </span>
            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-status-success">
              {stats.goalAchievementRate}% rate
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-ink-muted">
            From {stats.totalGoals} selected goals
          </p>
        </div>

        <div className="dark-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Overall Progress</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-cyan/15 text-brand-cyan shadow-glowCyan">
              <TrendingUp className="h-4 w-4" strokeWidth={2} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-display text-3xl font-bold text-ink-primary">
              {stats.overallCompletionPct}%
            </span>
            <span
              className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${
                weekDiff > 0
                  ? "text-status-success"
                  : weekDiff < 0
                  ? "text-status-danger"
                  : "text-ink-muted"
              }`}
            >
              {weekDiff > 0 && <ArrowUpRight className="h-3 w-3" />}
              {weekDiff > 0 ? `+${weekDiff}` : weekDiff} wk
            </span>
          </div>
          <div className="progress-track mt-2.5">
            <div
              className="progress-fill"
              style={{ width: `${stats.overallCompletionPct}%` }}
            />
          </div>
        </div>

        <div className="dark-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-ink-secondary">Current Streak</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-purple/15 text-brand-purple shadow-glowPurple">
              <Flame className="h-4 w-4" strokeWidth={2} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-display text-3xl font-bold text-ink-primary">
              {stats.currentStreak}
              <span className="ml-1 text-sm font-normal text-ink-secondary">days</span>
            </span>
            <span className="text-[11px] font-medium text-brand-purple">
              Best {stats.longestStreak}d
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-ink-muted">
            {stats.totalEntriesRecorded} total logged actions
          </p>
        </div>
      </div>

      {/* Main Analytics Row: Weekly Performance + Today's Priorities */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="dark-card p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink-primary">
                Weekly Performance Overview
              </h2>
              <p className="text-xs text-ink-secondary">
                Habits completed, metrics logged, and missed check-ins
              </p>
            </div>
            <button
              onClick={() => onNavigate("analytics")}
              className="btn-ghost text-xs text-brand-cyan hover:text-brand-cyan"
            >
              Full Analytics <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <WeeklyBarChart data={weeklyBars} height={250} />
        </section>

        <section className="dark-card flex flex-col p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink-primary">
                Today’s Priorities
              </h2>
              <p className="text-xs text-ink-secondary">Focus actions for today</p>
            </div>
            <span className="rounded-full bg-brand-cyan/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand-cyan">
              {todaysPriorities.filter((p) => p.isDone).length}/{todaysPriorities.length}
            </span>
          </div>

          <form onSubmit={handlePrioritySubmit} className="mb-4 flex gap-2">
            <input
              type="text"
              className="input-dark py-2 text-xs"
              placeholder="Add a focused priority…"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
            />
            <button type="submit" className="btn-primary shrink-0 px-3.5 py-2">
              <Plus className="h-4 w-4" />
            </button>
          </form>

          <div className="flex-1 space-y-2">
            {todaysPriorities.length === 0 ? (
              <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-navy-600 px-4 text-center text-xs text-ink-muted">
                No priorities added for today yet.
              </div>
            ) : (
              todaysPriorities.map((item) => (
                <div
                  key={item.id}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-navy-600/70 bg-navy-700/70 px-3.5 py-2.5 transition-colors hover:border-brand-blue/45"
                >
                  <button
                    type="button"
                    onClick={() => onTogglePriority(item.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                        item.isDone
                          ? "border-brand-cyan bg-brand-cyan text-navy-950 shadow-glowCyan"
                          : "border-navy-500 bg-navy-800"
                      }`}
                    >
                      {item.isDone && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span
                      className={`truncate text-sm ${
                        item.isDone
                          ? "text-ink-muted line-through"
                          : "text-ink-primary"
                      }`}
                    >
                      {item.title}
                    </span>
                  </button>
                  <button
                    onClick={() => onDeletePriority(item.id)}
                    className="text-ink-muted opacity-0 transition-opacity hover:text-status-danger group-hover:opacity-100"
                    aria-label="Delete priority"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Goal Progress Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              Active Goals
            </h2>
            <p className="text-xs text-ink-secondary">
              Track progress and open detailed metric analytics
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate("studio")}
              className="btn-cyan px-3.5 py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Vision Studio
            </button>
            <button
              onClick={() => onNavigate("goals")}
              className="btn-ghost text-xs text-brand-cyan"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {filteredGoals.length === 0 ? (
          <div className="dark-card flex flex-col items-center justify-center px-6 py-12 text-center">
            <Sparkles className="h-7 w-7 text-brand-cyan" />
            <h3 className="mt-3 font-display text-lg font-semibold text-ink-primary">
              {goals.length === 0 ? "No goals selected yet" : "No matching goals"}
            </h3>
            <p className="mt-1 max-w-md text-xs text-ink-secondary">
              Launch the AI Vision Studio to select your 2027 goals, answer guided questions, and generate photorealistic vision imagery.
            </p>
            <button onClick={() => onNavigate("studio")} className="btn-primary mt-5">
              Open AI Vision Studio
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredGoals.map((goal) => {
              const Icon = CATEGORY_ICONS[goal.category];
              return (
                <button
                  key={goal.id}
                  onClick={() => onOpenGoalDetail(goal.id)}
                  className="dark-card dark-card-hover p-5 text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/15 text-brand-cyan ring-1 ring-brand-blue/25">
                        <Icon className="h-4 w-4" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-sm font-semibold text-ink-primary">
                          {goal.title}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted">
                          <Calendar className="h-3 w-3" />
                          {formatDeadlineHuman(goal.answers.deadline)}
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-lg font-bold text-brand-cyan">
                      {goal.progress}%
                    </span>
                  </div>

                  <div className="progress-track mt-4">
                    <div
                      className="progress-fill"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px]">
                    <span
                      className={`rounded-full px-2 py-0.5 font-medium capitalize ${
                        goal.status === "completed"
                          ? "bg-status-success/15 text-status-success"
                          : "bg-navy-700 text-ink-secondary"
                      }`}
                    >
                      {goal.status.replace(/_/g, " ")}
                    </span>
                    <span className="font-medium text-brand-blue">View details →</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Row: Vision Gallery + Recent Achievements */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="dark-card p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              Vision Board Gallery
            </h2>
            <button
              onClick={() => onNavigate("gallery")}
              className="btn-ghost text-xs text-brand-cyan"
            >
              Open Gallery <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {savedGallery.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-navy-600 py-10 text-center">
              <Images className="h-6 w-6 text-brand-cyan" />
              <p className="mt-2 text-xs text-ink-secondary">
                Generate your first vision frame in AI Vision Studio to preview it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {savedGallery.map(({ goal, img }) => (
                <button
                  key={goal.id}
                  onClick={() => onNavigate("gallery")}
                  className="group overflow-hidden rounded-xl border border-navy-600 bg-navy-800 p-1.5 text-left transition-all hover:border-brand-cyan/50"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-lg bg-navy-900">
                    <img
                      src={img!.imageUrl}
                      alt={goal.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="truncate px-1.5 py-2 text-xs font-medium text-ink-primary">
                    {goal.title}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="dark-card p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink-primary">
              Recent Achievements
            </h2>
            <button
              onClick={() => onNavigate("achievements")}
              className="btn-ghost text-xs text-brand-cyan"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {achievements.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-navy-600 py-10 text-center">
              <Trophy className="h-6 w-6 text-status-warning" />
              <p className="mt-2 text-xs text-ink-secondary">
                Milestones unlock automatically from your real recorded progress.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {achievements.slice(0, 4).map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-start gap-3 rounded-xl border border-navy-600/70 bg-navy-700/70 p-3.5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-warning/15 text-status-warning">
                    <Trophy className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-ink-primary">{ach.title}</div>
                    <p className="mt-0.5 text-xs text-ink-secondary">{ach.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
