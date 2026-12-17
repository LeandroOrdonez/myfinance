import React from 'react';

interface ValueModeControlProps {
  showReal: boolean;
  onChange: (showReal: boolean) => void;
  available: boolean;
  inflationRate?: number | null;
  firstForecastMonth?: string;
}

export const ValueModeControl: React.FC<ValueModeControlProps> = ({
  showReal,
  onChange,
  available,
  inflationRate,
  firstForecastMonth,
}) => (
  <div className="space-y-2">
    <div role="group" aria-label="Forecast value basis" className="switcher">
      {[
        { real: false, label: 'Future euros' },
        { real: true, label: 'Inflation-adjusted euros' },
      ].map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={showReal === option.real}
          disabled={option.real && !available}
          onClick={() => onChange(option.real)}
          className="disabled:opacity-50"
        >
          {option.label}
        </button>
      ))}
    </div>
    <p className={showReal || !available ? 'muted text-xs max-w-sm' : 'sr-only'}>
      {showReal
        ? `Purchasing power at ${firstForecastMonth ? new Date(Number(firstForecastMonth.slice(0, 4)), Number(firstForecastMonth.slice(5, 7)) - 2, 1).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'the forecast baseline'}.`
        : 'Future euros before inflation.'}
      {inflationRate != null && ` Inflation assumption: ${(inflationRate * 100).toFixed(1)}% per year.`}
      {!available && ' Recalculate for inflation-adjusted values.'}
    </p>
  </div>
);
