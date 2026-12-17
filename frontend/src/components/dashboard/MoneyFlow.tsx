import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  House,
  ShoppingBasket,
  Utensils,
  Plane,
  Bus,
  PiggyBank,
  Shapes,
  ChartNoAxesCombined,
  Zap,
  LucideIcon,
} from 'lucide-react';
import { Group, Summary, topGroups, transactionsLink, useMoney } from './overview';
import { Dot, ReportLink } from './ReportUI';

const icons: Record<string, LucideIcon> = {
  Housing: House,
  Groceries: ShoppingBasket,
  Travel: Plane,
  Transportation: Bus,
  'Eating Out': Utensils,
  Investments: ChartNoAxesCombined,
  Utilities: Zap,
  Savings: PiggyBank,
  'Net savings': PiggyBank,
};

interface FlowNode {
  name: string;
  color: string;
  total: number;
  to: string;
}

const flowHeight = 166;

function position(nodes: FlowNode[], total: number, height: number, minSpace: number) {
  // Keep both sides on the same monetary scale. Reserve a label slot even for tiny streams.
  const widths = nodes.map((node) => (node.total / total) * flowHeight);
  const slots = widths.map((width) => Math.max(width, minSpace));
  const gap = (height - slots.reduce((a, b) => a + b, 0)) / nodes.length;
  let middle = (height - flowHeight) / 2,
    offset = gap / 2;
  return nodes.map((node, i) => {
    const width = widths[i],
      center = offset + slots[i] / 2;
    const item = { ...node, middle, outside: center - width / 2, width, center: (center / height) * 100 };
    middle += width;
    offset += slots[i] + gap;
    return item;
  });
}

export const MoneyFlow = ({ summary: s, analytics }: { summary: Summary; analytics: string }) => {
  const cash = useMoney();
  const [highlight, setHighlight] = useState<string>();
  const total = Math.max(s.income, s.spent);
  if (!total) return <div className="panel muted">No income or expenses in this period.</div>;
  const node = (g: Group): FlowNode => ({
    ...g,
    to: g.values.length ? transactionsLink(s.start, s.end, g.name) : analytics + '&view=categories',
  });
  const sources = s.sources.map(node);
  const destinations = topGroups(s.expenses).map(node);
  const savings = analytics + '&view=savings';
  if (s.net > 0)
    destinations.push({
      name: s.expenses.some((g) => g.name === 'Savings') ? 'Net savings' : 'Savings',
      total: s.net,
      color: 'var(--savings)',
      to: savings,
    });
  if (s.net < 0) sources.push({ name: 'Shortfall', total: -s.net, color: 'var(--shortfall)', to: savings });
  const height = flowHeight + Math.max(168, (sources.length - 1) * 66, (destinations.length - 1) * 50);
  const left = position(sources, total, height, 66),
    right = position(destinations, total, height, 50);
  const renderSide = (items: ReturnType<typeof position>, incoming: boolean) => (
    <div className={incoming ? 'sources' : 'destinations'}>
      {items.map((item) => {
        const Icon = icons[item.name] ?? Shapes;
        return (
          <Link
            key={item.name}
            to={item.to}
            style={{ top: item.center + '%' }}
            onMouseEnter={() => setHighlight(item.name)}
            onFocus={() => setHighlight(item.name)}
            onMouseLeave={() => setHighlight(undefined)}
            onBlur={() => setHighlight(undefined)}
          >
            {incoming ? (
              <Dot color={item.color} />
            ) : (
              <span
                className="flow-tile"
                style={{ background: 'color-mix(in srgb, ' + item.color + ' 13%, var(--color-surface))' }}
              >
                <Icon size={16} aria-hidden />
              </span>
            )}
            <span>{item.name}</span>
            <b>{cash(item.total)}</b>
            {!incoming && <ChevronRight className="flow-arrow" size={16} />}
          </Link>
        );
      })}
    </div>
  );
  const ribbon = (item: ReturnType<typeof position>[number], incoming: boolean) => {
    const a = incoming ? 0 : 38,
      b = incoming ? 38 : 100,
      mid = (a + b) / 2;
    const start = incoming ? item.outside : item.middle,
      end = incoming ? item.middle : item.outside,
      w = item.width;
    return (
      <Link
        key={item.name}
        to={item.to}
        tabIndex={-1}
        onMouseEnter={() => setHighlight(item.name)}
        onMouseLeave={() => setHighlight(undefined)}
      >
        <path
          d={`M${a} ${start} C${mid} ${start} ${mid} ${end} ${b} ${end} v${w} C${mid} ${end + w} ${mid} ${start + w} ${a} ${start + w}Z`}
          stroke={w < 1 ? item.color : 'none'}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          fill={item.color}
          opacity={highlight ? (highlight === item.name ? 0.8 : 0.2) : incoming ? 0.32 : 0.46}
        />
        <rect
          x={incoming ? 0 : 98.7}
          width="1.3"
          y={item.outside}
          height={Math.max(w, 2)}
          fill={item.color}
          rx=".4"
        />
      </Link>
    );
  };
  return (
    <section className="panel">
      <dl className="flow-summary">
        {[s.income, s.spent, s.net].map((amount, i) => (
          <div key={i}>
            <dt className="flex items-center gap-2 muted">
              <Dot color={['var(--income)', 'var(--spending)', 'var(--savings)'][i]} />
              {['Income', 'Spending', 'Savings'][i]}
            </dt>
            <dd>{cash(amount)}</dd>
          </div>
        ))}
      </dl>
      <div className="diagram" style={{ '--flow-height': height + 'px' } as React.CSSProperties}>
        {renderSide(left, true)}
        <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
          {left.map((item) => ribbon(item, true))}
          {right.map((item) => ribbon(item, false))}
          <rect
            x={37.35}
            width="1.3"
            y={(height - flowHeight) / 2}
            height={flowHeight}
            fill="var(--income)"
            rx=".4"
          />
        </svg>
        {renderSide(right, false)}
      </div>
      <div className="flex flex-wrap gap-2 items-center justify-between border-t border-[var(--color-border)] pt-3">
        <p>
          Average monthly {s.net >= 0 ? 'savings' : 'shortfall'}{' '}
          <b>{cash(Math.abs(s.net) / s.series.length)}</b>
        </p>
        <ReportLink to={savings}>Savings trend</ReportLink>
      </div>
    </section>
  );
};
