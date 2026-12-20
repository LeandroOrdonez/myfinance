import { useReportPeriod } from '../../hooks/useReportPeriod';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, PiggyBank } from 'lucide-react';
import { usePrivacyMode } from '../../contexts/PrivacyContext';
import { Dot, ReportLink, ReportState, Stat } from './ReportUI';
import {
  Group,
  monthLabel,
  percent,
  Summary,
  summarize,
  topGroups,
  transactionsLink,
  useMoney,
  useOverview,
} from './overview';
import PeriodSelector from '../common/PeriodSelector';
import { MoneyFlow } from './MoneyFlow';
import { DashboardInsight } from './DashboardInsight';

const Metrics = ({ summary: s }: { summary: Summary }) => {
  const cash = useMoney();
  const count = s.series.length;
  return (
    <div className="stat-grid">
      <Stat
        label="Income"
        icon={ArrowDownLeft}
        color="var(--income)"
        amount={s.income}
        note={cash(s.income / count) + ' / month'}
        values={s.series.map((row) => row.income)}
      />
      <Stat
        label="Spending"
        icon={ArrowUpRight}
        color="var(--spending)"
        amount={s.spent}
        note={cash(s.spent / count) + ' / month'}
        values={s.series.map((row) => row.spent)}
      />
      <Stat
        label="Savings"
        badge={s.income ? percent(s.net, s.income) + ' of income' : undefined}
        icon={PiggyBank}
        color="var(--savings)"
        amount={s.net}
        note={s.income ? percent(s.net, s.income) + ' of income' : 'Income less spending'}
        values={s.series.map((row) => row.net)}
      />
    </div>
  );
};

