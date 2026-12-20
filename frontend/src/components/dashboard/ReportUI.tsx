import { ReactNode } from 'react';
import { ArrowRight, LucideIcon, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMoney } from './overview';

export const ReportLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link className="text-action" to={to}>
    {children}
    <ArrowRight size={16} aria-hidden />
  </Link>
);
export const Dot = ({ color }: { color: string }) => (
  <span
    aria-hidden
    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
    style={{ background: color }}
  />
);

export const ReportState = ({
  failed,
  retry,
  empty = false,
}: {
  failed: boolean;
  retry: () => void;
  empty?: boolean;
}) => {
  if (failed)
    return (
      <div role="alert" className="panel text-center">
        Couldn’t load your data.{' '}
        <button className="text-action" onClick={retry}>
          Try again
        </button>
      </div>
    );
  if (empty)
    return (
      <div className="panel grid justify-items-center gap-2 py-14 text-center">
        <Upload size={24} />
        <h2>Start with a bank export</h2>
        <p className="muted">Use Upload to import an ING or KBC CSV with EUR transactions.</p>
      </div>
    );
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">Loading…</span>
      <div className="h-28 animate-pulse rounded-xl bg-[var(--band)]" />
      <div className="h-80 animate-pulse rounded-xl bg-[var(--band)]" />
    </div>
  );
};

interface StatProps {
  label: string;
  amount: number;
  note: string;
  icon: LucideIcon;
  color: string;
  values?: number[];
  badge?: string;
}
export const Stat = ({ label, amount, note, icon: Icon, color, values = [], badge }: StatProps) => {
  const money = useMoney();
  const low = Math.min(...values),
    range = Math.max(...values) - low;
  const points = values.map((v, i) => [
    (i * 100) / Math.max(1, values.length - 1),
    range ? 29 - (25 * (v - low)) / range : 16,
  ]);
  const path = points
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = points[i - 1],
        mid = (px + x) / 2;
      return `C${mid} ${py} ${mid} ${y} ${x} ${y}`;
    })
    .join(' ');
  return (
    <div className="panel stat">
      <div className="stat-heading">
        <span className="flex items-center gap-2 muted font-semibold">
          <Icon size={17} color={color} aria-hidden />
          {label}
        </span>
        {(badge || values.length > 1) && (
          <span className="stat-badge">{badge || (
            values[values.length - 1] > values[0] ? 'Higher than first month'
              : values[values.length - 1] < values[0] ? 'Lower than first month' : 'Same as first month'
          )}</span>
        )}
      </div>
      <div className="flex items-center justify-between gap-2">
        <strong>{money(amount)}</strong>
        {points.length > 1 && (
          <svg aria-hidden className="stat-trend" viewBox="0 0 100 33" preserveAspectRatio="none">
            <path d={path} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
      </div>
      <small>{note}</small>
    </div>
  );
};
