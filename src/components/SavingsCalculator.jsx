import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Switch, FormControlLabel,
  Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, TableFooter, Paper, Divider, Alert, InputAdornment, Select,
  MenuItem, FormControl, InputLabel, useTheme, useMediaQuery, LinearProgress,
  Chip, Tooltip,
} from '@mui/material';
import {
  Add, DeleteOutline, ArrowBack, RestartAlt, CreditCard,
  Verified, ThumbUp, Info, Warning, AccountBalanceWallet,
  ReceiptLong, AccountBalance, BarChart,
} from '@mui/icons-material';

/* ─────────────────────────────────────────
   Constants
───────────────────────────────────────── */
const MONTHS      = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const STORAGE_KEY = 'kakeibo_savings_calc_v1';

const fmt     = (v) => '₨ ' + Math.round(v).toLocaleString();
const fmtSign = (v) => (v >= 0 ? '+' : '') + fmt(v);

// Safe coercion: '' / null / NaN → 0, otherwise parse as number
const n = (v) => (v === '' || v == null) ? 0 : +v || 0;

/* ─────────────────────────────────────────
   Default state
───────────────────────────────────────── */
const DEFAULT_STATE = {
  defaultIncome: 100000,
  startMonth: 0,          // 0 = January, the month calculations begin from
  varIncome: false,
  varExpense: false,
  monthlyIncomeOverrides:  Array(12).fill(null),
  monthlyExpenseOverrides: Array(12).fill(null),
  expenses: [
    { id: 1, name: 'Rent',            amount: 30000, months: 0 },
    { id: 2, name: 'Electricity Bill', amount: 5000,  months: 0 },
    { id: 3, name: 'Internet',         amount: 3000,  months: 0 },
    { id: 4, name: 'Car Payment',      amount: 15000, months: 0 },
  ],
  loans: [],
  _nextExpId:  5,
  _nextLoanId: 1,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch { return DEFAULT_STATE; }
}

/* ─────────────────────────────────────────
   Health rating
───────────────────────────────────────── */
function getHealth(rate) {
  if (rate >= 20) return { sev: 'success', icon: <Verified />, title: 'Excellent savings rate!',   desc: `You're saving ${rate.toFixed(1)}% of your income — above the recommended 20%. Keep it up!` };
  if (rate >= 10) return { sev: 'info',    icon: <ThumbUp />,  title: 'Good progress',             desc: `A ${rate.toFixed(1)}% savings rate is solid. Aim for 20%+ by trimming discretionary spend.` };
  if (rate >  0)  return { sev: 'warning', icon: <Info />,     title: 'Room to improve',           desc: `Saving ${rate.toFixed(1)}% is a start, but 20% is the recommended minimum for financial security.` };
  return                 { sev: 'error',   icon: <Warning />,  title: 'Spending exceeds income',   desc: 'Your expenses are higher than your income. Review your biggest costs or increase income.' };
}

