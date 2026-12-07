import React, { createContext, useContext } from 'react';
import { useActionHistory } from '../hooks/useActionHistory';

type ActionHistoryContextType = ReturnType<typeof useActionHistory>;

const ActionHistoryContext = createContext<ActionHistoryContextType | undefined>(undefined);

export const ActionHistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const actionHistory = useActionHistory();

  return (
    <ActionHistoryContext.Provider value={actionHistory}>
      {children}
    </ActionHistoryContext.Provider>
  );
};

export const useActionHistoryContext = (): ActionHistoryContextType => {
  const context = useContext(ActionHistoryContext);
  if (context === undefined) {
    throw new Error('useActionHistoryContext must be used within an ActionHistoryProvider');
  }
  return context;
};
