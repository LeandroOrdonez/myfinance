import { fireEvent, render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
jest.mock('axios', () => ({}));
jest.mock('./ReportUI', () => ({
  ReportLink: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));
import { PrivacyProvider } from '../../contexts/PrivacyContext';
import { DashboardInsight } from './DashboardInsight';
import { summarize } from './overview';

const show = (income: number, spending: number) => render(
  <PrivacyProvider>
    <DashboardInsight summary={summarize([
      { month: '2026-10-01', income: { Salary: 3000 }, expenses: { Housing: 1500 } },
      { month: '2026-11-01', income: { Salary: income }, expenses: { Housing: spending } },
    ])} analytics="/analytics?months=3" />
  </PrivacyProvider>
);

beforeEach(() => localStorage.clear());

test('describes the latest month rather than the period total', () => {
  show(3000, 3300);
  expect(screen.getByText(/November spending exceeded income/)).toBeInTheDocument();
  expect(screen.getByText(/savings rate −10%/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /See what changed/ })).toHaveAttribute('href', '/analytics?months=3');
});

test('identifies near break-even months', () => {
  show(3000, 3020);
  expect(screen.getByText(/November was roughly break-even/)).toBeInTheDocument();
});

test('does not divide by zero when income is missing', () => {
  show(0, 100);
  expect(screen.getByText(/November has spending but no recorded income/)).toBeInTheDocument();
  expect(screen.queryByText(/NaN|Infinity/)).not.toBeInTheDocument();
});

test('uses recorded rather than closed-month language', () => {
  show(3000, 1500);
  expect(screen.getByText(/November income exceeded spending/)).toBeInTheDocument();
  expect(screen.queryByText(/closed/)).not.toBeInTheDocument();
});

test('collapses to the headline and expands again', () => {
  show(3000, 1500);
  const toggle = screen.getByRole('button', { name: 'Collapse summary' });
  fireEvent.click(toggle);
  expect(screen.getByText(/November income exceeded spending/)).toBeInTheDocument();
  expect(screen.queryByText(/monthly balance/)).not.toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Expand summary' }));
  expect(screen.getByText(/monthly balance/)).toBeInTheDocument();
});

test('keeps currency amounts out of narrative when privacy mode is enabled', () => {
  localStorage.setItem('privacyMode', 'true');
  show(3000, 1500);
  expect(screen.queryByText(/€|3,000|1,500/)).not.toBeInTheDocument();
  expect(screen.getByText(/savings rate 50%/)).toBeInTheDocument();
});
