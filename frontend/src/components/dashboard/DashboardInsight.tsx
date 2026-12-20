import { CircleAlert, CircleCheck } from 'lucide-react';
import { Summary, monthLabel, percent } from './overview';
import { ReportLink } from './ReportUI';

export const DashboardInsight = ({ summary: s, analytics }: { summary: Summary; analytics: string }) => {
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
    <aside className={`finance-insight${warning ? ' finance-insight--warning' : ''}`} aria-label="Latest month summary">
      <Icon size={32} aria-hidden />
      <div>
        <p className="font-semibold">{monthLabel(latest.month, 'MMMM')} {result}{rate}</p>
        <p className="muted text-sm mt-1">{comparison} Based on imported records.</p>
      </div>
      <ReportLink to={analytics}>See what changed</ReportLink>
    </aside>
  );
};
