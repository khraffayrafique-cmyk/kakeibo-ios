import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Container,
  Tabs,
  Tab,
  Fab,
  CircularProgress,
  Snackbar,
  Alert,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { Add, VisibilityOutlined } from '@mui/icons-material';

import PinScreen from './components/PinScreen';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import FixedExpenses from './components/FixedExpenses';
import WeeklySummary from './components/WeeklySummary';
import CategoriesBreakdown from './components/CategoriesBreakdown';
import YearlyView from './components/YearlyView';
import IncomeView from './components/IncomeView';
import SavingsCalculator from './components/SavingsCalculator';
import FuelCalculator from './components/FuelCalculator';
import TrainingPlan from './components/TrainingPlan';
import TransactionDialog from './components/TransactionDialog';
import FixedExpenseDialog from './components/FixedExpenseDialog';
import SettingsDialog from './components/SettingsDialog';

import {
  useGoogleAuth,
  useTransactions,
  useFixedExpenses,
  useAllFixedExpenses,
  useAllUserFixedExpenses,
  useCustomCategories,
  useSyncedCycleSettings,
  useWeeklyCap,
} from './hooks/useFirebase';
import { useGuestTransactions, useGuestFixedExpenses, useGuestAllFixedExpenses, useGuestAllUserFixedExpenses } from './hooks/useGuestData';
import { getCycleRange, getCurrentCycle } from './hooks/useCycleSettings';

const isGuestMode = new URLSearchParams(window.location.search).has('guest');

