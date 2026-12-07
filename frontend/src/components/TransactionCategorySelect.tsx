import React from 'react';
import * as Select from '@radix-ui/react-select';
import { Transaction, TransactionType, ExpenseCategory, IncomeCategory } from '../types/transaction';

interface TransactionCategorySelectProps {
  transaction: Transaction;
  onUpdate: (
    transactionId: number,
    category: ExpenseCategory | IncomeCategory,
    transactionType: TransactionType
  ) => Promise<void>;
}

export const TransactionCategorySelect: React.FC<TransactionCategorySelectProps> = ({ transaction, onUpdate }) => (
  <Select.Root
    value={transaction.transaction_type === TransactionType.EXPENSE 
      ? transaction.expense_category 
      : transaction.income_category}
    onValueChange={(value) =>
      onUpdate(
        transaction.id,
        value as (ExpenseCategory | IncomeCategory),
        transaction.transaction_type
      )
    }
  >
    <Select.Trigger
      aria-label="Transaction category"
      className="inline-flex items-center px-3 py-2 min-h-[44px] md:min-h-0 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-xs leading-4 font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800"
    >
      <Select.Value placeholder="Select category" />
    </Select.Trigger>

    <Select.Portal>
      <Select.Content className="z-50 overflow-hidden bg-white dark:bg-gray-800 rounded-md shadow-lg border dark:border-gray-700 max-h-[var(--radix-select-content-available-height)]">
        <Select.Viewport className="p-1">
          {transaction.transaction_type === TransactionType.EXPENSE
            ? Object.values(ExpenseCategory).map((category) => (
                <Select.Item
                  key={category}
                  value={category}
                  className="relative flex items-center px-8 py-2 text-xs text-gray-700 dark:text-gray-200 hover:bg-blue-500 hover:text-white rounded-md outline-none cursor-default"
                >
                  <Select.ItemText>{category}</Select.ItemText>
                </Select.Item>
              ))
            : Object.values(IncomeCategory).map((category) => (
                <Select.Item
                  key={category}
                  value={category}
                  className="relative flex items-center px-8 py-2 text-xs text-gray-700 dark:text-gray-200 hover:bg-blue-500 hover:text-white rounded-md outline-none cursor-default"
                >
                  <Select.ItemText>{category}</Select.ItemText>
                </Select.Item>
              ))
          }
        </Select.Viewport>
      </Select.Content>
    </Select.Portal>
  </Select.Root>
);
