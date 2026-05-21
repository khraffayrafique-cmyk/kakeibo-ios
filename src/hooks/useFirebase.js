import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  setDoc,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import {
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { db, auth } from '../config/firebase';
import { initialTransactions, initialFixedExpenses } from '../data/initialData';

// ─── Auth ────────────────────────────────────────────────────────────────────
// iOS / Capacitor: signInWithRedirect is used instead of signInWithPopup
// because WKWebView blocks popup windows. The redirect flow opens the Google
// OAuth page in the same WebView and Firebase catches the result on return.
export const useGoogleAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Watch auth state changes
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    // 2. Pick up the result after a redirect sign-in returns
    getRedirectResult(auth).catch(() => {
      // Ignore — no redirect in progress
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    // Opens Google login in-page; Firebase resumes the app and fires onAuthStateChanged
    await signInWithRedirect(auth, provider);
  }, []);

  const logOut = useCallback(async () => {
    await signOut(auth);
  }, []);

  return { user, loading, signInWithGoogle, logOut };
};

// ─── Transactions ────────────────────────────────────────────────────────────
export const useTransactions = (userId) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    const q = query(collection(db, 'transactions'), where('userId', '==', userId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userId]);

  const addTransaction = useCallback(async (transaction) => {
    if (!userId) return;
    const { id, ...txData } = transaction;
    await addDoc(collection(db, 'transactions'), {
      ...txData,
      userId,
      createdAt: new Date().toISOString(),
    });
  }, [userId]);

  const updateTransaction = useCallback(async (id, data) => {
    await updateDoc(doc(db, 'transactions', id), data);
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    await deleteDoc(doc(db, 'transactions', id));
  }, []);

  const deleteTransactionsByRange = useCallback(async (startDate, endDate) => {
    if (!userId) return;
    const { getDocs } = await import('firebase/firestore');
    const q = query(collection(db, 'transactions'), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    for (const d of snapshot.docs) {
      const { date } = d.data();
      if (date >= startDate && date <= endDate) {
        await deleteDoc(doc(db, 'transactions', d.id));
      }
    }
  }, [userId]);

  const initializeWithSampleData = useCallback(async () => {
    if (!userId) return;
    const q = query(collection(db, 'transactions'), where('userId', '==', userId));
    const { getDocs } = await import('firebase/firestore');
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      for (const tx of initialTransactions) {
        const { id, ...txData } = tx;
        await addDoc(collection(db, 'transactions'), {
          ...txData,
          userId,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }, [userId]);

  return { transactions, loading, addTransaction, updateTransaction, deleteTransaction, deleteTransactionsByRange, initializeWithSampleData };
};

// ─── Fixed Expenses (month + year scoped) ────────────────────────────────────
export const useFixedExpenses = (userId, month, year) => {
  const [fixedExpenses, setFixedExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || month == null || year == null) return;
    const q = query(
      collection(db, 'fixedExpenses'),
      where('userId', '==', userId),
      where('month', '==', month),
      where('year',  '==', year),
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setFixedExpenses(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userId, month, year]);

  // Adds to current month/year unless the expense already carries month+year
  const addFixedExpense = useCallback(async (expense) => {
    if (!userId) return;
    const { id, ...expData } = expense;
    await addDoc(collection(db, 'fixedExpenses'), {
      ...expData,
      userId,
      month: expData.month ?? month,
      year:  expData.year  ?? year,
      createdAt: new Date().toISOString(),
    });
  }, [userId, month, year]);

  const updateFixedExpense = useCallback(async (id, data) => {
    const { id: _id, ...updateData } = data;
    await updateDoc(doc(db, 'fixedExpenses', id), updateData);
  }, []);

  const deleteFixedExpense = useCallback(async (id) => {
    await deleteDoc(doc(db, 'fixedExpenses', id));
  }, []);

  // Delete all fixed expenses whose month/year falls within a date range
  const deleteFixedExpensesByRange = useCallback(async (startDate, endDate) => {
    if (!userId) return;
    const { getDocs } = await import('firebase/firestore');
    const q = query(collection(db, 'fixedExpenses'), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    const start = new Date(startDate);
    const end   = new Date(endDate);
    const startMY = new Date(start.getFullYear(), start.getMonth(), 1);
    const endMY   = new Date(end.getFullYear(),   end.getMonth(),   1);
    for (const d of snapshot.docs) {
      const { month: m, year: y } = d.data();
      if (m == null || y == null) continue;
      const expMY = new Date(y, m, 1);
      if (expMY >= startMY && expMY <= endMY) {
        await deleteDoc(doc(db, 'fixedExpenses', d.id));
      }
    }
  }, [userId]);

  const initializeWithSampleData = useCallback(async () => {}, []);

  return { fixedExpenses, loading, addFixedExpense, updateFixedExpense, deleteFixedExpense, deleteFixedExpensesByRange, initializeWithSampleData };
};

// ─── All Fixed Expenses for a Year (for Yearly view) ─────────────────────────
// Queries by userId only (no index needed) and filters by year client-side.
export const useAllFixedExpenses = (userId, year) => {
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    if (!userId || year == null) return;
    const q = query(collection(db, 'fixedExpenses'), where('userId', '==', userId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const all = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setExpenses(all.filter((e) => e.year === year));
    });
    return () => unsubscribe();
  }, [userId, year]);

  return expenses;
};

// ─── All Fixed Expenses for a User (all months/years, for copy-from feature) ──
export const useAllUserFixedExpenses = (userId) => {
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    if (!userId) return;
    const q = query(collection(db, 'fixedExpenses'), where('userId', '==', userId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setExpenses(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, [userId]);

  return expenses;
};

// ─── Custom Categories ────────────────────────────────────────────────────────
export const useCustomCategories = (userId) => {
  const [customCategories, setCustomCategories] = useState([]);

  useEffect(() => {
    if (!userId) return;
    const userDocRef = doc(db, 'users', userId);
    const unsubscribe = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        setCustomCategories(snap.data().customCategories || []);
      }
    });
    return () => unsubscribe();
  }, [userId]);

  const addCategory = useCallback(async (category) => {
    if (!userId) return;
    const newCat = { id: `custom-${Date.now()}`, ...category };
    await setDoc(doc(db, 'users', userId), { customCategories: arrayUnion(newCat) }, { merge: true });
  }, [userId]);

  const removeCategory = useCallback(async (cat) => {
    if (!userId) return;
    await setDoc(doc(db, 'users', userId), { customCategories: arrayRemove(cat) }, { merge: true });
  }, [userId]);

  return { customCategories, addCategory, removeCategory };
};

// ─── Weekly Expense Cap ───────────────────────────────────────────────────────
// Stored in users/{userId}.weeklyExpenseCap (same doc as cycleStartDay)
export const useWeeklyCap = (userId) => {
  const [weeklyCap, setWeeklyCapState] = useState(0);

  useEffect(() => {
    if (!userId) return;
    const userDocRef = doc(db, 'users', userId);
    const unsubscribe = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        const cap = snap.data().weeklyExpenseCap;
        if (cap != null) setWeeklyCapState(cap);
      }
    });
    return () => unsubscribe();
  }, [userId]);

  const setWeeklyCap = useCallback(async (cap) => {
    setWeeklyCapState(cap);
    if (userId) {
      await setDoc(doc(db, 'users', userId), { weeklyExpenseCap: cap }, { merge: true });
    }
  }, [userId]);

  return { weeklyCap, setWeeklyCap };
};

