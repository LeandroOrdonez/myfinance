import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { addMonths, format, parseISO } from 'date-fns';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Scale, Trash2, Wallet, Plus } from 'lucide-react';
import { usePrivacyMode } from '../../contexts/PrivacyContext';
import { budgetService } from '../../services/budgetService';
import { Budget, BudgetProgress } from '../../types/budget';
import { monthLabel, percent, sum, transactionsLink, useMoney, useOverview } from './overview';
import { ReportLink, ReportState, Stat } from './ReportUI';
import { BudgetFormDialog } from './BudgetFormDialog';

export const Budgets = () => {
  const [through, setThrough] = useState<string>();
  const { report, failed, refresh } = useOverview(through);
  const [items, setItems] = useState<{ budgets: Budget[]; progress: BudgetProgress[] }>();
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState<Budget>();
  const [open, setOpen] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const { privacyMode, togglePrivacyMode } = usePrivacyMode();
  const cash = useMoney();
  const month = through || (report?.last_date ? report.last_date.slice(0, 7) + '-01' : '');
  useEffect(() => {
    let stale = false;
    async function load() {
      setError(false);
      setItems(undefined);
      if (!report) return;
      try {
        const [budgets, progress] = await Promise.all([
          budgetService.getBudgets(),
          budgetService.getProgress(report.last_date ? month : undefined),
        ]);
        if (!stale) setItems({ budgets, progress });
      } catch {
        if (!stale) setError(true);
      }
    }
    load();
    return () => {
      stale = true;
    };
  }, [report, month]);

  const remove = async (item: Budget) => {
    if (!window.confirm('Delete the monthly budget for ' + item.category + '?')) return;
    setDeleteError(false);
    try {
      await budgetService.deleteBudget(item.id);
      refresh();
    } catch {
      setDeleteError(true);
    }
  };
  const move = (step: number) => setThrough(format(addMonths(parseISO(month), step), 'yyyy-MM-dd'));
  if (!items || !report || failed || error) return <ReportState failed={failed || error} retry={refresh} />;
  const { budgets, progress } = items;
  const total = sum(progress.map((row) => row.limit_amount)),
    spent = sum(progress.map((row) => row.spent)),
    remaining = sum([total, -spent]);
  const over = progress.filter((row) => row.remaining < 0).length;
  const categories = budgets.map((b) => b.category);
  const outside = Object.entries(report.months.find((m) => m.month === month)?.expenses ?? {}).filter(
    ([name]) => !categories.includes(name)
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Budgets</h1>
          <p className="muted text-sm mt-1.5">Set your limits. Make room for what matters.</p>
        </div>
        {report.last_date && (
          <div className="switcher items-center">
            <button
              aria-label="Previous month"
              onClick={() => move(-1)}
              disabled={!report.first_date || month.slice(0, 7) <= report.first_date.slice(0, 7)}
            >
              <ChevronLeft size={18} />
            </button>
            <b className="w-24 text-center">{monthLabel(month)}</b>
            <button
              aria-label="Next month"
              onClick={() => move(1)}
              disabled={month.slice(0, 7) >= report.last_date.slice(0, 7)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
      {budgets.length > 0 && (
        <aside className={`finance-insight${over ? ' finance-insight--warning' : ''}`} aria-label="Budget status">
          <Wallet size={28} aria-hidden />
          <div>
            <p className="font-semibold">{over ? `${over} ${over === 1 ? 'category is' : 'categories are'} over budget` : 'Your budgeted categories are within their limits'}</p>
            <p className="muted text-sm mt-1">{monthLabel(month)} · {percent(spent, total)} of your total budget used. Spending outside these categories is listed separately.</p>
          </div>
        </aside>
      )}
      {budgets.length > 0 && (
        <div className="stat-grid">
          <Stat
            label="Budgeted"
            icon={Wallet}
            color="var(--income)"
            amount={total}
            note={budgets.length + (budgets.length === 1 ? ' category' : ' categories')}
          />
          <Stat
            label="Spent"
            icon={ArrowUpRight}
            color="var(--spending)"
            amount={spent}
            note={percent(spent, total) + ' used'}
          />
          <Stat
            label={remaining < 0 ? 'Over budget' : 'Remaining'}
            icon={Scale}
            color={remaining < 0 ? 'var(--shortfall)' : 'var(--savings)'}
            amount={Math.abs(remaining)}
            note={over ? over + ' over limit' : 'Within limits'}
          />
        </div>
      )}
      <section className="panel budget-workspace">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <h2>Budget vs. actual</h2>
          {privacyMode ? (
            <button className="text-action" onClick={togglePrivacyMode}>
              Show amounts to edit
            </button>
          ) : (
            <button
              className="primary"
              onClick={() => {
                setEditing(undefined);
                setOpen(true);
              }}
            >
              <Plus size={17} />
              Add budget
            </button>
          )}
        </div>
        {deleteError && <p role="alert">Couldn’t remove this budget. Try again.</p>}
        {!budgets.length ? (
          <p className="muted text-center py-9">Add a category to start tracking its monthly spending.</p>
        ) : (
          <div className="budget-row budget-labels">
            <span>Category</span>
            <span>Limit used</span>
            <span>Spent</span>
            <span>Limit</span>
            <span>Balance</span>
          </div>
        )}
        {progress.map((row) => {
          const item = budgets.find((b) => b.category === row.category);
          const past = row.remaining < 0;
          const color = past
            ? 'var(--shortfall)'
            : row.percentage >= 80
              ? 'var(--spending)'
              : 'var(--income)';
          const destination = report.last_date
            ? transactionsLink(month, month, row.category)
            : '/transactions';
          return (
            <div key={row.category} className="budget-row">
              <Link to={destination} className="text-left font-semibold hover:underline">
                {row.category}
              </Link>
              <div className="budget-gauge flex items-center gap-2">
                <span className="track flex-1">
                  <span style={{ background: color, width: Math.min(100, row.percentage) + '%' }} />
                </span>
                <small>{Math.round(row.percentage)}%</small>
              </div>
              <b className="hidden md:block">{cash(row.spent)}</b>
              <span className="muted hidden md:block">{cash(row.limit_amount)}</span>
              <div>
                <b
                  style={{
                    color: past
                      ? 'var(--shortfall)'
                      : row.percentage >= 80
                        ? 'var(--warning-text)'
                        : 'var(--positive)',
                  }}
                >
                  {cash(Math.abs(row.remaining))} {past ? 'over' : 'left'}
                </b>
                <small className="block md:hidden">
                  {cash(row.spent)} / {cash(row.limit_amount)}
                </small>
              </div>
              <div className="flex">
                {!privacyMode && item && (
                  <>
                    <button
                      aria-label={'Edit ' + row.category + ' budget'}
                      className="icon-button"
                      onClick={() => {
                        setEditing(item);
                        setOpen(true);
                      }}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      aria-label={'Delete ' + row.category + ' budget'}
                      className="icon-button"
                      onClick={() => remove(item)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {!!outside.length && (
          <div className="flex items-center flex-wrap gap-x-4 border-t border-[var(--color-border)] pt-3">
            <small>Outside the budget</small>
            {outside.map(([name, value]) => (
              <ReportLink key={name} to={transactionsLink(month, month, name)}>
                {name} {cash(value)}
              </ReportLink>
            ))}
          </div>
        )}
      </section>
      {open && (
        <BudgetFormDialog
          open={open}
          onOpenChange={setOpen}
          budget={editing}
          existingCategories={categories}
          onSaved={refresh}
          targetDate={report.last_date ? month : undefined}
        />
      )}
    </>
  );
};
