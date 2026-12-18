import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Transaction,
  TransactionType,
  ExpenseCategory,
  IncomeCategory,
  SortParams,
} from '../types/transaction';
import { format } from 'date-fns';
import { TrashIcon } from '@heroicons/react/24/outline';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { Pagination } from './common/Pagination';
import { TransactionCategorySelect } from './TransactionCategorySelect';
import { usePrivacyMode } from '../contexts/PrivacyContext';
import { formatPrivateAmount } from '../utils/formatPrivateAmount';

interface TransactionListProps {
  transactions: Transaction[];
  totalTransactions: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  sortParams: SortParams;
  onSortChange: (params: SortParams) => void;
  onTransactionUpdate: (
    transactionId: number,
    category: ExpenseCategory | IncomeCategory,
    transactionType: TransactionType
  ) => Promise<void>;
  onTransactionDelete: (transactionId: number) => Promise<void>;
}

type SortField = 'date' | 'description' | 'amount';

const formatAmount = (transaction: Transaction, privacyMode: boolean) => {
  const formatted = formatPrivateAmount(Math.abs(transaction.amount), privacyMode, (n) =>
    new Intl.NumberFormat('en-IE', { style: 'currency', currency: transaction.currency }).format(n)
  );
  return `${transaction.amount >= 0 ? '+' : '−'}${formatted}`;
};

const TransactionDescription: React.FC<{ transaction: Transaction }> = ({ transaction }) => (
  <div className="min-w-0">
    <p className="text-gray-900 dark:text-gray-200 truncate">
      {transaction.counterparty_name || transaction.description}
    </p>
    {transaction.counterparty_name && (
      <p
        className="mt-0.5 text-gray-500 dark:text-gray-400 text-[11px] leading-4 line-clamp-2"
        title={transaction.description}
      >
        {transaction.description}
      </p>
    )}
  </div>
);

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  totalTransactions,
  currentPage,
  totalPages,
  onPageChange,
  sortParams,
  onSortChange,
  onTransactionUpdate,
  onTransactionDelete,
}) => {
  const { privacyMode } = usePrivacyMode();
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!pendingDelete || isDeleting) return;
    setIsDeleting(true);
    try {
      await onTransactionDelete(pendingDelete.id);
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSort = (field: SortField) => {
    if (field === sortParams.field) {
      onSortChange({
        field,
        direction: sortParams.direction === 'asc' ? 'desc' : 'asc',
      });
    } else {
      onSortChange({
        field,
        direction: 'asc',
      });
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (field !== sortParams.field) {
      return <ChevronsUpDown className="w-3.5 h-3.5 opacity-40" aria-hidden="true" />;
    }
    return sortParams.direction === 'asc' ? (
      <ChevronUp className="w-4 h-4" aria-hidden="true" />
    ) : (
      <ChevronDown className="w-4 h-4" aria-hidden="true" />
    );
  };

  const TableHeader = ({ field, label }: { field: SortField; label: string }) => (
    <th
      aria-sort={
        field === sortParams.field ? (sortParams.direction === 'asc' ? 'ascending' : 'descending') : 'none'
      }
      className="px-6 py-3 text-left"
    >
      <button
        onClick={() => handleSort(field)}
        className="flex items-center space-x-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
      >
        <span>{label}</span>
        <SortIcon field={field} />
      </button>
    </th>
  );

  const amountClass = (transaction: Transaction) =>
    transaction.transaction_type === TransactionType.INCOME
      ? 'text-[var(--positive)]'
      : 'text-[var(--color-text-primary)]';

  const DeleteButton = ({ transaction }: { transaction: Transaction }) => (
    <button
      onClick={() => setPendingDelete(transaction)}
      aria-label="Delete transaction"
      className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-2 min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
    >
      <TrashIcon className="h-4 w-4 mx-auto" />
    </button>
  );

  return (
    <div className="space-y-4">
      <p className="text-sm muted">
        {totalTransactions} {totalTransactions === 1 ? 'transaction' : 'transactions'}
      </p>

      {/* Mobile: card per transaction */}
      <div className="md:hidden space-y-3">
        {transactions.length === 0 && (
          <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 text-center text-sm text-gray-500 dark:text-gray-400">
            No transactions match your filters.
          </div>
        )}
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 space-y-3"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                {format(new Date(transaction.transaction_date), 'dd/MM/yyyy')}
              </span>
              <span
                className={`text-sm font-medium tabular-nums whitespace-nowrap ${amountClass(transaction)}`}
              >
                {formatAmount(transaction, privacyMode)}
              </span>
            </div>
            <div className="text-xs">
              <TransactionDescription transaction={transaction} />
            </div>
            <div className="flex items-center justify-between gap-2">
              {transaction.transaction_type === TransactionType.TRANSFER ? (
                'Transfer'
              ) : (
                <TransactionCategorySelect transaction={transaction} onUpdate={onTransactionUpdate} />
              )}
              <DeleteButton transaction={transaction} />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <TableHeader field="date" label="Date" />
              <TableHeader field="description" label="Description" />
              <TableHeader field="amount" label="Amount" />
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white text-sm dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            {transactions.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                  No transactions match your filters.
                </td>
              </tr>
            )}
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td className="px-6 py-4 whitespace-nowrap text-gray-900 dark:text-gray-200">
                  {format(new Date(transaction.transaction_date), 'dd/MM/yyyy')}
                </td>
                <td className="px-6 py-4 max-w-md">
                  <TransactionDescription transaction={transaction} />
                </td>
                <td className={`px-6 py-4 whitespace-nowrap tabular-nums ${amountClass(transaction)}`}>
                  {formatAmount(transaction, privacyMode)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {transaction.transaction_type === TransactionType.TRANSFER ? (
                    'Transfer'
                  ) : (
                    <TransactionCategorySelect transaction={transaction} onUpdate={onTransactionUpdate} />
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <DeleteButton transaction={transaction} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
      )}

      <Dialog.Root open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white dark:bg-gray-800 p-6 shadow-xl focus:outline-none"
          >
            <Dialog.Title className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Delete transaction?
            </Dialog.Title>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {pendingDelete && (
                <>
                  <span className="font-medium">
                    {pendingDelete.counterparty_name || pendingDelete.description}
                  </span>{' '}
                  will be deleted. You can undo this until you reload or lock the app.
                </>
              )}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  Cancel
                </button>
              </Dialog.Close>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {isDeleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
};
