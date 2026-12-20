import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
import { TransactionType } from './types/transaction';

import { useReportPeriod } from './hooks/useReportPeriod';

// Keep specialized reports available from the overflow menu.
const MoreReports = () => {
  const { period, id, selectPeriod } = useReportPeriod();
  const [focusedCategory, setFocusedCategory] = useState<string | null>(null);
  const [focusedType, setFocusedType] = useState<TransactionType>(TransactionType.EXPENSE);

  const handleSelectCategory = (category: string, type: TransactionType) => {
    setFocusedCategory(category);
    setFocusedType(type);
  };

  return (
    <div className="space-y-6 mt-4">
      <div className="page-heading -mx-1 -mt-4 !py-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">More reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Trends and breakdowns across your finances
          </p>
        </div>
        <PeriodSelector
          compact
          selectedPeriod={id}
          onChange={selectPeriod}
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

const NotFound = () => {
  const { search } = useLocation();
  return <Navigate to={'/dashboard' + search} replace />;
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
        <div>
          <h1>Transactions</h1>
          <p className="muted text-sm mt-1.5">Review your records and keep your categories in order.</p>
        </div>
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
                    <Route path="*" element={<NotFound />} />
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
