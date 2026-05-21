import { useState, useCallback } from 'react';
import { guestTransactions as defaultTransactions, guestFixedExpenses as defaultFixedExpenses } from '../data/guestData';

// All guest fixed expenses for a given year (for Yearly view)
export const useGuestAllFixedExpenses = (year) =>
  defaultFixedExpenses.filter((e) => e.year === year);

// All guest fixed expenses across all months/years (for copy-from feature)
export const useGuestAllUserFixedExpenses = () => defaultFixedExpenses;

export const useGuestTransactions = () => {
  const [transactions, setTransactions] = useState(defaultTransactions);

  const addTransaction = useCallback((transaction) => {
    setTransactions((prev) => [...prev, { ...transaction, id: `guest-tx-${Date.now()}`, createdAt: new Date().toISOString() }]);
  }, []);

  const updateTransaction = useCallback((id, data) => {
    setTransactions((prev) => prev.map((tx) => (tx.id === id ? { ...tx, ...data } : tx)));
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const deleteTransactionsByRange = useCallback((startDate, endDate) => {
    setTransactions((prev) => prev.filter((tx) => tx.date < startDate || tx.date > endDate));
  }, []);

  return { transactions, loading: false, addTransaction, updateTransaction, deleteTransaction, deleteTransactionsByRange, initializeWithSampleData: () => {} };
};

export const useGuestFixedExpenses = (month, year) => {
  // Each guest fixed expense has month+year; we filter to the current cycle
  const [fixedExpenses, setFixedExpenses] = useState(() =>
    defaultFixedExpenses.filter((e) => e.month === month && e.year === year)
  );

  // Re-filter when month/year changes
  const [lastKey, setLastKey] = useState(`${month}-${year}`);
  const key = `${month}-${year}`;
  if (key !== lastKey) {
    setLastKey(key);
    setFixedExpenses(defaultFixedExpenses.filter((e) => e.month === month && e.year === year));
  }

  const addFixedExpense = useCallback((expense) => {
    setFixedExpenses((prev) => [
      ...prev,
      { ...expense, month, year, id: `guest-fixed-${Date.now()}`, createdAt: new Date().toISOString() },
    ]);
  }, [month, year]);

  const updateFixedExpense = useCallback((id, data) => {
    setFixedExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
  }, []);

  const deleteFixedExpense = useCallback((id) => {
    setFixedExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const deleteFixedExpensesByRange = useCallback((startDate, endDate) => {
    const startMY = new Date(new Date(startDate).getFullYear(), new Date(startDate).getMonth(), 1);
    const endMY   = new Date(new Date(endDate).getFullYear(),   new Date(endDate).getMonth(),   1);
    setFixedExpenses((prev) => prev.filter((e) => {
      const expMY = new Date(e.year, e.month, 1);
      return expMY < startMY || expMY > endMY;
    }));
  }, []);

  return { fixedExpenses, loading: false, addFixedExpense, updateFixedExpense, deleteFixedExpense, deleteFixedExpensesByRange, initializeWithSampleData: () => {} };
};
