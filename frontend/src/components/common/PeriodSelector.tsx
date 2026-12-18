import React from 'react';

interface PeriodSelectorProps {
  selectedPeriod: string;
  onChange: (period: string) => void;
  ariaLabel?: string;
  compact?: boolean;
}

const PeriodSelector: React.FC<PeriodSelectorProps> = ({ selectedPeriod, onChange, compact, ariaLabel = 'Time period' }) => {
  const periods = [
    { id: '3m', label: '3M' },
    { id: '6m', label: '6M' },
    { id: 'ytd', label: 'YTD' },
    { id: '1y', label: '1Y' },
    { id: '2y', label: '2Y' },
    { id: 'all', label: 'All' }
  ];

  return (
    <div className={compact ? 'switcher' : "flex border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden"} role="group" aria-label={ariaLabel}>
      {periods.map(period => (
        <button
          key={period.id}
          type="button"
          aria-pressed={selectedPeriod === period.id}
          className={compact ? undefined : `px-3 py-2 text-xs font-medium ${
            selectedPeriod === period.id
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
              : 'bg-white text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
          onClick={() => onChange(period.id)}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
};

export default PeriodSelector;
