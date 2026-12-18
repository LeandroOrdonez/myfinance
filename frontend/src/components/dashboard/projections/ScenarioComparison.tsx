import React from 'react';
import { ProjectionScenario } from '../../../types/projections';
import { useScenarioComparison } from '../../../hooks/useScenarioComparison';
import { ComparisonChart, seriesColor } from './charts/ComparisonChart';
import { ForecastStatus } from './ForecastStatus';

interface ScenarioComparisonProps {
  months: number;
  scenarios: ProjectionScenario[];
  selectedScenarioIds: number[];
  onScenarioToggle: (scenarioId: number) => void;
  isLoading: boolean;
  refreshVersion?: number;
  onCalculated?: () => void;
}

const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({
  months,
  scenarios,
  selectedScenarioIds,
  onScenarioToggle,
  isLoading: isLoadingScenarios,
  refreshVersion = 0,
  onCalculated,
}) => {
  // Use the custom hook for managing scenario comparisons
  const {
    comparisonData,
    isCalculating,
    isLoading: isLoadingComparison,
    error,
    calculateAll: handleCalculateAll,
    refreshData,
  } = useScenarioComparison(selectedScenarioIds, refreshVersion);
  const visible = comparisonData && { ...comparisonData, dates: comparisonData.dates.slice(0, months) };
  const calculate = async () => {
    if (await handleCalculateAll(Math.max(120, months, comparisonData?.dates.length ?? 0))) onCalculated?.();
  };

  return (
    <div className="space-y-4 min-w-0" aria-busy={isLoadingComparison || isCalculating}>
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <fieldset disabled={isLoadingScenarios || isCalculating} className="min-w-0">
          <legend className="sr-only">Scenarios to compare</legend>
          <div className="flex flex-wrap gap-2">
            {isLoadingScenarios ? (
              <p role="status">Loading scenarios…</p>
            ) : !scenarios.length ? (
              <p className="text-gray-600 dark:text-gray-400">No scenarios available</p>
            ) : (
              scenarios.map((scenario) => (
                <button
                  type="button"
                  className="field flex items-center gap-2 break-all aria-pressed:bg-[var(--band)] aria-pressed:border-[var(--action)]"
                  key={scenario.id}
                  aria-pressed={selectedScenarioIds.includes(scenario.id)}
                  onClick={() => onScenarioToggle(scenario.id)}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{
                      background: selectedScenarioIds.includes(scenario.id)
                        ? seriesColor(selectedScenarioIds.indexOf(scenario.id))
                        : 'var(--color-border)',
                    }}
                  />
                  {scenario.name}
                </button>
              ))
            )}
          </div>
        </fieldset>
        <button
          type="button"
          onClick={calculate}
          disabled={!selectedScenarioIds.length || isCalculating || isLoadingScenarios || isLoadingComparison}
          className="primary shrink-0"
        >
          {isCalculating
            ? 'Calculating selected forecasts…'
            : visible
              ? 'Recalculate selected forecasts'
              : 'Calculate selected forecasts'}
        </button>
      </div>
      {error && (
        <div
          role="alert"
          className="p-4 rounded-md bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200 space-y-2"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={refreshData}
            disabled={isLoadingComparison || isCalculating}
            className="min-h-11 underline underline-offset-4 disabled:opacity-50"
          >
            Retry loading comparison
          </button>
        </div>
      )}
      {isLoadingComparison || isLoadingScenarios ? (
        <div
          role="status"
          className="h-64 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center"
        >
          Loading comparison…
        </div>
      ) : !visible?.dates.length || !selectedScenarioIds.length ? (
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 space-y-2">
          <h2 className="text-lg font-semibold">
            {error ? 'Comparison unavailable' : 'Compare possible outcomes'}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {selectedScenarioIds.length
              ? 'Calculate the selected forecasts to compare them using their current assumptions.'
              : 'Select two or more scenarios to see how different assumptions affect the forecast.'}
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-y-1 gap-x-4">
            {visible.scenario_names.map((name) => (
              <ForecastStatus key={name} label={name} provenance={visible.provenance?.[name]} />
            ))}
          </div>
          <ComparisonChart data={visible} months={months} />
          <p className="text-sm muted">
            Each estimate uses its own assumptions. Adjusted comparisons need tracked inflation rates and the
            same starting month. Recalculate to align forecasts and fill missing months.
          </p>
        </>
      )}
    </div>
  );
};

export default ScenarioComparison;