const Allocation = ({ summary: s }: { summary: Summary }) => {
  const cash = useMoney();
  const { privacyMode } = usePrivacyMode();
  const [chosen, setChosen] = useState('');
  const current = s.series.find((row) => row.month === chosen) ?? s.series[s.series.length - 1];
  const peak = Math.max(1, ...s.series.map((row) => Math.max(row.income, row.spent)));
  const step = 10 ** Math.floor(Math.log10(peak)) / 2;
  const ceiling = Math.ceil(peak / step) * step;
  const axis = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    notation: 'compact',
    maximumFractionDigits: 2,
  });
  const deficit = s.series.some((row) => row.net < 0);
  return (
    <section className="panel flex flex-col">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2>Income vs. spending</h2>
        <div className="plot-key">
          <span>
            <Dot color="var(--spending)" />
            Spent
          </span>
          <span>
            <Dot color="var(--savings)" />
            Saved
          </span>
          {deficit && (
            <span>
              <Dot color="var(--shortfall)" />
              Shortfall
            </span>
          )}
        </div>
      </div>
      <div className="allocation-plot">
        {[0, 1, 2, 3, 4].map((t) => (
          <div key={t} className="plot-line" style={{ bottom: t * 25 + '%' }}>
            <span>{!privacyMode && axis.format((ceiling * t) / 4)}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex">
          {s.series.map((row, i) => (
            <button
              key={row.month}
              aria-pressed={current === row}
              aria-label={`${monthLabel(row.month)}, income ${cash(row.income)}, spending ${cash(row.spent)}, savings ${cash(row.net)}`}
              onClick={() => setChosen(row.month)}
            >
              <span
                className="allocation-bar"
                style={{
                  height: (Math.max(row.spent, row.income) / ceiling) * 100 + '%',
                  background: row.net < 0 ? 'var(--shortfall)' : 'var(--savings)',
                }}
              >
                <span
                  style={{
                    height:
                      (100 * Math.min(row.spent, row.income)) / (Math.max(row.spent, row.income) || 1) + '%',
                  }}
                />
              </span>
              {(s.series.length <= 12 || i % Math.ceil(s.series.length / 5) === 0) && (
                <span className="month-tick">{monthLabel(row.month, 'MMM')}</span>
              )}
            </button>
          ))}
        </div>
      </div>
      <p className="chart-caption">Select a month to inspect its balance. Stacks show spending and savings; a shortfall marks spending above income.</p>
      <div className="allocation-detail" aria-live="polite">
        <div className="flex items-center justify-between">
          <b>{monthLabel(current.month)}</b>
          <ReportLink to={transactionsLink(current.month, current.month)}>Details</ReportLink>
        </div>
        <dl className="grid grid-cols-3 gap-1 mt-2">
          {(['income', 'spent', 'net'] as const).map((field, i) => (
            <div key={field}>
              <dt className="muted text-xs">{['Income', 'Spending', 'Savings'][i]}</dt>
              <dd className="font-semibold">{cash(current[field])}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

const SpendingMix = ({ summary: s, analytics }: { summary: Summary; analytics: string }) => {
  const cash = useMoney();
  const groups = topGroups(s.expenses);
  const link = (g: Group) =>
    analytics + '&view=categories' + (g.values.length ? '&category=' + encodeURIComponent(g.name) : '');
  return (
    <section className="panel">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2>Where the money went</h2>
        <ReportLink to={analytics}>Money flow</ReportLink>
      </div>
      {!groups.length ? (
        <p className="py-12 muted text-center">No expenses in this period.</p>
      ) : (
        <div className="mix">
          <div className="donut">
            <svg viewBox="0 0 140 140" aria-hidden="true">
              {groups.map((g, i) => {
                const share = (g.total / s.spent) * 100;
                const start = (groups.slice(0, i).reduce((a, b) => a + b.total, 0) / s.spent) * 100;
                const arc = share - (groups.length === 1 ? 0 : Math.min(0.6, share / 4));
                return (
                  <Link key={g.name} to={link(g)} tabIndex={-1}>
                    <circle
                      cx={70}
                      cy={70}
                      r={59}
                      pathLength={100}
                      fill="none"
                      stroke={g.color}
                      strokeWidth={18}
                      strokeDasharray={`${arc} ${100 - arc}`}
                      strokeDashoffset={-start}
                    />
                  </Link>
                );
              })}
            </svg>
            <small>Spending</small>
            <b>{cash(s.spent)}</b>
          </div>
          <div>
            {groups.map((g) => (
              <Link className="mix-entry" key={g.name} to={link(g)}>
                <Dot color={g.color} />
                <span>{g.name}{!g.values.length && <span className="mix-view-all">View all</span>}</span>
                <b>{cash(g.total)}</b>
                <small>{percent(g.total, s.spent)}</small>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

const Breakdown = ({
  summary: s,
  category,
  savings,
  analytics,
}: {
  summary: Summary;
  category?: string | null;
  savings: boolean;
  analytics: string;
}) => {
  const cash = useMoney();
  const selected = s.expenses.find((g) => g.name === category) ?? s.expenses[0];
  if (!savings && !selected) return <div className="panel muted">No expenses in this period.</div>;
  const { values, name, color, total } = savings
    ? { values: s.series.map((row) => row.net), name: 'Net savings', color: 'var(--savings)', total: s.net }
    : selected;
  const low = Math.min(0, ...values),
    high = Math.max(0, ...values);
  const scale = 74 / (high - low || 1);
  return (
    <>
      {savings ? (
        <Metrics summary={s} />
      ) : (
        <div className="panel">
          <div className="flex justify-between items-center mb-3">
            <h2>Spending by category</h2>
            <small>{cash(s.spent)} total</small>
          </div>
          <div className="category-row muted text-xs">
            <span>Category</span>
            <span>Share of spending</span>
            <span>Total</span>
            <span>Monthly avg.</span>
          </div>
          {s.expenses.map((g) => (
            <Link
              replace
              to={analytics + '&view=categories&category=' + encodeURIComponent(g.name)}
              key={g.name}
              aria-current={g === selected ? 'true' : undefined}
              className="category-row"
            >
              <span className="flex items-center gap-2">
                <Dot color={g.color} />
                {g.name}
              </span>
              <span className="track">
                <span style={{ width: (100 * g.total) / s.spent + '%', background: g.color }} />
              </span>
              <b>{cash(g.total)}</b>
              <span>{cash(g.total / values.length)}</span>
            </Link>
          ))}
        </div>
      )}
      <section className="panel mt-4">
        <div className="flex gap-2 flex-wrap justify-between items-center">
          <div>
            <h2>{name}</h2>
            <small>
              {cash(total / values.length)} / month
              {(!savings || s.income > 0) &&
                ' · ' +
                  percent(total, savings ? s.income : s.spent) +
                  (savings ? ' of income' : ' of spending')}
            </small>
          </div>
          {savings ? (
            <ReportLink to={analytics}>Money flow</ReportLink>
          ) : (
            <ReportLink to={transactionsLink(s.start, s.end, name)}>Transactions</ReportLink>
          )}
        </div>
        <div className="category-plot">
          {s.series.map(({ month }, i) => (
            <Link
              key={month}
              to={transactionsLink(month, month, savings ? undefined : name)}
              aria-label={name + ' ' + monthLabel(month) + ' ' + cash(values[i])}
            >
              <b style={{ bottom: 13 + (Math.max(0, values[i]) - low) * scale + '%' }}>{cash(values[i])}</b>
              <span
                className="category-bar"
                style={{
                  bottom: 12 + (Math.min(0, values[i]) - low) * scale + '%',
                  height: Math.abs(values[i]) * scale + '%',
                  background: values[i] < 0 ? 'var(--shortfall)' : color,
                }}
              />
              {(s.series.length <= 12 || i % Math.ceil(s.series.length / 5) === 0) && (
                <small className="month-tick">{monthLabel(month, 'MMM')}</small>
              )}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
};

export const Home = ({ analysis = false }: { analysis?: boolean }) => {
  const [params] = useSearchParams();
  const { report, failed, refresh } = useOverview(undefined, true);
  const { id: period, months: duration, selectPeriod } = useReportPeriod();
  const analytics = '/analytics?months=' + duration;
  const view = params.get('view');
  const tab = view === 'categories' || view === 'savings' ? view : 'flow';
  const months = report?.months ?? [];
  const count = period === 'all' ? months.length
    : period === 'ytd' ? Number(report?.last_date?.slice(5, 7))
    : Number(duration);
  const s = months.length ? summarize(months.slice(-count)) : null;
  return (
    <div className="overview">
      <div className="page-heading">
        <div>
          <h1>{analysis ? 'Analytics' : 'Dashboard'}</h1>
          {s && (
            <p className="muted text-sm">
              {monthLabel(s.start)} – {monthLabel(s.end)} · EUR · {s.series.length} {s.series.length === 1 ? 'month' : 'months'}
            </p>
          )}
        </div>
        <PeriodSelector
          compact
          ariaLabel="Period"
          selectedPeriod={period}
          onChange={selectPeriod}
        />
      </div>
      {!s ? (
        <ReportState failed={failed} retry={refresh} empty={!!report} />
      ) : analysis ? (
        <>
          <p className="page-description">Follow your money from income to spending, then explore the categories behind it.</p>
          <nav className="section-tabs" aria-label="Analysis">
            {['Money flow', 'Categories', 'Savings'].map((name, i) => {
              const slug = ['flow', 'categories', 'savings'][i];
              return (
                <Link
                  key={slug}
                  aria-current={tab === slug ? 'page' : undefined}
                  to={analytics + '&view=' + slug}
                >
                  {name}
                </Link>
              );
            })}
          </nav>
          {tab === 'flow' ? (
            <MoneyFlow summary={s} analytics={analytics} />
          ) : (
            <Breakdown
              summary={s}
              savings={tab === 'savings'}
              category={params.get('category')}
              analytics={analytics}
            />
          )}
        </>
      ) : (
        <>
          <DashboardInsight summary={s} analytics={analytics} />
          <Metrics summary={s} />
          <div className="dashboard-charts grid md:grid-cols-2 gap-5">
            <Allocation summary={s} />
            <SpendingMix summary={s} analytics={analytics} />
          </div>
        </>
      )}
    </div>
  );
};
