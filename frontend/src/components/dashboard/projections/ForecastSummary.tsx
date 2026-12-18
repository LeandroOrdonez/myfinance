import { format, parseISO } from 'date-fns';

interface Props {
  values: { netWorth?: number; savings?: number; investments?: number; income?: number; expenses?: number };
  metric: string;
  month: string;
  formatCurrency: (value: number | undefined) => string;
}

export const ForecastSummary = ({ values, metric, month, formatCurrency }: Props) => {
  const entries: [string, number | undefined][] =
    metric === 'income-expenses'
      ? [
          ['Income', values.income],
          ['Expenses', values.expenses],
        ]
      : metric === 'savings'
        ? [['Monthly savings', values.savings]]
        : metric === 'investments'
          ? [['Monthly investments', values.investments]]
          : [['Net worth', values.netWorth]];
  return (
    <dl className="flex flex-wrap gap-6" aria-label="Forecast summary">
      {entries.map(([label, value]) => (
        <div key={label}>
          <dt className="muted text-sm">
            {label} · {format(parseISO(month), 'MMM yyyy')}
          </dt>
          <dd className="font-semibold text-2xl sm:text-3xl tracking-tight">{formatCurrency(value)}</dd>
        </div>
      ))}
    </dl>
  );
};
