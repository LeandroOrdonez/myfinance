import { useState } from 'react';
import { ChevronDown, ChevronRight, CircleAlert, CircleCheck } from 'lucide-react';
import { Summary, monthLabel, percent } from './overview';
import { ReportLink } from './ReportUI';

export const DashboardInsight = ({ summary: s, analytics }: { summary: Summary; analytics: string }) => {
  const [collapsed, setCollapsed] = useState(false);
  const latest = s.series[s.series.length - 1];
  const previous = s.series[s.series.length - 2];
  const nearBalance = latest.income > 0 && Math.abs(latest.net / latest.income) <= 0.01;
  const warning = latest.net < 0;
  const Icon = warning ? CircleAlert : CircleCheck;
  const result = !latest.income
    ? latest.spent ? 'has spending but no recorded income' : 'has no recorded income or spending'
    : nearBalance ? 'was roughly break-even'
    : warning ? 'spending exceeded income' : 'income exceeded spending';
  const rate = latest.income ? `: savings rate ${percent(latest.net, latest.income).replace('-', '−')}` : '';
  const comparison = previous
    ? latest.net > previous.net ? 'The monthly balance improved compared with the previous month.'
    : latest.net < previous.net ? 'The monthly balance decreased compared with the previous month.'
    : 'The monthly balance was unchanged from the previous month.'
    : 'Import more months to see how your monthly balance changes.';
  return (
    <aside
      className={`finance-insight${warning ? ' finance-insight--warning' : ''}${collapsed ? ' finance-insight--collapsed' : ''}`}
      aria-label="Latest month summary"
    >
      <Icon size={collapsed ? 22 : 32} aria-hidden />
      <div>
        <p className="font-semibold">{monthLabel(latest.month, 'MMMM')} {result}{rate}</p>
        {!collapsed && <p className="muted text-sm mt-1">{comparison} Based on imported records.</p>}
      </div>
      {!collapsed && <ReportLink to={analytics}>See what changed</ReportLink>}
      <button
        type="button"
        className="icon-button finance-insight-toggle"
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Expand summary' : 'Collapse summary'}
        onClick={() => setCollapsed((value) => !value)}
      >
        {collapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
      </button>
    </aside>
  );
};