// ─── Synced Cycle Settings ────────────────────────────────────────────────────
// Stores cycleStartDay in Firestore (users/{userId}.cycleStartDay) so it
// syncs across all devices. Falls back to localStorage for guest mode.
const CYCLE_LS_KEY = 'kakeibo_cycle_start_day';

const parseDay = (val) => {
  const n = parseInt(val, 10);
  return Number.isInteger(n) && n >= 1 && n <= 28 ? n : 1;
};

export const useSyncedCycleSettings = (userId) => {
  const [cycleStartDay, setCycleStartDayState] = useState(() =>
    parseDay(localStorage.getItem(CYCLE_LS_KEY))
  );

  // Listen to Firestore — updates state on any device that changes the value
  useEffect(() => {
    if (!userId) return;
    const userDocRef = doc(db, 'users', userId);
    const unsubscribe = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        const day = snap.data().cycleStartDay;
        if (day) {
          const parsed = parseDay(day);
          setCycleStartDayState(parsed);
          localStorage.setItem(CYCLE_LS_KEY, String(parsed)); // keep local cache in sync
        }
      }
    });
    return () => unsubscribe();
  }, [userId]);

  const setCycleStartDay = useCallback(async (day) => {
    const parsed = parseDay(day);
    localStorage.setItem(CYCLE_LS_KEY, String(parsed));
    setCycleStartDayState(parsed);
    if (userId) {
      // Write to Firestore — other devices will pick it up via onSnapshot
      await setDoc(doc(db, 'users', userId), { cycleStartDay: parsed }, { merge: true });
    }
  }, [userId]);

  return { cycleStartDay, setCycleStartDay };
};
