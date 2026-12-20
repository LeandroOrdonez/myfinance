import { render, screen, fireEvent } from '@testing-library/react';
import { TransactionFilters } from './TransactionFilters';

const show = () => {
  const change = jest.fn();
  const setSearch = jest.fn();
  const clear = jest.fn();
  render(<TransactionFilters search="" setSearch={setSearch}
    filters={{ category: '', start: '2026-01-01', end: '2026-11-30' }}
    change={change} clear={clear} currency="EUR" />);
  return { change, setSearch, clear };
};

test('keeps search and category filters available with visible labels', () => {
  const { change, setSearch } = show();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'groceries' } });
  expect(setSearch).toHaveBeenCalledWith('groceries');
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Housing' } });
  expect(change).toHaveBeenCalledWith('category', 'Housing');
  expect(screen.getByText('Search')).toBeInTheDocument();
  expect(screen.getByText('Category')).toBeInTheDocument();
});

test('preserves date boundaries and the clear action', () => {
  const { change, clear } = show();
  const start = screen.getByLabelText('Start date');
  const end = screen.getByLabelText('End date');
  expect(start).toHaveAttribute('max', '2026-11-30');
  expect(end).toHaveAttribute('min', '2026-01-01');
  fireEvent.change(start, { target: { value: '2026-02-01' } });
  expect(change).toHaveBeenCalledWith('start', '2026-02-01');
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  expect(clear).toHaveBeenCalledTimes(1);
});
