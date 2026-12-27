"use client";

import { ArrowRight, CheckCircle2, Camera, Compass, Sparkles, ShieldCheck } from "lucide-react";
import { IMAGE_QUALITY_RULES } from "@/lib/constants";

interface LandingViewProps {
  onStartStudio: () => void;
  onOpenDashboard: () => void;
  hasExistingGoals: boolean;
  sampleImages: {
    fitness: string;
    personalDev: string;
    career: string;
    travel: string;
  };
}

const SEQUENCE = [
  "Select Goals",
  "Guided Questions",
  "Save Answers",
  "Create Detailed Prompt",
  "Review & Edit Prompt",
  "Generate One Image",
  "Review & Save",
  "Continue to Next Goal",
  "Build Vision Board",
];

export function LandingView({
  onStartStudio,
  onOpenDashboard,
  hasExistingGoals,
  sampleImages,
}: LandingViewProps) {
  return (
    <div className="space-y-20 pb-16 pt-8 animate-fade-in">
      {/* Top Minimal Brand Strip */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-cyan text-white shadow-glowCyan">
            <Sparkles className="h-4 w-4" strokeWidth={2} />
          </span>
          <div className="leading-none">
            <div className="font-display text-base font-bold text-ink-primary">
              My Vision <span className="text-brand-cyan">2027</span>
            </div>
            <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-ink-secondary">
              Growth Command
            </div>
          </div>
        </div>

        <button onClick={onOpenDashboard} className="btn-secondary text-xs">
          Open Dashboard
        </button>
      </div>

      {/* Hero Section */}
      <section className="grid items-center gap-12 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-6 animate-slide-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/35 bg-brand-cyan/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
            <Sparkles className="h-3.5 w-3.5" />
            Personal Growth & AI Vision Platform
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink-primary sm:text-5xl lg:text-6xl">
              Architect your{" "}
              <span className="bg-gradient-to-r from-brand-blue via-brand-cyan to-brand-purple bg-clip-text text-transparent">
                2027
              </span>{" "}
              with data and clarity.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-ink-secondary">
              A modern dark command center uniting measurable goal analytics, daily habit tracking, reflective journaling, and one-at-a-time photorealistic AI vision boards.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button onClick={onStartStudio} className="btn-primary px-7 py-3 text-sm">
              {hasExistingGoals ? "Continue Vision Studio" : "Begin My Vision 2027"}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={onOpenDashboard} className="btn-secondary px-6 py-3 text-sm">
              {hasExistingGoals ? "Open Command Center" : "Explore Command Center"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-navy-600/80 pt-5 text-xs text-ink-secondary">
            <span className="flex items-center gap-1.5">
              <Camera className="h-3.5 w-3.5 text-brand-cyan" />
              35mm Photorealism
            </span>
            <span className="flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-brand-blue" />
              Real Statistical Tracking
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand-purple" />
              Consistent Identity Lock
            </span>
          </div>
        </div>

        {/* Dark Preview Collage */}
        <div className="grid grid-cols-12 gap-4 lg:col-span-6">
          <div className="col-span-7 space-y-4">
            <div className="dark-card overflow-hidden p-2.5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-navy-900">
                <img
                  src={sampleImages.personalDev}
                  alt="Personal development — calm morning journaling"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between px-2 pb-1 pt-2.5">
                <span className="font-display text-sm font-semibold text-ink-primary">
                  Personal Development
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-cyan">
                  Dec 2027
                </span>
              </div>
            </div>

            <div className="dark-card border-brand-blue/35 p-5">
              <p className="text-sm leading-relaxed text-ink-primary">
                “Grounded goals backed by real daily measurements, interactive charts, and believable future visuals.”
              </p>
              <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-cyan">
                <span className="h-px w-6 bg-brand-cyan" />
                Zero Fabricated Metrics
              </div>
            </div>
          </div>

          <div className="col-span-5 space-y-4 pt-8">
            <div className="dark-card overflow-hidden p-2.5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-navy-900">
                <img
                  src={sampleImages.fitness}
                  alt="Fitness and physical transformation"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="px-2 pb-1 pt-2.5">
                <span className="font-display text-sm font-semibold text-ink-primary">
                  Strength & Energy
                </span>
                <p className="text-[10px] text-ink-secondary">Consistent routine</p>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-cyan/40 bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 p-5 shadow-glowBlue">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
                Studio Workflow
              </div>
              <div className="mt-1.5 font-display text-3xl font-bold text-ink-primary">
                1 : 1
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                Every vision frame is guided, reviewed, and generated individually.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="accent-hairline" />

      {/* Sequence */}
      <section className="space-y-6">
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Sequential AI Vision Workflow
          </span>
          <h2 className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">
            From intention to measurable execution
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SEQUENCE.map((step, i) => (
            <div key={step} className="dark-card flex items-center gap-3.5 px-4 py-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue/15 font-display text-xs font-bold text-brand-cyan ring-1 ring-brand-blue/30">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-sm font-medium text-ink-primary">{step}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Quality Standards */}
      <section className="dark-card p-7 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-purple">
              Built-in Art Direction
            </span>
            <h2 className="font-display text-2xl font-bold text-ink-primary sm:text-3xl">
              Seven rules protecting realism and emotional authenticity
            </h2>
            <button onClick={onStartStudio} className="btn-primary">
              Select Your 2027 Goals
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7">
            {IMAGE_QUALITY_RULES.map((rule) => (
              <div key={rule} className="dark-subcard flex items-start gap-2.5 p-3.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />
                <span className="text-xs leading-relaxed text-ink-secondary">{rule}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