/* ─────────────────────────────────────────
   Bar Chart (CSS-based)
───────────────────────────────────────── */
const MonthlyBarChart = ({ data }) => {
  const theme = useTheme();
  const maxVal = Math.max(...data.map(d => Math.max(d.income, d.exp, Math.abs(d.savings))), 1);
  const H = 160;

  return (
    <Box>
      {/* Legend */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        {[
          { color: theme.palette.primary.main, label: 'Income' },
          { color: theme.palette.action.disabled, label: 'Expenses' },
          { color: theme.palette.success.main, label: 'Saved' },
          { color: theme.palette.error.main, label: 'Deficit' },
        ].map(({ color, label }) => (
          <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '2px', backgroundColor: color }} />
            <Typography variant="caption" color="text.secondary">{label}</Typography>
          </Box>
        ))}
      </Box>

      {/* Bars */}
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: H + 20, borderBottom: '1px solid', borderColor: 'divider', pb: '6px', overflow: 'hidden' }}>
        {data.map((d) => {
          const iH = Math.max((d.income / maxVal) * H, 2);
          const eH = Math.max((d.exp    / maxVal) * H, 2);
          const sH = Math.max((Math.abs(d.savings) / maxVal) * H, 2);
          const sColor = d.savings < 0 ? theme.palette.error.main : theme.palette.success.main;
          return (
            <Box key={d.month} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}>
              <Box sx={{ width: '100%', display: 'flex', gap: '1px', alignItems: 'flex-end', flex: 1 }}>
                <Tooltip title={`${d.month} Income: ${fmt(d.income)}`} arrow>
                  <Box sx={{ flex: 1, height: iH, backgroundColor: 'primary.main', borderRadius: '2px 2px 0 0', cursor: 'pointer', '&:hover': { opacity: 0.8 } }} />
                </Tooltip>
                <Tooltip title={`${d.month} Expenses: ${fmt(d.exp)}`} arrow>
                  <Box sx={{ flex: 1, height: eH, backgroundColor: 'action.disabled', borderRadius: '2px 2px 0 0', cursor: 'pointer', '&:hover': { opacity: 0.8 } }} />
                </Tooltip>
                <Tooltip title={`${d.month} Saved: ${fmt(d.savings)}`} arrow>
                  <Box sx={{ flex: 1, height: sH, backgroundColor: sColor, borderRadius: '2px 2px 0 0', cursor: 'pointer', '&:hover': { opacity: 0.8 } }} />
                </Tooltip>
              </Box>
              <Typography variant="caption" sx={{ fontSize: '9px', color: 'text.disabled', fontFamily: 'monospace' }}>{d.month}</Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

/* ─────────────────────────────────────────
   Section Header
───────────────────────────────────────── */
const SectionHeader = ({ icon: Icon, label, sub }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pt: 3, pb: 1 }}>
    <Icon sx={{ fontSize: 20, color: 'primary.main' }} />
    <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 600, letterSpacing: 1.2 }}>
      {label}
    </Typography>
    {sub && <Typography variant="caption" sx={{ ml: 'auto', color: 'text.disabled' }}>{sub}</Typography>}
  </Box>
);

