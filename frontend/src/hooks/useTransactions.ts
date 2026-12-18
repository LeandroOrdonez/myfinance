import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { transactionService } from '../services/transactionService';
import {
  ActionType,
  SortParams,
  TransactionType,
  ExpenseCategory,
  IncomeCategory,
} from '../types/transaction';
import { useActionHistoryContext } from '../contexts/ActionHistoryContext';

export interface Filters {
  category: string;
  start: string;
  end: string;
}
export const useTransactions = () => {
  const { addAction, canUndo, undoLastAction } = useActionHistoryContext();
  const [params, setParams] = useSearchParams();
  const filters = {
    category: params.get('category') || '',
    start: params.get('start') || '',
    end: params.get('end') || '',
  };
  const { category, start, end } = filters;
  const currency = params.get('currency') || '';
  const [page, setPage] = useState(1);
  const [sort, setOrder] = useState<SortParams>({ field: 'date', direction: 'desc' });
  const [rows, setRows] = useState<Awaited<ReturnType<typeof transactionService.getTransactions>>>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision((i) => i + 1);
  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    window.addEventListener('finance-data-updated', refresh);
    return () => window.removeEventListener('finance-data-updated', refresh);
  }, []);
  useEffect(() => {
    let stale = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await transactionService.getTransactions(page, 15, sort, {
          search: term || undefined,
          category: category || undefined,
          currency: currency || undefined,
          start_date: start || undefined,
          end_date: end || undefined,
        });
        if (stale) return;
        if (page > Math.max(1, result.total_pages)) setPage(Math.max(1, result.total_pages));
        else setRows(result);
      } catch {
        if (!stale) {
          setRows(undefined);
          setError('Could not load transactions.');
        }
      } finally {
        if (!stale) setLoading(false);
      }
    }
    load();
    return () => {
      stale = true;
    };
  }, [revision, term, category, currency, start, end, sort, page]);

  const change = (key: keyof Filters, value: string) => {
    const updated = new URLSearchParams(params);
    if (value) updated.set(key, value);
    else updated.delete(key);
    setPage(1);
    setParams(updated, { replace: true });
  };
  const clear = () => {
    setSearch('');
    setTerm('');
    setParams({}, { replace: true });
    setPage(1);
  };
  const setSort = (next: SortParams) => {
    setOrder(next);
    setPage(1);
  };
  const updateCategory = async (
    id: number,
    next: ExpenseCategory | IncomeCategory,
    type: TransactionType
  ) => {
    const row = rows?.items.find((t) => t.id === id);
    if (!row) return;
    try {
      await transactionService.updateCategory(id, next, type);
      addAction({
        type: ActionType.UPDATE_CATEGORY,
        transactionId: id,
        transactionType: type,
        oldCategory: row.expense_category ?? row.income_category,
        newCategory: next,
      });
      refresh();
    } catch {
      setError('Could not update the category.');
    }
  };
  const remove = async (id: number) => {
    const transaction = rows?.items.find((t) => t.id === id);
    if (!transaction) return;
    try {
      await transactionService.deleteTransaction(id);
      addAction({ type: ActionType.DELETE_TRANSACTION, transaction });
      refresh();
    } catch {
      setError('Could not delete the transaction.');
    }
  };
  const undo = async () => {
    const ok = await undoLastAction();
    if (ok) refresh();
    return ok;
  };
  return {
    rows,
    search,
    setSearch,
    filters,
    currency,
    change,
    clear,
    page,
    setPage,
    sort,
    setSort,
    loading,
    error,
    refresh,
    updateCategory,
    remove,
    canUndo,
    undo,
  };
};
