"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  GoalMetric,
  GoalRecord,
  MetricDirection,
  MetricEntry,
} from "@/types/vision";
import { CATEGORY_LABELS, GOAL_METRIC_TEMPLATES } from "@/lib/metrics-templates";
import { computePlannedProgressPct, getTodayKey } from "@/lib/analytics";
import { formatDeadlineHuman } from "@/lib/prompt-builder";
import { EmptyDataState } from "@/components/ui/Skeleton";
import { DarkChartTooltip } from "@/components/charts/AnalyticsCharts";

interface GoalDetailPageProps {
  goal: GoalRecord;
  metrics: GoalMetric[];
  entries: MetricEntry[];
  onBack: () => void;
  onAddMetric: (metric: Omit<GoalMetric, "id" | "createdAt">) => void;
  onDeleteMetric: (metricId: string) => void;
  onAddEntry: (entry: Omit<MetricEntry, "id" | "createdAt">) => void;
  onUpdateEntry: (entryId: string, value: number, note: string, recordedAt: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onOpenStudioForGoal: (goalId: string) => void;
  onUpdateProgress: (goalId: string, progress: number) => void;
}

export function GoalDetailPage({
  goal,
  metrics,
  entries,
  onBack,
  onAddMetric,
  onDeleteMetric,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onOpenStudioForGoal,
  onUpdateProgress,
}: GoalDetailPageProps) {
  const [showMetricForm, setShowMetricForm] = useState(false);
  const [metricName, setMetricName] = useState("");
  const [metricUnit, setMetricUnit] = useState("");
  const [metricBaseline, setMetricBaseline] = useState("");
  const [metricTarget, setMetricTarget] = useState("");
  const [metricDirection, setMetricDirection] =
    useState<MetricDirection>("higher_better");

  const [loggingMetricId, setLoggingMetricId] = useState<string | null>(null);
  const [entryValue, setEntryValue] = useState("");
  const [entryNote, setEntryNote] = useState("");
  const [entryDate, setEntryDate] = useState(getTodayKey());

  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editDate, setEditDate] = useState("");

  const plannedPct = computePlannedProgressPct(goal);
  const activeImg =
    goal.images.find((i) => i.id === goal.activeImageId) ??
    goal.images[goal.images.length - 1];
  const templates = GOAL_METRIC_TEMPLATES[goal.category] ?? GOAL_METRIC_TEMPLATES.custom;

  function handleCreateMetric(e: React.FormEvent) {
    e.preventDefault();
    if (!metricName.trim()) return;
    onAddMetric({
      goalId: goal.id,
      name: metricName.trim(),
      unit: metricUnit.trim(),
      baselineValue: metricBaseline !== "" ? Number(metricBaseline) : undefined,
      targetValue: metricTarget !== "" ? Number(metricTarget) : undefined,
      direction: metricDirection,
      isCustom: true,
    });
    setMetricName("");
    setMetricUnit("");
    setMetricBaseline("");
    setMetricTarget("");
    setShowMetricForm(false);
  }

  function handleAddTemplate(tpl: (typeof templates)[number]) {
    onAddMetric({
      goalId: goal.id,
      name: tpl.name,
      unit: tpl.unit,
      targetValue: Number(tpl.placeholderTarget) || undefined,
      direction: tpl.direction,
      isCustom: false,
    });
  }

  function handleLogEntry(e: React.FormEvent, metricId: string) {
    e.preventDefault();
    if (entryValue === "" || Number.isNaN(Number(entryValue))) return;
    onAddEntry({
      goalId: goal.id,
      metricId,
      value: Number(entryValue),
      note: entryNote.trim(),
      recordedAt: new Date(`${entryDate}T12:00:00`).toISOString(),
    });
    setEntryValue("");
    setEntryNote("");
    setLoggingMetricId(null);
  }

  function startEdit(entry: MetricEntry) {
    setEditingEntryId(entry.id);
    setEditValue(String(entry.value));
    setEditNote(entry.note);
    setEditDate(entry.recordedAt.slice(0, 10));
  }