/* ─────────────────────────────────────────
   Main Component
───────────────────────────────────────── */
const SavingsCalculator = ({ onBack }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [s, setS] = useState(() => loadState());

  // Persist whenever state changes
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (_) {}
  }, [s]);

  const upd = useCallback((patch) => setS((prev) => ({ ...prev, ...patch })), []);

  /* ── Calculations ── */
  const monthlyData = useMemo(() => MONTHS.map((m, i) => {
    // Months before startMonth are excluded (return zeros so indices stay stable)
    if (i < s.startMonth) return { month: m, income: 0, exp: 0, loanNet: 0, savings: 0, rate: 0, excluded: true };

    const hasIncomeOverride = s.monthlyIncomeOverrides[i] !== null && s.monthlyIncomeOverrides[i] !== '';
    const income = s.varIncome && hasIncomeOverride
      ? n(s.monthlyIncomeOverrides[i]) : n(s.defaultIncome);

    const baseExp = s.expenses.reduce((sum, e) => {
      const mo = n(e.months);
      return sum + (mo === 0 || i < mo ? n(e.amount) : 0);
    }, 0);
    const hasExpOverride = s.monthlyExpenseOverrides[i] !== null && s.monthlyExpenseOverrides[i] !== '';
    const exp = s.varExpense && hasExpOverride
      ? n(s.monthlyExpenseOverrides[i]) : baseExp;

    const loanNet = s.loans.reduce((sum, l) => {
      const start = n(l.startMonth);
      const end   = start + n(l.durationMonths) - 1;
      if (i < start || i > end) return sum;
      return sum + (l.type === 'receive' ? n(l.monthlyInstallment) : -n(l.monthlyInstallment));
    }, 0);

    const savings = income - exp + loanNet;
    const rate    = income > 0 ? (savings / income) * 100 : 0;
    return { month: m, income, exp, loanNet, savings, rate };
  }), [s]);

  const activeMonths = useMemo(() => monthlyData.filter((d) => !d.excluded), [monthlyData]);

  const totals = useMemo(() => {
    const tInc  = activeMonths.reduce((sum, d) => sum + d.income,  0);
    const tExp  = activeMonths.reduce((sum, d) => sum + d.exp,     0);
    const tLoan = activeMonths.reduce((sum, d) => sum + d.loanNet, 0);
    const tSav  = activeMonths.reduce((sum, d) => sum + d.savings, 0);
    const rate  = tInc > 0 ? (tSav / tInc) * 100 : 0;
    return { tInc, tExp, tLoan, tSav, rate };
  }, [activeMonths]);

  const health = getHealth(totals.rate);
  const defExp = s.expenses.reduce((sum, e) => sum + n(e.amount), 0);

  /* ── Expense helpers ── */
  const addExpense = () => upd({
    expenses: [...s.expenses, { id: s._nextExpId, name: '', amount: 0, months: 0 }],
    _nextExpId: s._nextExpId + 1,
  });

  const removeExpense = (id) => upd({ expenses: s.expenses.filter(e => e.id !== id) });

  const patchExpense = (id, field, val) => upd({
    expenses: s.expenses.map(e => e.id === id ? { ...e, [field]: val } : e),
  });

  /* ── Loan helpers ── */
  const addLoan = () => upd({
    loans: [...s.loans, { id: s._nextLoanId, name: 'Loan ' + s._nextLoanId, type: 'give', totalAmount: 0, monthlyInstallment: 0, startMonth: 0, durationMonths: 12 }],
    _nextLoanId: s._nextLoanId + 1,
  });

  const removeLoan = (id) => upd({ loans: s.loans.filter(l => l.id !== id) });

  const patchLoan = (id, field, val) => upd({
    loans: s.loans.map(l => l.id === id ? { ...l, [field]: val } : l),
  });

  /* ── Monthly override helpers ── */
  const setIncomeOverride  = (i, val) => { const arr = [...s.monthlyIncomeOverrides];  arr[i] = val; upd({ monthlyIncomeOverrides: arr }); };
  const setExpenseOverride = (i, val) => { const arr = [...s.monthlyExpenseOverrides]; arr[i] = val; upd({ monthlyExpenseOverrides: arr }); };

  /* ── Reset ── */
  const handleReset = () => {
    if (!window.confirm('Reset all calculator data? This cannot be undone.')) return;
    localStorage.removeItem(STORAGE_KEY);
    setS(DEFAULT_STATE);
  };

  /* ── 50/30/20 ── */
  const avgInc   = totals.tInc  / 12;
  const avgExp   = totals.tExp  / 12;
  const avgSav   = totals.tSav  / 12;
  const avgWants = Math.max(0, avgInc - avgExp - Math.max(0, avgSav));
  const needsPct = avgInc > 0 ? Math.min((avgExp   / avgInc) * 100, 999) : 0;
  const wantsPct = avgInc > 0 ? Math.min((avgWants / avgInc) * 100, 999) : 0;
  const savePct  = avgInc > 0 ? Math.max(0, (avgSav / avgInc) * 100) : 0;

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default', pb: 8 }}>

      {/* ── Top bar ── */}
      <Box sx={{
        position: 'sticky', top: 0, zIndex: 10,
        backgroundColor: 'background.paper',
        borderBottom: '1px solid', borderColor: 'divider',
        px: { xs: 2, sm: 3 }, py: 1.5,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton size="small" onClick={onBack} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <ArrowBack fontSize="small" />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: 15, sm: 18 } }}>
            💰 Savings Calculator
          </Typography>
        </Box>
        <Tooltip title="Reset all data">
          <IconButton size="small" onClick={handleReset} sx={{ color: 'text.secondary' }}>
            <RestartAlt fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ maxWidth: 960, mx: 'auto', px: { xs: 2, sm: 3 }, pt: 2 }}>

        {/* ── Health Banner ── */}
        <Alert severity={health.sev} icon={health.icon} sx={{ mb: 2, borderRadius: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>{health.title}</Typography>
          <Typography variant="caption">{health.desc}</Typography>
        </Alert>

        {/* ══ 01 INCOME ══ */}
        <SectionHeader icon={AccountBalanceWallet} label="01 — Income" />
        <Card sx={{ mb: 1.5 }}>
          <CardContent>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <TextField
                label="Monthly salary / income"
                type="number"
                value={s.defaultIncome}
                onChange={(e) => upd({ defaultIncome: e.target.value })}
                size="small"
                sx={{ maxWidth: 260 }}
                InputProps={{ startAdornment: <InputAdornment position="start">₨</InputAdornment> }}
                inputProps={{ min: 0, step: 1000 }}
                helperText="Your primary monthly take-home pay"
              />

              {/* Starting month */}
              <FormControl size="small" sx={{ minWidth: 160 }}>
                <InputLabel>Starting from</InputLabel>
                <Select
                  value={s.startMonth}
                  label="Starting from"
                  onChange={(e) => upd({ startMonth: parseInt(e.target.value) })}
                >
                  {MONTHS_FULL.map((m, i) => (
                    <MenuItem key={m} value={i}>{m}</MenuItem>
                  ))}
                </Select>
                <Typography variant="caption" sx={{ px: 1.5, pt: 0.5, color: 'text.disabled' }}>
                  Calculate from this month
                </Typography>
              </FormControl>

              <FormControlLabel
                control={
                  <Switch
                    checked={s.varIncome}
                    onChange={(e) => upd({ varIncome: e.target.checked })}
                    size="small"
                  />
                }
                label={<Typography variant="body2">Different income per month</Typography>}
                sx={{ mt: 0.5 }}
              />
            </Box>

            {s.varIncome && (
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 1.5, mt: 2 }}>
                {MONTHS_FULL.map((name, i) => (
                  <Box key={name} sx={{ backgroundColor: 'action.hover', borderRadius: 1, p: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary', display: 'block', mb: 1 }}>{name}</Typography>
                    <TextField
                      type="number"
                      value={s.monthlyIncomeOverrides[i] ?? s.defaultIncome}
                      onChange={(e) => setIncomeOverride(i, e.target.value)}
                      size="small"
                      fullWidth
                      InputProps={{ startAdornment: <InputAdornment position="start">₨</InputAdornment> }}
                      inputProps={{ min: 0, step: 1000 }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>

        {/* ══ 02 EXPENSES ══ */}
        <SectionHeader icon={ReceiptLong} label="02 — Monthly Expenses" sub={defExp > 0 ? fmt(defExp) + ' / mo' : undefined} />
        <Card sx={{ mb: 1.5 }}>
          <CardContent>
            {/* Column headers */}
            <Box sx={{ display: 'flex', gap: 1, pb: 1, mb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant="caption" sx={{ width: 160, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 600 }}>Category</Typography>
              <Typography variant="caption" sx={{ flex: 1, color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 600 }}>Amount / month</Typography>
              <Typography variant="caption" sx={{ width: 100, textAlign: 'center', color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 600 }}>Ends after</Typography>
              <Box sx={{ width: 36 }} />
            </Box>

            {s.expenses.map((exp) => (
              <Box key={exp.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <TextField
                  value={exp.name}
                  onChange={(e) => patchExpense(exp.id, 'name', e.target.value)}
                  placeholder="e.g. Rent"
                  size="small"
                  sx={{ width: 160, flexShrink: 0 }}
                />
                <TextField
                  type="number"
                  value={exp.amount}
                  onChange={(e) => patchExpense(exp.id, 'amount', e.target.value)}
                  size="small"
                  sx={{ flex: 1 }}
                  InputProps={{ startAdornment: <InputAdornment position="start">₨</InputAdornment> }}
                  inputProps={{ min: 0, step: 500 }}
                />
                <TextField
                  type="number"
                  value={exp.months}
                  onChange={(e) => patchExpense(exp.id, 'months', e.target.value)}
                  size="small"
                  sx={{ width: 100, flexShrink: 0 }}
                  inputProps={{ min: 0, max: 12, step: 1 }}
                  helperText={exp.months === 0 ? 'Always' : `${exp.months} mo`}
                  FormHelperTextProps={{ sx: { mx: 0, textAlign: 'center' } }}
                />
                <IconButton size="small" onClick={() => removeExpense(exp.id)} sx={{ color: 'text.disabled', '&:hover': { color: 'error.main', backgroundColor: 'error.light' } }}>
                  <DeleteOutline fontSize="small" />
                </IconButton>
              </Box>
            ))}

            <Button startIcon={<Add />} size="small" onClick={addExpense} sx={{ mt: 0.5 }}>
              Add category
            </Button>

            <Divider sx={{ my: 2 }} />

            <FormControlLabel
              control={<Switch checked={s.varExpense} onChange={(e) => upd({ varExpense: e.target.checked })} size="small" />}
              label={<Typography variant="body2">Override expenses for specific months</Typography>}
            />

            {s.varExpense && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, mb: 1 }}>
                  Enter a total expense override for any month (e.g. Eid, travel)
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 1.5 }}>
                  {MONTHS_FULL.map((name, i) => (
                    <Box key={name} sx={{ backgroundColor: 'action.hover', borderRadius: 1, p: 1.5 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary', display: 'block', mb: 1 }}>{name}</Typography>
                      <TextField
                        type="number"
                        value={s.monthlyExpenseOverrides[i] ?? defExp}
                        onChange={(e) => setExpenseOverride(i, e.target.value)}
                        size="small"
                        fullWidth
                        InputProps={{ startAdornment: <InputAdornment position="start">₨</InputAdornment> }}
                        inputProps={{ min: 0, step: 1000 }}
                      />
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* ══ 03 LOANS ══ */}
        <SectionHeader icon={AccountBalance} label="03 — Loans & Installments" />

        {s.loans.map((loan) => {
          const active = Math.max(0, Math.min(n(loan.durationMonths), 12 - n(loan.startMonth)));
          const impact = n(loan.monthlyInstallment) * active;
          return (
            <Card key={loan.id} sx={{ mb: 1.5, overflow: 'hidden' }}>
              {/* Loan header */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.5, backgroundColor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap' }}>
                <CreditCard sx={{ fontSize: 18, color: 'primary.main' }} />
                <TextField
                  value={loan.name}
                  onChange={(e) => patchLoan(loan.id, 'name', e.target.value)}
                  variant="standard"
                  size="small"
                  placeholder="Loan name"
                  sx={{ flex: 1, minWidth: 120, '& input': { fontWeight: 600, fontSize: 15 } }}
                  InputProps={{ disableUnderline: false }}
                />
                <Chip
                  label={loan.type === 'give' ? 'You Pay' : 'You Receive'}
                  size="small"
                  color={loan.type === 'give' ? 'error' : 'success'}
                  variant="outlined"
                  sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                />
                <Box sx={{ display: 'flex', gap: 0.5, ml: 'auto' }}>
                  {['receive', 'give'].map((t) => (
                    <Button
                      key={t}
                      size="small"
                      variant={loan.type === t ? 'contained' : 'outlined'}
                      color={t === 'give' ? 'error' : 'success'}
                      onClick={() => patchLoan(loan.id, 'type', t)}
                      sx={{ minWidth: 0, px: 1.5, py: 0.5, fontSize: '0.75rem' }}
                    >
                      {t === 'give' ? 'Pay' : 'Receive'}
                    </Button>
                  ))}
                </Box>
                <IconButton size="small" onClick={() => removeLoan(loan.id)} sx={{ '&:hover': { color: 'error.main' } }}>
                  <DeleteOutline fontSize="small" />
                </IconButton>
              </Box>

              {/* Loan body */}
              <CardContent>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
                  <TextField
                    label="Total amount"
                    type="number"
                    value={loan.totalAmount || ''}
                    onChange={(e) => patchLoan(loan.id, 'totalAmount', e.target.value)}
                    size="small"
                    InputProps={{ startAdornment: <InputAdornment position="start">₨</InputAdornment> }}
                    inputProps={{ min: 0, step: 5000 }}
                  />
                  <TextField
                    label="Monthly installment"
                    type="number"
                    value={loan.monthlyInstallment || ''}
                    onChange={(e) => patchLoan(loan.id, 'monthlyInstallment', e.target.value)}
                    size="small"
                    InputProps={{ startAdornment: <InputAdornment position="start">₨</InputAdornment> }}
                    inputProps={{ min: 0, step: 1000 }}
                  />
                  <TextField
                    label="Duration (months)"
                    type="number"
                    value={loan.durationMonths || ''}
                    onChange={(e) => patchLoan(loan.id, 'durationMonths', e.target.value)}
                    size="small"
                    inputProps={{ min: 1, max: 360, step: 1 }}
                  />
                  <FormControl size="small">
                    <InputLabel>Starting month</InputLabel>
                    <Select
                      value={loan.startMonth}
                      label="Starting month"
                      onChange={(e) => patchLoan(loan.id, 'startMonth', parseInt(e.target.value))}
                    >
                      {MONTHS_FULL.map((m, i) => <MenuItem key={m} value={i}>{m}</MenuItem>)}
                    </Select>
                  </FormControl>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, backgroundColor: 'action.hover', borderRadius: 1, gridColumn: { sm: 'span 2', md: 'span 2' } }}>
                    <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.disabled' }}>Impact this year</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: loan.type === 'give' ? 'error.main' : 'success.main', fontFamily: 'monospace' }}>
                      {loan.type === 'give' ? '− ' : '+ '}{fmt(impact)}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          );
        })}

        <Button
          variant="outlined"
          startIcon={<Add />}
          onClick={addLoan}
          sx={{ mb: 2, borderRadius: 5 }}
        >
          Add Loan
        </Button>

        {/* ══ 04 RESULTS ══ */}
        <SectionHeader
          icon={BarChart}
          label="04 — Results"
          sub={s.startMonth > 0 ? `${MONTHS_FULL[s.startMonth]} – December (${12 - s.startMonth} months)` : 'Full year (12 months)'}
        />

        {/* Stat cards */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 1.5, mb: 1.5 }}>
          {/* Total Income */}
          <Card sx={{ borderTop: '3px solid', borderTopColor: 'primary.main' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1, color: 'text.secondary', fontWeight: 600 }}>Total Income</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main', fontFamily: 'monospace', fontSize: { xs: '0.9rem', sm: '1.1rem' } }}>{fmt(totals.tInc)}</Typography>
              <Typography variant="caption" color="text.disabled">{fmt(totals.tInc / 12)} avg / mo</Typography>
            </CardContent>
          </Card>

          {/* Total Expenses */}
          <Card sx={{ borderTop: '3px solid', borderTopColor: 'warning.main' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1, color: 'text.secondary', fontWeight: 600 }}>Total Expenses</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: 'warning.main', fontFamily: 'monospace', fontSize: { xs: '0.9rem', sm: '1.1rem' } }}>{fmt(totals.tExp)}</Typography>
              <Typography variant="caption" color="text.disabled">{fmt(totals.tExp / 12)} avg / mo</Typography>
            </CardContent>
          </Card>

          {/* Loan Net */}
          <Card sx={{ borderTop: '3px solid', borderTopColor: totals.tLoan > 0 ? 'success.main' : totals.tLoan < 0 ? 'error.main' : 'divider' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1, color: 'text.secondary', fontWeight: 600 }}>Loan Net / Year</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'monospace', fontSize: { xs: '0.9rem', sm: '1.1rem' }, color: totals.tLoan > 0 ? 'success.main' : totals.tLoan < 0 ? 'error.main' : 'text.primary' }}>
                {fmt(Math.abs(totals.tLoan))}
              </Typography>
              <Typography variant="caption" color="text.disabled">
                {s.loans.length === 0 ? 'No active loans' : totals.tLoan >= 0 ? `+${fmt(totals.tLoan)} net received` : `${fmt(Math.abs(totals.tLoan))} total paid out`}
              </Typography>
            </CardContent>
          </Card>

          {/* Total Saved */}
          <Card sx={{ borderTop: '3px solid', borderTopColor: totals.tSav < 0 ? 'error.main' : 'success.main' }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 1, color: 'text.secondary', fontWeight: 600 }}>Total Saved</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, fontFamily: 'monospace', fontSize: { xs: '0.9rem', sm: '1.1rem' }, color: totals.tSav < 0 ? 'error.main' : 'success.main' }}>
                {fmt(totals.tSav)}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={Math.min(Math.abs(totals.rate), 100)}
                color={totals.tSav < 0 ? 'error' : 'success'}
                sx={{ my: 0.5, borderRadius: 1, height: 4 }}
              />
              <Typography variant="caption" color="text.disabled">{totals.rate.toFixed(1)}% savings rate</Typography>
            </CardContent>
          </Card>
        </Box>

        {/* 50/30/20 Rule */}
        <Card sx={{ mb: 1.5 }}>
          <CardContent>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>50 / 30 / 20 Budget Rule</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
              Recommended split: 50% on needs, 30% on wants, 20% on savings.
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1.5 }}>
              {[
                { label: 'Needs (50%)', pct: needsPct, ideal: 'ideal ≤ 50%', color: 'primary.main', bg: 'primary.light' },
                { label: 'Wants (30%)', pct: wantsPct, ideal: 'ideal ≤ 30%', color: 'warning.main', bg: 'warning.light' },
                { label: 'Savings (20%)', pct: savePct, ideal: 'ideal ≥ 20%', color: 'success.main', bg: 'success.light' },
              ].map(({ label, pct: p, ideal, color }) => (
                <Box key={label} sx={{ textAlign: 'center', p: 1.5, borderRadius: 1, backgroundColor: 'action.hover' }}>
                  <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary', fontWeight: 600 }}>{label}</Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700, color, my: 0.5 }}>{p.toFixed(1)}%</Typography>
                  <Typography variant="caption" color="text.disabled">{ideal}</Typography>
                  <LinearProgress variant="determinate" value={Math.min(p, 100)} sx={{ mt: 1, borderRadius: 1, height: 3, '& .MuiLinearProgress-bar': { backgroundColor: color } }} />
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>

        {/* Chart */}
        <Card sx={{ mb: 1.5 }}>
          <CardContent>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>Monthly Breakdown</Typography>
            <MonthlyBarChart data={activeMonths} />
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <TableContainer>
            <Table size={isMobile ? 'small' : 'medium'}>
              <TableHead>
                <TableRow sx={{ '& th': { fontWeight: 600, color: 'text.secondary', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: 0.5, backgroundColor: 'action.hover' } }}>
                  <TableCell>Month</TableCell>
                  <TableCell align="right">Income</TableCell>
                  <TableCell align="right">Expenses</TableCell>
                  {!isMobile && <TableCell align="right">Loan Net</TableCell>}
                  <TableCell align="right">Saved</TableCell>
                  <TableCell align="right">Rate</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {activeMonths.map((d) => {
                  const neg = d.savings < 0;
                  return (
                    <TableRow key={d.month} sx={{ '&:hover': { backgroundColor: 'action.hover' } }}>
                      <TableCell sx={{ fontWeight: 500 }}>{d.month}</TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{fmt(d.income)}</TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{fmt(d.exp)}</TableCell>
                      {!isMobile && (
                        <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: d.loanNet > 0 ? 'success.main' : d.loanNet < 0 ? 'error.main' : 'text.disabled' }}>
                          {d.loanNet === 0 ? '—' : fmtSign(d.loanNet)}
                        </TableCell>
                      )}
                      <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: neg ? 'error.main' : 'success.main', fontWeight: 600 }}>{fmt(d.savings)}</TableCell>
                      <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: neg ? 'error.main' : 'success.main', fontWeight: 600 }}>{d.rate.toFixed(1)}%</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
              <TableFooter>
                <TableRow sx={{ '& td': { fontWeight: 700, borderTop: '2px solid', borderTopColor: 'divider', backgroundColor: 'action.selected' } }}>
                  <TableCell sx={{ fontWeight: 700 }}>Total</TableCell>
                  <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'primary.main' }}>{fmt(totals.tInc)}</TableCell>
                  <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'warning.main' }}>{fmt(totals.tExp)}</TableCell>
                  {!isMobile && (
                    <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: totals.tLoan > 0 ? 'success.main' : totals.tLoan < 0 ? 'error.main' : 'text.disabled' }}>
                      {totals.tLoan === 0 ? '—' : fmtSign(totals.tLoan)}
                    </TableCell>
                  )}
                  <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: totals.tSav < 0 ? 'error.main' : 'success.main' }}>{fmt(totals.tSav)}</TableCell>
                  <TableCell align="right" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: totals.rate < 0 ? 'error.main' : 'success.main' }}>{totals.rate.toFixed(1)}%</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </TableContainer>
        </Card>

      </Box>
    </Box>
  );
};

export default SavingsCalculator;
