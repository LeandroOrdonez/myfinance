import { Search } from 'lucide-react';
import { ExpenseCategory, IncomeCategory } from '../types/transaction';
import type { Filters } from '../hooks/useTransactions';

interface Props {
  search: string;
  setSearch: (search: string) => void;
  filters: Filters;
  change: (key: keyof Filters, value: string) => void;
  clear: () => void;
  currency: string;
}
export const TransactionFilters = ({ search, setSearch, filters, change, clear, currency }: Props) => (
  <div className="transaction-filters flex flex-wrap gap-3 items-end mb-5">
    <label className="filter-control flex-1">
      Search
      <span className="field search-field flex items-center gap-2">
        <Search size={16} aria-hidden />
        <input
          type="search"
          aria-label="Search transactions"
          placeholder="Search transactions"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-0 w-full bg-transparent"
        />
      </span>
    </label>
    <label className="filter-control flex-auto sm:flex-initial">
      Category
      <select
        value={filters.category}
        onChange={(e) => change('category', e.target.value)}
        aria-label="Filter by category"
        className="field"
      >
        <option value="">All categories</option>
        <optgroup label="Expenses">
          {[...Object.values(ExpenseCategory), 'Uncategorized expenses'].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </optgroup>
        <optgroup label="Income">
          {[
            ...Object.values(IncomeCategory).filter((c) => c !== IncomeCategory.INTERNAL_TRANSFER),
            'Uncategorized income',
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </optgroup>
      </select>
    </label>
    <div className="flex gap-3 items-end w-full sm:w-auto">
      <label className="filter-control flex-1">
        From
        <input
          className="field min-w-0"
          aria-label="Start date"
          type="date"
          max={filters.end}
          value={filters.start}
          onChange={(e) => change('start', e.target.value)}
        />
      </label>
      <label className="filter-control flex-1">
        To
        <input
          className="field min-w-0"
          aria-label="End date"
          type="date"
          min={filters.start}
          value={filters.end}
          onChange={(e) => change('end', e.target.value)}
        />
      </label>
    </div>
    {currency && <span className="muted text-xs">{currency} only</span>}
    <button className="text-action" onClick={clear}>
      Clear filters
    </button>
  </div>
);
