import { format, parseISO, endOfMonth } from 'date-fns';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { usePrivacyMode } from '../../contexts/PrivacyContext';
import { formatPrivateAmount } from '../../utils/formatPrivateAmount';

type Amounts = Record<string, number>;
export interface Month {
  month: string;
  income: Amounts;
  expenses: Amounts;
}
export interface Overview {
  first_date: string | null;
  last_date: string | null;
  months: Month[];
}

const overviewCache = new Map<string, Overview>();

export function useOverview(through?: string, allHistory = false) {
  const [report, setReport] = useState<Overview>();
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const refresh = () => setRevision((i) => i + 1);
    const cacheKey = `${through ?? ''}|${allHistory}`;
    async function load() {
      setFailed(false);
      const cached = overviewCache.get(cacheKey);
      if (cached) setReport(cached);
      else setReport(undefined);
      try {
        const { data } = await axios.get<Overview>(`${API_BASE_URL}/statistics/monthly-overview`, {
          params: { through, all_history: allHistory },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          overviewCache.set(cacheKey, data);
          setReport(data);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    load();
    window.addEventListener('finance-data-updated', refresh);
    return () => {
      controller.abort();
      window.removeEventListener('finance-data-updated', refresh);
    };
  }, [through, allHistory, revision]);
  return { report, failed, refresh: () => setRevision((i) => i + 1) };
}

const euros = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const exact = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
export function useMoney() {
  const { privacyMode } = usePrivacyMode();
  return (value: number, cents = false) =>
    formatPrivateAmount(value, privacyMode, (n) =>
      (cents || (Math.abs(n) < 1 && n !== 0) ? exact : euros).format(n)
    );
}
export const sum = (values: number[]) => values.reduce((total, x) => total + Math.round(x * 100), 0) / 100;
export const percent = (part: number, whole: number) =>
  whole ? Math.round((part / whole) * 100) + '%' : '—';
export const monthLabel = (date: string, pattern = 'MMM yyyy') => format(parseISO(date), pattern);
export function transactionsLink(start: string, end: string, category?: string) {
  const params = new URLSearchParams({
    start,
    end: format(endOfMonth(parseISO(end)), 'yyyy-MM-dd'),
    currency: 'EUR',
  });
  if (category) params.set('category', category);
  return '/transactions?' + params;
}

const tones = [
  '#407cba',
  '#e07837',
  '#9673c8',
  '#dba32a',
  '#689897',
  '#ce6489',
  '#689451',
  '#7381b7',
  '#b08057',
  '#428b99',
];
export interface Group {
  name: string;
  total: number;
  values: number[];
  color: string;
}
export function summarize(months: Month[]) {
  const group = (kind: 'expenses' | 'income'): Group[] => {
    const names = Array.from(new Set(months.flatMap((m) => Object.keys(m[kind]))));
    return names
      .map((name) => {
        const values = months.map((row) => row[kind][name] || 0);
        return { name, values, total: sum(values) };
      })
      .filter((g) => g.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((g, i) => ({
        ...g,
        color:
          kind === 'expenses'
            ? tones[i % tones.length]
            : i === 0
              ? 'var(--income)'
              : tones[(i + 3) % tones.length],
      }));
  };
  const series = months.map((m) => {
    const income = sum(Object.values(m.income)),
      spent = sum(Object.values(m.expenses));
    return { month: m.month, income, spent, net: sum([income, -spent]) };
  });
  const income = sum(series.map((m) => m.income)),
    spent = sum(series.map((m) => m.spent));
  return {
    series,
    income,
    spent,
    net: sum([income, -spent]),
    expenses: group('expenses'),
    sources: group('income'),
    start: months[0].month,
    end: months[months.length - 1].month,
  };
}
export type Summary = ReturnType<typeof summarize>;

export function topGroups(items: Group[], limit = 5): Group[] {
  if (items.length <= limit) return items;
  const rest = items.slice(limit - 1);
  return [
    ...items.slice(0, limit - 1),
    { name: 'More categories', total: sum(rest.map((g) => g.total)), values: [], color: 'var(--rest)' },
  ];
}
