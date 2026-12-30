import type { StopStatus } from "@/data/dispatch";
import { stopStatusMeta } from "@/lib/metrics";

export function StatusPill({ status, compact = false }: { status: StopStatus; compact?: boolean }) {
  const meta = stopStatusMeta[status];
  return (
    <span className={`pill pill--${meta.tone} ${compact ? "pill--sm" : ""}`}>
      <span className="pill__dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function RouteStatusPill({ status }: { status: "in_progress" | "exception" | "completed" }) {
  const map = {
    in_progress: { label: "In progress", tone: "transit" },
    exception: { label: "Exception", tone: "failed" },
    completed: { label: "Complete", tone: "delivered" },
  } as const;
  const meta = map[status];
  return (
    <span className={`pill pill--${meta.tone}`}>
      <span className="pill__dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function Progress({
  value,
  total,
  tone = "cobalt",
  label,
}: {
  value: number;
  total: number;
  tone?: "cobalt" | "orange" | "green";
  label: string;
}) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div
      className={`progress progress--${tone}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      aria-label={label}
    >
      <span className="progress__fill" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function Stat({
  label,
  value,
  unit,
  hint,
  tone = "default",
}: {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  tone?: "default" | "warn" | "good" | "accent";
}) {
  return (
    <div className={`stat stat--${tone}`}>
      <span className="stat__label">{label}</span>
      <span className="stat__value">
        {value}
        {unit ? <span className="stat__unit">{unit}</span> : null}
      </span>
      {hint ? <span className="stat__hint">{hint}</span> : null}
    </div>
  );
}
