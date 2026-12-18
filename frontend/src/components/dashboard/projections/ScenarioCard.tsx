import React from 'react';
import { ArrowRight, Trash2, RefreshCw } from 'lucide-react';
import { ProjectionScenario } from '../../../types/projections';

interface ScenarioCardProps {
  scenario: ProjectionScenario;
  busy: boolean;
  isCalculating: boolean;
  isRecomputing: boolean;
  onCalculate: () => void;
  onView?: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onRecompute: () => void;
}

export const ScenarioCard: React.FC<ScenarioCardProps> = ({
  scenario,
  busy,
  isCalculating,
  isRecomputing,
  onCalculate,
  onView,
  onEdit,
  onDelete,
  onRecompute,
}) => {
  const rates = [
    ['income_growth_rate', 'Income growth'],
    ['investment_return_rate', 'Investment return'],
    ['inflation_rate', 'Inflation'],
  ]
    .map(([key, label]) => {
      const value = scenario.parameters?.find((p) => p.param_name === key)?.param_value;
      return value == null ? null : label + ' ' + Number((value * 100).toFixed(2)) + '%';
    })
    .filter(Boolean);
  return (
    <article className="panel flex flex-wrap items-center justify-between gap-3 min-w-0">
      <div className="flex-1 min-w-[210px]">
        <h3 className="font-semibold break-words">
          {scenario.name}
          {scenario.is_default && <small className="ml-3 font-normal">Default</small>}
        </h3>
        <p className="muted text-sm mt-1">{rates.join(' · ')}</p>
        <details className="text-xs muted mt-2">
          <summary className="cursor-pointer">Details</summary>
          <p className="my-2">Created {new Date(scenario.created_at).toLocaleDateString()}</p>
          <p className="break-words">{scenario.description}</p>
          {scenario.is_base_scenario && (
            <button type="button" disabled={busy} onClick={onRecompute} className="text-action gap-2">
              <RefreshCw size={15} />
              {isRecomputing ? 'Refreshing…' : 'Refresh assumptions from transactions'}
            </button>
          )}
        </details>
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        {onView && (
          <button type="button" disabled={busy} onClick={onView} className="text-action">
            View forecast <ArrowRight size={16} aria-hidden />
          </button>
        )}
        <button type="button" disabled={busy} onClick={onCalculate} className="field">
          {isCalculating ? 'Calculating…' : 'Calculate'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onEdit}
          aria-label={`Edit ${scenario.name}`}
          className="field"
        >
          Edit assumptions
        </button>
        <button
          type="button"
          disabled={busy || scenario.is_default}
          onClick={onDelete}
          aria-label={`Delete ${scenario.name}`}
          title={scenario.is_default ? 'Default scenarios cannot be deleted' : undefined}
          className="min-h-11 min-w-11 p-2 flex items-center justify-center rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
