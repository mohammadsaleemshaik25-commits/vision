"use client";

import { useState } from "react";
import { Download, Images, Sparkles, X, Calendar } from "lucide-react";
import { formatDeadlineHuman } from "@/lib/prompt-builder";
import { GoalRecord, VisionImageRecord } from "@/types/vision";

interface GalleryViewProps {
  goals: GoalRecord[];
  onStartStudio: () => void;
}

interface GalleryItem {
  goal: GoalRecord;
  image: VisionImageRecord;
}

export function GalleryView({ goals, onStartStudio }: GalleryViewProps) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const items: GalleryItem[] = [];
  goals.forEach((goal) => {
    const activeImg =
      goal.images.find((i) => i.id === goal.activeImageId) ??
      goal.images[goal.images.length - 1];
    if (activeImg) {
      items.push({ goal, image: activeImg });
    }
  });

  function handleDownload(item: GalleryItem) {
    const link = document.createElement("a");
    link.href = item.image.imageUrl;
    link.download = `my-vision-2027-${item.goal.slug}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6 pb-16 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            Vision Board Collection
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-primary">
            Vision Gallery
          </h1>
          <p className="mt-1 max-w-xl text-sm text-ink-secondary">
            Every generated vision image gathered together. Click any card to inspect its target date, emotional tone, and prompt.
          </p>
        </div>

        <button onClick={onStartStudio} className="btn-primary self-start md:self-auto">
          <Sparkles className="h-4 w-4" />
          Add Another Vision
        </button>
      </div>

      {items.length === 0 ? (
        <div className="dark-card flex flex-col items-center justify-center px-6 py-20 text-center">
          <Images className="h-10 w-10 text-brand-cyan" strokeWidth={1.6} />
          <h3 className="mt-4 font-display text-xl font-semibold text-ink-primary">
            Your vision gallery is empty
          </h3>
          <p className="mt-2 max-w-md text-xs text-ink-secondary">
            Generate your first realistic vision image inside AI Vision Studio to start building your gallery.
          </p>
          <button onClick={onStartStudio} className="btn-primary mt-6">
            Open AI Vision Studio
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.image.id}
              type="button"
              onClick={() => setSelected(item)}
              className="group overflow-hidden rounded-2xl border border-navy-600 bg-navy-750 p-2.5 text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-cyan/55 hover:shadow-glowCyan"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-navy-900">
                <img
                  src={item.image.imageUrl}
                  alt={item.goal.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="px-2 pb-1.5 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-display text-sm font-semibold text-ink-primary">
                    {item.goal.title}
                  </h3>
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-cyan">
                    {formatDeadlineHuman(item.goal.answers.deadline)}
                  </span>
                </div>
                {item.goal.answers.emotions && (
                  <p className="mt-1 truncate text-xs text-ink-secondary">
                    {item.goal.answers.emotions}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-fade-in"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative grid max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-navy-600 bg-navy-750 shadow-elevated lg:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 z-10 rounded-lg bg-navy-950/85 p-2 text-ink-primary transition-colors hover:bg-navy-800"
              aria-label="Close lightbox"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="bg-navy-950 lg:col-span-7">
              <img
                src={selected.image.imageUrl}
                alt={selected.goal.title}
                className="h-full max-h-[75vh] w-full object-contain lg:object-cover"
              />
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-cyan">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDeadlineHuman(selected.goal.answers.deadline)}
                </div>
                <h2 className="font-display text-2xl font-bold leading-tight text-ink-primary">
                  {selected.goal.title}
                </h2>
                {selected.goal.answers.achievement && (
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      Intention
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                      {selected.goal.answers.achievement}
                    </p>
                  </div>
                )}
                {selected.goal.answers.emotions && (
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      Emotional Tone
                    </div>
                    <p className="mt-1 text-sm text-brand-cyan">
                      {selected.goal.answers.emotions}
                    </p>
                  </div>
                )}
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Saved Prompt
                  </div>
                  <p className="mt-1 max-h-40 overflow-y-auto rounded-xl border border-navy-600 bg-navy-800 p-3 text-xs leading-relaxed text-ink-secondary">
                    {selected.image.prompt}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleDownload(selected)}
                className="btn-primary w-full"
              >
                <Download className="h-4 w-4" />
                Download Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