  function saveEdit(entryId: string) {
    if (editValue === "" || Number.isNaN(Number(editValue))) return;
    onUpdateEntry(
      entryId,
      Number(editValue),
      editNote.trim(),
      new Date(`${editDate}T12:00:00`).toISOString()
    );
    setEditingEntryId(null);
  }

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="space-y-2">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-brand-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Goals
          </button>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-brand-purple/20 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-purple">
              {CATEGORY_LABELS[goal.category]}
            </span>
            <span className="flex items-center gap-1 text-xs text-ink-secondary">
              <Calendar className="h-3.5 w-3.5 text-brand-cyan" />
              Target: {formatDeadlineHuman(goal.answers.deadline)}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            {goal.title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => onOpenStudioForGoal(goal.id)} className="btn-secondary">
            <Sparkles className="h-4 w-4 text-brand-cyan" />
            Vision Studio
          </button>
          <button onClick={() => setShowMetricForm((v) => !v)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Custom Metric
          </button>
        </div>
      </div>

      {/* Top Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="dark-card flex flex-col justify-between p-6 lg:col-span-7">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
              Planned vs Actual Progress
            </span>
            <h2 className="mt-1 font-display text-xl font-semibold text-ink-primary">
              Overall Trajectory
            </h2>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-secondary">Actual Progress</span>
                  <span className="font-display text-2xl font-bold text-brand-cyan">
                    {goal.progress}%
                  </span>
                </div>
                <div className="progress-track mb-2">
                  <div className="progress-fill" style={{ width: `${goal.progress}%` }} />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={goal.progress}
                  onChange={(e) => onUpdateProgress(goal.id, Number(e.target.value))}
                  className="range-dark w-full"
                />
              </div>

              {plannedPct !== null && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-ink-secondary">
                      Planned linear pace to {formatDeadlineHuman(goal.answers.deadline)}
                    </span>
                    <span className="font-semibold text-ink-primary">{plannedPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-navy-700">
                    <div
                      className="h-full rounded-full bg-brand-purple"
                      style={{ width: `${plannedPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-ink-secondary">
                    {goal.progress >= plannedPct ? (
                      <span className="text-status-success">
                        Ahead of linear schedule by {goal.progress - plannedPct} percentage points.
                      </span>
                    ) : (
                      <span className="text-status-warning">
                        {plannedPct - goal.progress} percentage points behind linear schedule.
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>

          {goal.answers.targetResult && (
            <div className="dark-subcard mt-6 p-4 text-xs text-ink-secondary">
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-cyan">
                Target Outcome
              </div>
              {goal.answers.targetResult}
            </div>
          )}
        </div>

        <div className="dark-card overflow-hidden p-3 lg:col-span-5">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-navy-900">
            {activeImg ? (
              <img
                src={activeImg.imageUrl}
                alt={goal.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <Sparkles className="h-6 w-6 text-brand-cyan" />
                <p className="mt-2 font-display text-base font-semibold text-ink-primary">
                  No vision image yet
                </p>
                <button
                  onClick={() => onOpenStudioForGoal(goal.id)}
                  className="btn-cyan mt-3 text-xs"
                >
                  Open Vision Studio
                </button>
              </div>
            )}
          </div>
          {goal.answers.emotions && (
            <p className="px-2 pt-3 text-xs text-ink-secondary">
              Tone: <span className="text-ink-primary">{goal.answers.emotions}</span>
            </p>
          )}
        </div>
      </div>

      {/* Add Custom Metric Form */}
      {showMetricForm && (
        <form
          onSubmit={handleCreateMetric}
          className="dark-card border-brand-cyan/50 p-6 animate-slide-up"
        >
          <h3 className="mb-4 font-display text-lg font-semibold text-ink-primary">
            Define a Custom Measurable Metric
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Metric Name
              </label>
              <input
                required
                className="input-dark"
                placeholder="e.g., 5K Run Pace"
                value={metricName}
                onChange={(e) => setMetricName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Unit
              </label>
              <input
                className="input-dark"
                placeholder="kg, hrs, %, USD…"
                value={metricUnit}
                onChange={(e) => setMetricUnit(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Baseline (opt.)
              </label>
              <input
                type="number"
                step="any"
                className="input-dark"
                value={metricBaseline}
                onChange={(e) => setMetricBaseline(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-secondary">
                Target (opt.)
              </label>
              <input
                type="number"
                step="any"
                className="input-dark"
                value={metricTarget}
                onChange={(e) => setMetricTarget(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <select
              className="input-dark w-auto text-xs"
              value={metricDirection}
              onChange={(e) => setMetricDirection(e.target.value as MetricDirection)}
            >
              <option value="higher_better">Higher is better</option>
              <option value="lower_better">Lower is better (e.g., weight, waist)</option>
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowMetricForm(false)}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Create Metric
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Recommended Templates */}
      <div className="space-y-2.5">
        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
          Recommended {CATEGORY_LABELS[goal.category]} Metrics — click to add
        </div>
        <div className="flex flex-wrap gap-2">
          {templates
            .filter((t) => !metrics.some((m) => m.name.toLowerCase() === t.name.toLowerCase()))
            .map((tpl) => (
              <button
                key={tpl.name}
                onClick={() => handleAddTemplate(tpl)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-navy-600 bg-navy-750 px-3.5 py-1.5 text-xs text-ink-secondary transition-all hover:border-brand-cyan/50 hover:text-brand-cyan"
              >
                <Plus className="h-3.5 w-3.5 text-brand-cyan" />
                {tpl.name} ({tpl.unit})
              </button>
            ))}
        </div>
      </div>

      {/* Metrics Cards */}
      {metrics.length === 0 ? (
        <EmptyDataState
          icon={<TrendingUp className="h-5 w-5" />}
          title="No metrics defined for this goal yet"
          description="Add a template above or create a custom metric to begin recording timestamped progress history."
          actionLabel="Add Custom Metric"
          onAction={() => setShowMetricForm(true)}
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {metrics.map((metric) => {
            const mEntries = entries
              .filter((e) => e.metricId === metric.id)
              .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
            const latest = mEntries[mEntries.length - 1];
            const baseline = metric.baselineValue ?? mEntries[0]?.value;
            const delta =
              latest && baseline !== undefined
                ? Number((latest.value - baseline).toFixed(2))
                : null;

            const chartData = mEntries.map((e) => ({
              date: new Date(e.recordedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              }),
              value: e.value,
            }));

            return (
              <div key={metric.id} className="dark-card flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-ink-primary">
                      {metric.name}
                    </h3>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-ink-secondary">
                      <span>
                        Baseline:{" "}
                        <strong className="text-ink-primary">
                          {baseline !== undefined ? `${baseline} ${metric.unit}` : "—"}
                        </strong>
                      </span>
                      <span>
                        Current:{" "}
                        <strong className="text-brand-cyan">
                          {latest ? `${latest.value} ${metric.unit}` : "—"}
                        </strong>
                      </span>
                      {metric.targetValue !== undefined && (
                        <span>
                          Target:{" "}
                          <strong className="text-brand-purple">
                            {metric.targetValue} {metric.unit}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {delta !== null && mEntries.length >= 2 && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          (metric.direction === "higher_better" ? delta >= 0 : delta <= 0)
                            ? "bg-status-success/15 text-status-success"
                            : "bg-status-warning/15 text-status-warning"
                        }`}
                      >
                        {delta > 0 ? `+${delta}` : delta} {metric.unit}
                      </span>
                    )}
                    <button
                      onClick={() => onDeleteMetric(metric.id)}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-status-danger/15 hover:text-status-danger"
                      title="Delete metric"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Dark Trend Chart */}
                <div className="mt-4 h-44">
                  {chartData.length >= 2 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={chartData}
                        margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#2A2945" vertical={false} />
                        <XAxis
                          dataKey="date"
                          tick={{ fill: "#8D8DAA", fontSize: 10 }}
                          axisLine={{ stroke: "#2A2945" }}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: "#8D8DAA", fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip content={<DarkChartTooltip />} />
                        <Line
                          type="monotone"
                          dataKey="value"
                          name={`${metric.name} (${metric.unit})`}
                          stroke="#20C4E8"
                          strokeWidth={2.5}
                          dot={{ fill: "#168BFF", stroke: "#11111F", strokeWidth: 2, r: 4 }}
                          activeDot={{ r: 6, fill: "#20C4E8" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-navy-600 bg-navy-800/60 px-4 text-center text-xs text-ink-muted">
                      Record at least 2 timestamped entries to render the trend line.
                    </div>
                  )}
                </div>

                {/* Log Entry */}
                {loggingMetricId === metric.id ? (
                  <form
                    onSubmit={(e) => handleLogEntry(e, metric.id)}
                    className="mt-4 grid gap-2 rounded-xl border border-brand-cyan/35 bg-navy-800 p-3 sm:grid-cols-3"
                  >
                    <input
                      type="number"
                      step="any"
                      required
                      className="input-dark py-1.5 text-xs"
                      placeholder={`Value (${metric.unit || "num"})`}
                      value={entryValue}
                      onChange={(e) => setEntryValue(e.target.value)}
                    />
                    <input
                      type="date"
                      required
                      className="input-dark py-1.5 text-xs"
                      value={entryDate}
                      onChange={(e) => setEntryDate(e.target.value)}
                    />
                    <input
                      type="text"
                      className="input-dark py-1.5 text-xs"
                      placeholder="Note (optional)"
                      value={entryNote}
                      onChange={(e) => setEntryNote(e.target.value)}
                    />
                    <div className="flex justify-end gap-2 sm:col-span-3">
                      <button
                        type="button"
                        onClick={() => setLoggingMetricId(null)}
                        className="text-xs text-ink-secondary"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-primary px-4 py-1.5 text-xs">
                        Save Entry
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => {
                      setLoggingMetricId(metric.id);
                      setEntryDate(getTodayKey());
                    }}
                    className="btn-cyan mt-4 self-start px-4 py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Record Entry
                  </button>
                )}

                {/* Historical Entries */}
                {mEntries.length > 0 && (
                  <div className="mt-4 max-h-48 overflow-y-auto border-t border-navy-600/70 pt-3">
                    <div className="space-y-1.5">
                      {[...mEntries].reverse().map((en) => (
                        <div
                          key={en.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-navy-800 px-3 py-2 text-xs"
                        >
                          {editingEntryId === en.id ? (
                            <div className="flex flex-1 flex-wrap items-center gap-2">
                              <input
                                type="number"
                                step="any"
                                className="input-dark w-20 py-1 text-xs"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                              />
                              <input
                                type="date"
                                className="input-dark w-32 py-1 text-xs"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                              />
                              <input
                                type="text"
                                className="input-dark flex-1 py-1 text-xs"
                                value={editNote}
                                onChange={(e) => setEditNote(e.target.value)}
                              />
                              <button
                                onClick={() => saveEdit(en.id)}
                                className="rounded-lg bg-brand-blue px-3 py-1 text-[11px] font-medium text-white"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingEntryId(null)}
                                className="text-[11px] text-ink-secondary"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="min-w-0">
                                <span className="font-semibold text-ink-primary">
                                  {en.value} {metric.unit}
                                </span>
                                <span className="mx-2 text-navy-500">•</span>
                                <span className="text-ink-secondary">
                                  {en.recordedAt.slice(0, 10)}
                                </span>
                                {en.note && (
                                  <span className="ml-2 text-ink-muted">{en.note}</span>
                                )}
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  onClick={() => startEdit(en)}
                                  className="p-1 text-ink-muted hover:text-brand-cyan"
                                  title="Edit entry"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={() => onDeleteEntry(en.id)}
                                  className="p-1 text-ink-muted hover:text-status-danger"
                                  title="Delete entry"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
