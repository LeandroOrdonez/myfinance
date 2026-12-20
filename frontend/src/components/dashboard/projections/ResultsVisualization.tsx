import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ProjectionScenario } from '../../../types/projections';
import { useProjectionResults } from '../../../hooks/useProjectionResults';
import NetWorthChart from './charts/NetWorthChart';
import IncomeExpensesChart from './charts/IncomeExpensesChart';
import SavingsGrowthChart from './charts/SavingsGrowthChart';
import InvestmentGrowthChart from './charts/InvestmentGrowthChart';

import { ValueModeControl } from './ValueModeControl';
import { ForecastStatus } from './ForecastStatus';
import { ForecastAssumptions } from './ForecastAssumptions';
import { ForecastSummary } from './ForecastSummary';

interface ResultsVisualizationProps {
  months: number;
  scenarios: ProjectionScenario[];
  selectedScenarioId: number | null;
  onScenarioSelect: (scenarioId: number) => void;
  isLoading: boolean;
  onEdit?: (scenario: ProjectionScenario) => void;
  onManage?: () => void;
  refreshVersion?: number;
  onCalculated?: (scenarioId: number) => void;
}

const ResultsVisualization: React.FC<ResultsVisualizationProps> = ({
  months,
  scenarios,
  selectedScenarioId,
  onScenarioSelect,
  isLoading: isLoadingScenarios,
  onEdit,
  onManage,
  refreshVersion = 0,
  onCalculated,
}) => {
  const [activeTab, setActiveTab] = useState('net-worth');
  const [showReal, setShowReal] = useState(false);

  // Use the custom hook for managing projection results
  const {
    projectionData,
    isCalculating,
    isLoading: isLoadingResults,
    error,
    calculateResults: handleCalculateProjection,
    formatCurrency,
    getSummaryData,
    refreshData,
  } = useProjectionResults(selectedScenarioId, showReal, refreshVersion);

  // Simple toast notification function for displaying errors
  const showToast = () =>
    error && (
      <div
        role="alert"
        className="rounded-md bg-red-50 dark:bg-red-900/30 p-4 text-red-800 dark:text-red-200 space-y-2"
      >
        <p>{error}</p>
        {projectionData && <p className="text-sm">Showing previous results, not a refreshed forecast.</p>}
        <button
          type="button"
          onClick={refreshData}
          disabled={isLoadingResults || isCalculating}
          className="min-h-11 underline underline-offset-4 font-medium disabled:opacity-50"
        >
          Retry loading forecast
        </button>
      </div>
    );

  // Handle scenario selection
  const handleScenarioChange = (value: string) => {
    onScenarioSelect(Number(value));
  };

  // Get selected scenario name
  const getSelectedScenarioName = () =>
    scenarios.find((s) => s.id === selectedScenarioId)?.name ?? 'No scenario selected';
  const selectedScenario = scenarios.find((s) => s.id === selectedScenarioId);
  const hasRealData = Boolean(
    projectionData?.dates.length &&
      [
        projectionData.real_projected_net_worth,
        projectionData.real_projected_income,
        projectionData.real_projected_expenses,
        projectionData.real_projected_savings,
        projectionData.real_projected_investments,
      ].every((series) => series?.length === projectionData.dates.length)
  );
  const useReal = showReal && hasRealData;
  const visible = projectionData && { ...projectionData, dates: projectionData.dates.slice(0, months) };
  const calculate = async () => {
    if (
      selectedScenarioId &&
      (await handleCalculateProjection(Math.max(months, 120, projectionData?.dates.length ?? 0)))
    )
      onCalculated?.(selectedScenarioId);
  };

  return (
    <div className="space-y-3 min-w-0" aria-busy={isLoadingResults || isCalculating}>
      <div className="panel flex items-end gap-4 justify-between flex-wrap">
        <div className="flex gap-2 flex-wrap items-start max-w-full">
          <label className="filter-control">
            Scenario
          <select
            aria-label="Scenario"
            value={selectedScenarioId ?? ''}
            onChange={(e) => handleScenarioChange(e.target.value)}
            disabled={isLoadingScenarios || isCalculating || !scenarios.length}
            className="field max-w-full"
          >
            <option value="" disabled>
              Select a scenario
            </option>
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          </label>
          {visible?.dates.length ? (
            <ValueModeControl
              showReal={useReal}
              onChange={setShowReal}
              available={hasRealData}
              inflationRate={visible.inflation_rate}
              firstForecastMonth={visible.dates[0]}
            />
          ) : null}
        </div>
        <button
          type="button"
          className="primary"
          onClick={calculate}
          disabled={!selectedScenarioId || isLoadingScenarios || isCalculating || isLoadingResults}
        >
          {isCalculating ? 'Calculating…' : 'Calculate forecast'}
        </button>
      </div>
      {showToast()}
      {isLoadingScenarios || isLoadingResults ? (
        <div
          role="status"
          className="h-64 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300"
        >
          Loading forecast…
        </div>
      ) : !visible?.dates.length ? (
        <div className="panel space-y-2">
          <h2 className="text-lg font-semibold">
            {error ? 'Forecast unavailable' : 'Your forecast starts here'}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {scenarios.length
              ? 'Calculate a forecast using this scenario’s assumptions to see your possible financial trajectory.'
              : 'Create a scenario to start exploring your financial future.'}
          </p>
          {!scenarios.length && onManage && (
            <button
              type="button"
              onClick={onManage}
              className="min-h-11 text-blue-700 dark:text-blue-300 underline underline-offset-4"
            >
              Manage scenarios
            </button>
          )}
        </div>
      ) : (
        <>
          <ForecastStatus provenance={visible.provenance} />
          {visible.dates.length < months && (
            <p className="text-sm" role="status">
              Only {visible.dates.length} months are available. Calculate the forecast to see {months / 12}{' '}
              years.
            </p>
          )}
          <section className="panel space-y-4" aria-label={getSelectedScenarioName() + ' forecast'}>
            <div className="flex flex-wrap gap-3 items-start justify-between">
              <ForecastSummary
                values={getSummaryData(visible.dates.length, useReal)}
                month={visible.dates[visible.dates.length - 1]}
                metric={activeTab}
                formatCurrency={formatCurrency}
              />
              <select
                aria-label="Forecast metric"
                className="field"
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value)}
              >
                <option value="net-worth">Net worth</option>
                <option value="income-expenses">Income &amp; expenses</option>
                <option value="savings">Monthly savings</option>
                <option value="investments">Monthly investments</option>
              </select>
            </div>
            {activeTab === 'net-worth' && <NetWorthChart data={visible} showReal={useReal} />}
            {activeTab === 'income-expenses' && <IncomeExpensesChart data={visible} showReal={useReal} />}
            {activeTab === 'savings' && <SavingsGrowthChart data={visible} showReal={useReal} />}
            {activeTab === 'investments' && <InvestmentGrowthChart data={visible} showReal={useReal} />}
          </section>
          <div className="flex items-start gap-2 justify-between border-t border-[var(--color-border)]">
            <div className="flex-1">
              {selectedScenario && (
                <ForecastAssumptions
                  scenario={selectedScenario}
                  provenance={visible.provenance}
                  formatCurrency={formatCurrency}
                />
              )}
            </div>
            {selectedScenario && onEdit && (
              <button
                type="button"
                aria-label="Edit assumptions"
                className="text-action mt-2"
                disabled={isCalculating}
                onClick={() => onEdit(selectedScenario)}
              >
                Edit assumptions <ArrowRight size={16} aria-hidden />
              </button>
            )}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            These estimates depend on your records and assumptions. Investment returns and future spending can
            differ.
          </p>
        </>
      )}
    </div>
  );
};

export default ResultsVisualization;