function App({ darkMode, onToggleDarkMode }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // ── Auth ────────────────────────────────────────────────────────────────────
  const { user, loading: authLoading, signInWithGoogle, logOut } = useGoogleAuth();
  const uid = isGuestMode ? null : user?.uid;

  // ── Cycle settings — synced to Firestore for cross-device consistency ───────
  const { cycleStartDay, setCycleStartDay } = useSyncedCycleSettings(uid);
  const [currentMonth, setCurrentMonth] = useState(() => getCurrentCycle(cycleStartDay).month);
  const [currentYear,  setCurrentYear]  = useState(() => getCurrentCycle(cycleStartDay).year);

  // ── Firebase data ───────────────────────────────────────────────────────────
  const {
    transactions: firebaseTransactions,
    addTransaction: firebaseAddTransaction,
    updateTransaction: firebaseUpdateTransaction,
    deleteTransaction: firebaseDeleteTransaction,
    deleteTransactionsByRange: firebaseDeleteTxByRange,
  } = useTransactions(uid);

  const {
    fixedExpenses: firebaseFixedExpenses,
    addFixedExpense: firebaseAddFixedExpense,
    updateFixedExpense: firebaseUpdateFixedExpense,
    deleteFixedExpense: firebaseDeleteFixedExpense,
    deleteFixedExpensesByRange: firebaseDeleteFixedByRange,
  } = useFixedExpenses(uid, currentMonth, currentYear);

  const { customCategories, addCategory, removeCategory } = useCustomCategories(uid);
  const { weeklyCap, setWeeklyCap } = useWeeklyCap(uid);

  // ── Yearly fixed expenses (all months for current year) ─────────────────────
  const firebaseYearlyFixed = useAllFixedExpenses(uid, currentYear);
  const guestYearlyFixed    = useGuestAllFixedExpenses(currentYear);
  const allFixedExpenses    = isGuestMode ? guestYearlyFixed : firebaseYearlyFixed;

  // ── All fixed expenses across all months/years (for copy-from feature) ───────
  const firebaseAllUserFixed = useAllUserFixedExpenses(uid);
  const guestAllUserFixed    = useGuestAllUserFixedExpenses();
  const allUserFixedExpenses = isGuestMode ? guestAllUserFixed : firebaseAllUserFixed;

  // ── Guest data ──────────────────────────────────────────────────────────────
  const {
    transactions: guestTransactions,
    addTransaction: guestAddTransaction,
    updateTransaction: guestUpdateTransaction,
    deleteTransaction: guestDeleteTransaction,
    deleteTransactionsByRange: guestDeleteTxByRange,
  } = useGuestTransactions();

  const {
    fixedExpenses: guestFixedExpenses,
    addFixedExpense: guestAddFixedExpense,
    updateFixedExpense: guestUpdateFixedExpense,
    deleteFixedExpense: guestDeleteFixedExpense,
    deleteFixedExpensesByRange: guestDeleteFixedByRange,
  } = useGuestFixedExpenses(currentMonth, currentYear);

  // ── Active data source ──────────────────────────────────────────────────────
  const transactions            = isGuestMode ? guestTransactions       : firebaseTransactions;
  const fixedExpenses           = isGuestMode ? guestFixedExpenses      : firebaseFixedExpenses;
  const addTransaction          = isGuestMode ? guestAddTransaction      : firebaseAddTransaction;
  const updateTransaction       = isGuestMode ? guestUpdateTransaction   : firebaseUpdateTransaction;
  const deleteTransaction       = isGuestMode ? guestDeleteTransaction   : firebaseDeleteTransaction;
  const deleteTransactionsByRange = isGuestMode ? guestDeleteTxByRange  : firebaseDeleteTxByRange;
  const addFixedExpense         = isGuestMode ? guestAddFixedExpense     : firebaseAddFixedExpense;
  const updateFixedExpense      = isGuestMode ? guestUpdateFixedExpense  : firebaseUpdateFixedExpense;
  const deleteFixedExpense      = isGuestMode ? guestDeleteFixedExpense  : firebaseDeleteFixedExpense;
  const deleteFixedExpensesByRange = isGuestMode ? guestDeleteFixedByRange : firebaseDeleteFixedByRange;

  // ── UI state ────────────────────────────────────────────────────────────────
  const [currentTab, setCurrentTab] = useState(0);
  const [currentPage, setCurrentPage] = useState('main'); // 'main' | 'savings' | 'fuel' | 'training'

  // Dialog state
  const [txDialogOpen,      setTxDialogOpen]      = useState(false);
  const [fixedDialogOpen,   setFixedDialogOpen]   = useState(false);
  const [settingsDialogOpen,setSettingsDialogOpen] = useState(false);
  const [editingTransaction,  setEditingTransaction]   = useState(null);
  const [editingFixedExpense, setEditingFixedExpense]  = useState(null);

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const showSnack = (message, severity = 'success') => setSnackbar({ open: true, message, severity });

  // ── Cycle-filtered transactions ─────────────────────────────────────────────
  const monthTransactions = useMemo(() => {
    const { start, end } = getCycleRange(currentYear, currentMonth, cycleStartDay);
    return transactions.filter((tx) => {
      const d = new Date(tx.date);
      return d >= start && d < end;
    });
  }, [transactions, currentMonth, currentYear, cycleStartDay]);

  // ── Totals ──────────────────────────────────────────────────────────────────
  const totals = useMemo(() => {
    const income = monthTransactions
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const variableExpenses = monthTransactions
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const fixedTotal    = fixedExpenses.reduce((sum, f) => sum + f.amount, 0);
    const totalExpenses = variableExpenses + fixedTotal;
    const savings       = income - totalExpenses;
    return { income, variableExpenses, totalExpenses, savings };
  }, [monthTransactions, fixedExpenses]);

  // ── Month nav ───────────────────────────────────────────────────────────────
  const handlePrevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear((y) => y - 1); }
    else setCurrentMonth((m) => m - 1);
  };
  const handleNextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear((y) => y + 1); }
    else setCurrentMonth((m) => m + 1);
  };

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleSaveTransaction = async (data) => {
    try {
      if (data.id) { await updateTransaction(data.id, data); showSnack('Transaction updated'); }
      else         { await addTransaction(data);              showSnack('Transaction added');   }
      setEditingTransaction(null);
    } catch { showSnack('Error saving transaction', 'error'); }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try { await deleteTransaction(id); showSnack('Transaction deleted'); }
    catch { showSnack('Error deleting transaction', 'error'); }
  };

  const handleSaveFixedExpense = async (data) => {
    try {
      if (data.id) { await updateFixedExpense(data.id, data); showSnack('Fixed expense updated'); }
      else         { await addFixedExpense(data);              showSnack('Fixed expense added');   }
      setEditingFixedExpense(null);
    } catch { showSnack('Error saving fixed expense', 'error'); }
  };

  const handleDeleteFixedExpense = async (id) => {
    if (!window.confirm('Delete this fixed expense?')) return;
    try { await deleteFixedExpense(id); showSnack('Fixed expense deleted'); }
    catch { showSnack('Error deleting fixed expense', 'error'); }
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify({ transactions, fixedExpenses }, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), { href: url, download: `kakeibo_backup_${new Date().toISOString().split('T')[0]}.json` });
    a.click();
    URL.revokeObjectURL(url);
    showSnack('Data exported');
  };

  const handleImportData = async (data) => {
    try {
      for (const tx  of (data.transactions  || [])) await addTransaction(tx);
      for (const exp of (data.fixedExpenses || [])) await addFixedExpense(exp);
      showSnack('Data imported');
    } catch { showSnack('Error importing data', 'error'); }
  };

  const handleCycleStartDayChange = (newDay) => {
    setCycleStartDay(newDay);
    const { month, year } = getCurrentCycle(newDay);
    setCurrentMonth(month);
    setCurrentYear(year);
    showSnack(`Cycle start day updated to ${newDay}`);
  };

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (!isGuestMode && authLoading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'background.default' }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  // ── Login screen ────────────────────────────────────────────────────────────
  if (!isGuestMode && !user) {
    return <PinScreen onSignInWithGoogle={signInWithGoogle} />;
  }

  // ── Main app ────────────────────────────────────────────────────────────────
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      {isGuestMode && (
        <Box sx={{ backgroundColor: 'warning.main', color: 'warning.contrastText', py: 0.75, px: 2,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, fontSize: '0.85rem', fontWeight: 500 }}>
          <VisibilityOutlined fontSize="small" />
          Guest Mode — pre-filled with demo data. Changes are temporary and won't be saved.
        </Box>
      )}

      <Header
        onSettingsClick={() => setSettingsDialogOpen(true)}
        onLogout={logOut}
        isGuestMode={isGuestMode}
        user={user}
        onOpenSavingsCalc={() => setCurrentPage('savings')}
        onOpenFuelCalc={() => setCurrentPage('fuel')}
        onOpenTrainingPlan={() => setCurrentPage('training')}
      />

      {currentPage === 'savings' && (
        <SavingsCalculator onBack={() => setCurrentPage('main')} />
      )}
      {currentPage === 'fuel' && (
        <FuelCalculator onBack={() => setCurrentPage('main')} />
      )}
      {currentPage === 'training' && (
        <TrainingPlan onBack={() => setCurrentPage('main')} />
      )}

      <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 4 }, display: currentPage !== 'main' ? 'none' : undefined }}>
        <Dashboard
          currentMonth={currentMonth} currentYear={currentYear} cycleStartDay={cycleStartDay}
          onPrevMonth={handlePrevMonth} onNextMonth={handleNextMonth}
          onGoToMonth={(month, year) => { setCurrentMonth(month); setCurrentYear(year); }}
          totalIncome={totals.income} variableExpenses={totals.variableExpenses}
          totalExpenses={totals.totalExpenses} savings={totals.savings}
        />

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={currentTab} onChange={(_, v) => setCurrentTab(v)}
            variant="scrollable" scrollButtons="auto">
            <Tab label="Transactions" />
            <Tab label="Income" />
            <Tab label="Fixed Expenses" />
            <Tab label="Weekly" />
            <Tab label="Categories" />
            <Tab label="Yearly" />
          </Tabs>
        </Box>

        {currentTab === 0 && (
          <TransactionList transactions={monthTransactions} onEdit={(tx) => { setEditingTransaction(tx); setTxDialogOpen(true); }} onDelete={handleDeleteTransaction} />
        )}
        {currentTab === 1 && (
          <IncomeView transactions={monthTransactions} />
        )}
        {currentTab === 2 && (
          <FixedExpenses
            fixedExpenses={fixedExpenses}
            onAdd={() => { setEditingFixedExpense(null); setFixedDialogOpen(true); }}
            onEdit={(exp) => { setEditingFixedExpense(exp); setFixedDialogOpen(true); }}
            onDelete={handleDeleteFixedExpense}
            customCategories={customCategories}
          />
        )}
        {currentTab === 3 && (
          <WeeklySummary
            transactions={monthTransactions}
            currentMonth={currentMonth}
            currentYear={currentYear}
            cycleStartDay={cycleStartDay}
            weeklyCapFirebase={weeklyCap}
            onWeeklyCapChange={setWeeklyCap}
            isGuestMode={isGuestMode}
          />
        )}
        {currentTab === 4 && (
          <CategoriesBreakdown transactions={monthTransactions} fixedExpenses={fixedExpenses} customCategories={customCategories} />
        )}
        {currentTab === 5 && (
          <YearlyView transactions={transactions} allFixedExpenses={allFixedExpenses} currentYear={currentYear} cycleStartDay={cycleStartDay} />
        )}
      </Container>

      <Fab color="primary" aria-label="add"
        onClick={() => { setEditingTransaction(null); setTxDialogOpen(true); }}
        sx={{ position: 'fixed', bottom: { xs: 16, sm: 32 }, right: { xs: 16, sm: 32 }, display: currentPage !== 'main' ? 'none' : undefined }}>
        <Add />
      </Fab>

      <TransactionDialog
        open={txDialogOpen}
        onClose={() => { setTxDialogOpen(false); setEditingTransaction(null); }}
        onSave={handleSaveTransaction}
        editingTransaction={editingTransaction}
        customCategories={customCategories}
      />

      <FixedExpenseDialog
        open={fixedDialogOpen}
        onClose={() => { setFixedDialogOpen(false); setEditingFixedExpense(null); }}
        onSave={handleSaveFixedExpense}
        editingExpense={editingFixedExpense}
        customCategories={customCategories}
        historicalExpenses={allUserFixedExpenses}
        currentMonth={currentMonth}
        currentYear={currentYear}
      />

      <SettingsDialog
        open={settingsDialogOpen}
        onClose={() => setSettingsDialogOpen(false)}
        onExportData={handleExportData}
        onImportData={handleImportData}
        onDeleteByRange={async (startDate, endDate, types) => {
          try {
            if (types.transactions)   await deleteTransactionsByRange(startDate, endDate);
            if (types.fixedExpenses)  await deleteFixedExpensesByRange(startDate, endDate);
            showSnack('Data deleted for selected range');
          } catch { showSnack('Error deleting data', 'error'); }
        }}
        cycleStartDay={cycleStartDay}
        onCycleStartDayChange={handleCycleStartDayChange}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        isGuestMode={isGuestMode}
        customCategories={customCategories}
        onAddCategory={addCategory}
        onRemoveCategory={removeCategory}
      />

      <Snackbar open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbar((s) => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default App;
