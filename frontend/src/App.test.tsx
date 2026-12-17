import { summarize, topGroups, transactionsLink, percent, sum } from './components/dashboard/overview';
jest.mock('axios', () => ({}));

test('includes quiet months and reconciles savings or shortfalls to the cent', () => {
  const summary = summarize([
    { month: '2024-01-01', income: { Salary: 120 }, expenses: { Housing: 90.1, Food: 14.9 } },
    { month: '2024-02-01', income: {}, expenses: {} },
    { month: '2024-03-01', income: {}, expenses: { Food: 19.9 } },
  ]);
  expect(summary.net).toBe(-4.9);
  expect(summary.series.map((m) => m.net)).toEqual([15, 0, -19.9]);
  expect(summary.expenses[1].values).toEqual([14.9, 0, 19.9]);
  expect(percent(20, 0)).toEqual('—');
  expect(sum(topGroups(summary.expenses, 1).map((group) => group.total))).toEqual(summary.spent);
});

test('scopes drilldowns to the report currency and last calendar day', () => {
  expect(transactionsLink('2024-01-01', '2024-02-01', 'Food & Drink')).toEqual(
    '/transactions?start=2024-01-01&end=2024-02-29&currency=EUR&category=Food+%26+Drink'
  );
});
