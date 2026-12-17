import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { Home } from './components/dashboard/Home';
import { TransactionList } from './components/TransactionList';
import { TransactionFilters } from './components/TransactionFilters';
import { FinancialOverview } from './components/dashboard/FinancialOverview';
import { FinancialTrends } from './components/dashboard/FinancialTrends';
import { CategoryBreakdown } from './components/dashboard/CategoryBreakdown';
import { MonthlyHeatmap } from './components/dashboard/MonthlyHeatmap';
import FinancialHealth from './components/dashboard/FinancialHealth';
import ProjectionDashboard from './components/dashboard/projections/ProjectionDashboard';
import { AnomalyDashboard } from './components/dashboard/anomalies/AnomalyDashboard';
import { AnomalyList } from './components/dashboard/anomalies/AnomalyList';
import { Budgets } from './components/dashboard/Budgets';
import { UndoButton } from './components/UndoButton';
import { CategoryTimeseriesChart } from './components/dashboard/CategoryTimeseriesChart';
import { ExpenseTypeTimeseriesChart } from './components/dashboard/ExpenseTypeTimeseriesChart';
import { useTransactions } from './hooks/useTransactions';

import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { AuthWrapper } from './components/auth/AuthWrapper';
import { PrivacyProvider } from './contexts/PrivacyContext';
import { ActionHistoryProvider } from './contexts/ActionHistoryContext';
import { CashFlows } from './components/dashboard/CashFlows';
import { CategoryAverages } from './components/dashboard/CategoryAverages';
import PeriodSelector from './components/common/PeriodSelector';
import { TimePeriod, TransactionType } from './types/transaction';

const PERIOD_TO_SELECTOR: Record<TimePeriod, string> = {
  [TimePeriod.THREE_MONTHS]: '3m',
  [TimePeriod.SIX_MONTHS]: '6m',
  [TimePeriod.YEAR_TO_DATE]: 'ytd',
  [TimePeriod.ONE_YEAR]: '1y',
  [TimePeriod.TWO_YEARS]: '2y',
  [TimePeriod.ALL_TIME]: 'all',
};

const SELECTOR_TO_PERIOD: Record<string, TimePeriod> = {
  '3m': TimePeriod.THREE_MONTHS,
  '6m': TimePeriod.SIX_MONTHS,
  ytd: TimePeriod.YEAR_TO_DATE,
  '1y': TimePeriod.ONE_YEAR,
  '2y': TimePeriod.TWO_YEARS,
  all: TimePeriod.ALL_TIME,
};

// Keep specialized reports available from the overflow menu.
const MoreReports = () => {
  const [period, setPeriod] = useState<TimePeriod>(TimePeriod.ONE_YEAR);
  const [focusedCategory, setFocusedCategory] = useState<string | null>(null);
  const [focusedType, setFocusedType] = useState<TransactionType>(TransactionType.EXPENSE);

  const handleSelectCategory = (category: string, type: TransactionType) => {
    setFocusedCategory(category);
    setFocusedType(type);
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="sticky top-0 z-10 -mx-1 px-1 py-3 -mt-4 bg-[var(--color-bg-primary)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">More reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Trends and breakdowns across your finances
          </p>
        </div>
        <PeriodSelector
          selectedPeriod={PERIOD_TO_SELECTOR[period]}
          onChange={(p) => setPeriod(SELECTOR_TO_PERIOD[p] ?? TimePeriod.ONE_YEAR)}
          ariaLabel="Analysis period"
        />
      </div>
      <FinancialOverview />
      <CashFlows period={period} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <CategoryBreakdown onSelectCategory={handleSelectCategory} />
        <CategoryTimeseriesChart
          key={`${focusedType}-${focusedCategory ?? 'all'}`}
          title="Category Trends Over Time"
          period={period}
          defaultTransactionType={focusedType}
          focusedCategory={focusedCategory}
          onClearFocus={() => setFocusedCategory(null)}
        />
      </div>
      <FinancialTrends period={period} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <ExpenseTypeTimeseriesChart period={period} />
        <MonthlyHeatmap />
      </div>
      <CategoryAverages period={period} />
    </div>
  );
};

const TransactionsView = () => {
  const {
    error,
    loading,
    rows,
    search,
    setSearch,
    filters,
    change,
    clear,
    refresh,
    page,
    sort,
    setSort,
    setPage,
    updateCategory,
    remove,
    canUndo,
    undo,
    currency,
  } = useTransactions();
  return (
    <section className="ledger">
      <div className="page-heading">
        <h1>Transactions</h1>
        {canUndo && <UndoButton onUndo={undo} canUndo={canUndo} />}
      </div>
      <div className="panel">
        <TransactionFilters
          search={search}
          setSearch={setSearch}
          filters={filters}
          change={change}
          clear={clear}
          currency={currency}
        />
        {error && (
          <div role="alert" className="py-4">
            {error}{' '}
            <button className="text-action" onClick={refresh}>
              Refresh
            </button>
          </div>
        )}
        <div aria-busy={loading}>
          {rows ? (
            <TransactionList
              transactions={rows.items}
              totalTransactions={rows.total}
              currentPage={page}
              totalPages={rows.total_pages}
              onPageChange={setPage}
              sortParams={sort}
              onSortChange={setSort}
              onTransactionUpdate={updateCategory}
              onTransactionDelete={remove}
            />
          ) : (
            loading && <p role="status">Loading transactions…</p>
          )}
        </div>
      </div>
    </section>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PrivacyProvider>
          <AuthWrapper>
            <ActionHistoryProvider>
              <BrowserRouter>
                <Routes>
                  <Route element={<MainLayout />}>
                    <Route path="/dashboard" element={<Home />} />
                    <Route path="/analytics" element={<Home analysis />} />
                    <Route path="/transactions" element={<TransactionsView />} />
                    <Route path="/budgets" element={<Budgets />} />
                    <Route path="/projections" element={<ProjectionDashboard />} />
                    <Route path="/reports" element={<MoreReports />} />
                    <Route path="/financial-health" element={<FinancialHealth />} />
                    <Route
                      path="/anomalies"
                      element={
                        <div className="space-y-6">
                          <AnomalyDashboard />
                          <AnomalyList />
                        </div>
                      }
                    />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </ActionHistoryProvider>
          </AuthWrapper>
        </PrivacyProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
