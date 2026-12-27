"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Image as ImageIcon,
  TrendingUp,
  Trophy,
  BookOpen,
} from "lucide-react";
import {
  ActivitySeriesPoint,
  TimelineEvent,
  WeeklyBarPoint,
} from "@/lib/analytics";
import { EmptyDataState } from "@/components/ui/Skeleton";

const COLORS = {
  blue: "#168BFF",
  cyan: "#20C4E8",
  purple: "#7773F5",
  success: "#28C997",
  warning: "#F5B84B",
  danger: "#F16D83",
  grid: "#2A2945",
  axis: "#8D8DAA",
  muted: "#484768",
};

export function DarkChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string; color?: string }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-navy-600 bg-navy-950/95 px-3.5 py-2.5 text-xs text-ink-primary shadow-elevated backdrop-blur-md">
      {label && (
        <div className="mb-1.5 border-b border-navy-600 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-cyan">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-ink-secondary">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || COLORS.cyan }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-ink-primary">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ActivityLineChart({
  data,
  height = 280,
}: {
  data: ActivitySeriesPoint[];
  height?: number;
}) {
  const hasAny = data.some((d) => d.activities > 0);
  if (!hasAny) {
    return (
      <EmptyDataState
        icon={<TrendingUp className="h-5 w-5" />}
        title="No activity recorded in this range"
        description="Log a habit check-in, goal metric, or journal entry to visualize your progress curve."
      />
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="electricCyanFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.cyan} stopOpacity={0.35} />
              <stop offset="55%" stopColor={COLORS.blue} stopOpacity={0.12} />
              <stop offset="98%" stopColor={COLORS.blue} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: COLORS.axis, fontSize: 11 }}
            axisLine={{ stroke: COLORS.grid }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: COLORS.axis, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<DarkChartTooltip />} />
          <Area
            type="monotone"
            dataKey="activities"
            name="Total Actions"
            stroke={COLORS.cyan}
            strokeWidth={2.5}
            fill="url(#electricCyanFill)"
            activeDot={{ r: 5, fill: COLORS.cyan, stroke: "#11111F", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyBarChart({
  data,
  height = 260,
}: {
  data: WeeklyBarPoint[];
  height?: number;
}) {
  const hasAny = data.some((d) => d.completed + d.missed + d.metrics > 0);
  if (!hasAny) {
    return (
      <EmptyDataState
        icon={<BarChart3 className="h-5 w-5" />}
        title="Weekly comparison awaits data"
        description="Track habits or record goal metrics across weeks to compare consistency side by side."
      />
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
          <XAxis
            dataKey="week"
            tick={{ fill: COLORS.axis, fontSize: 11 }}
            axisLine={{ stroke: COLORS.grid }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: COLORS.axis, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<DarkChartTooltip />} cursor={{ fill: "rgba(32,196,232,0.06)" }} />
          <Bar
            dataKey="completed"
            name="Habits Done"
            fill={COLORS.blue}
            radius={[6, 6, 0, 0]}
            maxBarSize={26}
          />
          <Bar
            dataKey="metrics"
            name="Metrics Logged"
            fill={COLORS.cyan}
            radius={[6, 6, 0, 0]}
            maxBarSize={26}
          />
          <Bar
            dataKey="missed"
            name="Missed"
            fill={COLORS.danger}
            radius={[6, 6, 0, 0]}
            maxBarSize={26}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GoalStatusDonut({
  completed,
  inProgress,
  pending,
  height = 220,
}: {
  completed: number;
  inProgress: number;
  pending: number;
  height?: number;
}) {
  const total = completed + inProgress + pending;
  if (total === 0) {
    return (
      <EmptyDataState
        icon={<CheckCircle2 className="h-5 w-5" />}
        title="No goals selected yet"
        description="Add your 2027 goals to view your completion breakdown."
      />
    );
  }

  const slices = [
    { name: "Completed", value: completed, color: COLORS.success },
    { name: "In Progress", value: inProgress, color: COLORS.blue },
    { name: "Pending", value: pending, color: COLORS.purple },
  ].filter((s) => s.value > 0);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="64%"
              outerRadius="86%"
              paddingAngle={4}
              stroke="none"
            >
              {slices.map((s) => (
                <Cell key={s.name} fill={s.color} />
              ))}
            </Pie>
            <Tooltip content={<DarkChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-bold text-ink-primary">{total}</span>
          <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-secondary">
            Goals
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
        {[
          { label: "Completed", count: completed, color: COLORS.success },
          { label: "In Progress", count: inProgress, color: COLORS.blue },
          { label: "Pending", count: pending, color: COLORS.purple },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5 text-ink-secondary">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span>
              {item.label}: <strong className="text-ink-primary">{item.count}</strong>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CategoryRadarChart({
  data,
  height = 260,
}: {
  data: Array<{ category: string; progress: number; fullMark: number }>;
  height?: number;
}) {
  if (data.length < 3) {
    return (
      <EmptyDataState
        icon={<BarChart3 className="h-5 w-5" />}
        title="Add at least 3 categories"
        description="Track goals across three or more life categories to unlock the radar balance chart."
      />
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke={COLORS.grid} />
          <PolarAngleAxis
            dataKey="category"
            tick={{ fill: COLORS.axis, fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: COLORS.muted, fontSize: 9 }}
            axisLine={false}
          />
          <Radar
            name="Progress %"
            dataKey="progress"
            stroke={COLORS.cyan}
            strokeWidth={2}
            fill={COLORS.purple}
            fillOpacity={0.35}
          />
          <Tooltip content={<DarkChartTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ConsistencyHeatmap({
  days,
}: {
  days: Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }>;
}) {
  const levelClass: Record<number, string> = {
    0: "bg-navy-700/70 border-navy-600/60",
    1: "bg-brand-purple/35 border-brand-purple/40",
    2: "bg-brand-blue/50 border-brand-blue/60",
    3: "bg-brand-blue border-brand-cyan/70",
    4: "bg-brand-cyan border-white/40 shadow-glowCyan",
  };

  const totalActive = days.filter((d) => d.count > 0).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
        <span>
          <strong className="text-ink-primary">{totalActive}</strong> active{" "}
          {totalActive === 1 ? "day" : "days"} in the last {days.length} days
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`h-3 w-3 rounded-[4px] border ${levelClass[lvl]}`}
            />
          ))}
          <span className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">More</span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-1.5 sm:grid-cols-[repeat(14,minmax(0,1fr))] md:grid-cols-[repeat(21,minmax(0,1fr))]">
        {days.map((d) => (
          <div
            key={d.date}
            title={`${d.date}: ${d.count} recorded ${
              d.count === 1 ? "activity" : "activities"
            }`}
            className={`aspect-square rounded-[5px] border transition-transform duration-150 hover:scale-125 ${
              levelClass[d.level]
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function ProgressTimeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) {
    return (
      <EmptyDataState
        icon={<Calendar className="h-5 w-5" />}
        title="No milestones recorded yet"
        description="As you save vision images, log metrics, complete habits, or write journal wins, your timeline grows here."
      />
    );
  }

  const iconMap: Record<TimelineEvent["kind"], React.ReactNode> = {
    goal: <CheckCircle2 className="h-3.5 w-3.5 text-status-success" />,
    vision: <ImageIcon className="h-3.5 w-3.5 text-brand-cyan" />,
    metric: <TrendingUp className="h-3.5 w-3.5 text-brand-blue" />,
    achievement: <Trophy className="h-3.5 w-3.5 text-status-warning" />,
    journal: <BookOpen className="h-3.5 w-3.5 text-brand-purple" />,
  };

  return (
    <div className="relative space-y-4 pl-6 before:absolute before:bottom-2 before:left-[9px] before:top-2 before:w-px before:bg-navy-600">
      {events.map((ev) => {
        const dt = new Date(ev.date);
        const label = Number.isNaN(dt.getTime())
          ? ev.date.slice(0, 10)
          : dt.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });

        return (
          <div key={ev.id} className="relative flex items-start justify-between gap-3">
            <span className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-navy-600 bg-navy-800">
              {iconMap[ev.kind]}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-medium text-ink-primary">{ev.title}</div>
              {ev.subtitle && (
                <div className="mt-0.5 text-xs text-ink-secondary">{ev.subtitle}</div>
              )}
            </div>
            <span className="shrink-0 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
