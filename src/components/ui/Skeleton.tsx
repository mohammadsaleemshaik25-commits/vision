"use client";

export function SkeletonCard({ className = "h-32" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-2xl border border-navy-600/60 bg-gradient-to-r from-navy-750 via-navy-700 to-navy-750 ${className}`}
    />
  );
}

export function EmptyDataState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-600 bg-navy-800/60 px-6 py-11 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-cyan/10 text-brand-cyan ring-1 ring-brand-cyan/25">
        {icon}
      </div>
      <h4 className="font-display text-base font-semibold text-ink-primary">{title}</h4>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-secondary">
        {description}
      </p>
      {actionLabel && onAction && (
        <button onClick={onAction} className="btn-cyan mt-4 text-xs">
          {actionLabel}
        </button>
      )}
    </div>
  );
}
