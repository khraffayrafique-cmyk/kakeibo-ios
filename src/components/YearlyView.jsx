import {
  Box, Card, CardContent, Typography,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  useTheme, useMediaQuery, Chip,
} from '@mui/material';
import { TrendingUp, TrendingDown, Savings } from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  Tooltip as RechartsTooltip, LineChart, Line, Legend, ReferenceLine,
} from 'recharts';
import { MONTHS } from '../data/categories';
import { getCycleRange } from '../hooks/useCycleSettings';

const fmt  = (n) => `₨ ${Math.round(n).toLocaleString()}`;
const fmtK = (n) => `₨${(n / 1000).toFixed(0)}k`;

/* ── Custom tooltip for bar chart ── */
const YearlyTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{
      backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider',
      borderRadius: 1, p: 1.5, minWidth: 160,
    }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 600 }}>
        {label}
      </Typography>
      {payload.map((p) => (
        <Box key={p.name} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="caption" sx={{ color: p.color }}>{p.name}</Typography>
          <Typography variant="caption" sx={{ fontWeight: 600 }}>{fmt(p.value)}</Typography>
        </Box>
      ))}
    </Box>
  );
};

/* ── Custom tooltip for line chart ── */
const LineTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  return (
    <Box sx={{
      backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider',
      borderRadius: 1, p: 1.5, minWidth: 140,
    }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25 }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, color: val >= 0 ? 'success.main' : 'error.main' }}>
        {fmt(val)}
      </Typography>
    </Box>
  );
};

const YearlyView = ({ transactions, allFixedExpenses = [], currentYear, cycleStartDay }) => {
  const theme    = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  /* ── Per-month computation ── */
  const months = Array.from({ length: 12 }, (_, m) => {
    const { start, end } = getCycleRange(currentYear, m, cycleStartDay);
    const monthTxs = transactions.filter((tx) => {
      const d = new Date(tx.date + 'T00:00:00');
      return d >= start && d < end;
    });
    const income   = monthTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const variable = monthTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const fixed    = allFixedExpenses.filter((e) => e.month === m).reduce((s, e) => s + e.amount, 0);
    const expenses = variable + fixed;
    const savings  = income - expenses;
    return { month: m, income, variable, fixed, expenses, savings, txCount: monthTxs.length };
  });

  const totals = months.reduce(
    (acc, m) => ({
      income:   acc.income   + m.income,
      variable: acc.variable + m.variable,
      fixed:    acc.fixed    + m.fixed,
      expenses: acc.expenses + m.expenses,
      savings:  acc.savings  + m.savings,
    }),
    { income: 0, variable: 0, fixed: 0, expenses: 0, savings: 0 },
  );

  /* ── Chart data — only months with some data ── */
  const shortMonth = (m) => MONTHS[m].slice(0, 3);

  const chartData = months.map(({ month, income, expenses, savings, txCount, fixed }) => ({
    name:     shortMonth(month),
    Income:   income,
    Expenses: expenses,
    Savings:  savings,
    hasData:  txCount > 0 || fixed > 0,
  }));

  // Months that have any data (for deciding whether to show charts)
  const activeMonths = chartData.filter((d) => d.hasData);

  const summaryCards = [
    { label: 'Total Income',   value: totals.income,   color: theme.palette.success.main, icon: TrendingUp },
    { label: 'Total Expenses', value: totals.expenses, color: theme.palette.error.main,   icon: TrendingDown },
    { label: 'Net Savings',    value: totals.savings,  color: theme.palette.primary.main, icon: Savings },
  ];

  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
        {currentYear} — Yearly Summary
      </Typography>

      {/* ── Summary cards ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2, mb: 3 }}>
        {summaryCards.map(({ label, value, color }) => (
          <Card key={label} sx={{ borderLeft: `4px solid ${color}` }}>
            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
              <Typography variant="caption" color="text.secondary"
                sx={{ letterSpacing: 1, textTransform: 'uppercase' }}>
                {label}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, color: value < 0 ? 'error.main' : 'text.primary' }}>
                {fmt(value)}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* ── Charts (only when there's data) ── */}
      {activeMonths.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>

            {/* Grouped bar chart */}
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              📊 Monthly Income vs Expenses
            </Typography>
            <Box sx={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 8, bottom: 4 }} barCategoryGap="25%">
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                    axisLine={false} tickLine={false}
                  />
                  <YAxis
                    tickFormatter={fmtK}
                    tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                    axisLine={false} tickLine={false}
                    width={52}
                  />
                  <RechartsTooltip content={<YearlyTooltip />} cursor={{ fill: theme.palette.action.hover }} />
                  <Legend
                    iconType="circle" iconSize={8}
                    wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                  />
                  <Bar dataKey="Income"   fill={theme.palette.success.main} radius={[3, 3, 0, 0]} maxBarSize={28} />
                  <Bar dataKey="Expenses" fill={theme.palette.error.main}   radius={[3, 3, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </Box>

            {/* Savings trend line chart */}
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 4, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              📈 Savings Trend
            </Typography>
            <Box sx={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                    axisLine={false} tickLine={false}
                  />
                  <YAxis
                    tickFormatter={fmtK}
                    tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                    axisLine={false} tickLine={false}
                    width={52}
                  />
                  <ReferenceLine y={0} stroke={theme.palette.divider} strokeWidth={1.5} />
                  <RechartsTooltip content={<LineTooltip />} cursor={{ stroke: theme.palette.divider }} />
                  <Line
                    type="monotone"
                    dataKey="Savings"
                    stroke={theme.palette.primary.main}
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: theme.palette.primary.main, strokeWidth: 0 }}
                    activeDot={{ r: 6 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>

            {/* Mini legend for savings line */}
            <Box sx={{ display: 'flex', gap: 2, mt: 1.5, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 20, height: 3, backgroundColor: 'primary.main', borderRadius: 1 }} />
                <Typography variant="caption" color="text.secondary">Net savings per month</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 20, height: 1.5, backgroundColor: 'divider', borderRadius: 1 }} />
                <Typography variant="caption" color="text.secondary">Break-even</Typography>
              </Box>
            </Box>

          </CardContent>
        </Card>
      )}

      {/* ── Monthly breakdown table ── */}
      <Card>
        <TableContainer>
          <Table size={isMobile ? 'small' : 'medium'}>
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 600, color: 'text.secondary', fontSize: '0.72rem', letterSpacing: 0.5, textTransform: 'uppercase' } }}>
                <TableCell>Month</TableCell>
                <TableCell align="right">Income</TableCell>
                {!isMobile && <TableCell align="right">Variable</TableCell>}
                {!isMobile && <TableCell align="right">Fixed</TableCell>}
                <TableCell align="right">Expenses</TableCell>
                <TableCell align="right">Net</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {months.map(({ month, income, variable, fixed, expenses, savings, txCount }) => {
                const isPositive = savings >= 0;
                const hasData    = txCount > 0 || fixed > 0;
                return (
                  <TableRow
                    key={month}
                    sx={{
                      opacity: hasData ? 1 : 0.4,
                      '&:last-child td': { borderBottom: 0 },
                      '&:hover': { backgroundColor: 'action.hover' },
                    }}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {isMobile ? MONTHS[month].slice(0, 3) : MONTHS[month]}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ color: income > 0 ? 'success.main' : 'text.disabled', fontWeight: 500 }}>
                        {income > 0 ? fmt(income) : '—'}
                      </Typography>
                    </TableCell>
                    {!isMobile && (
                      <TableCell align="right">
                        <Typography variant="body2" color={variable > 0 ? 'text.primary' : 'text.disabled'}>
                          {variable > 0 ? fmt(variable) : '—'}
                        </Typography>
                      </TableCell>
                    )}
                    {!isMobile && (
                      <TableCell align="right">
                        <Typography variant="body2" color={fixed > 0 ? 'text.primary' : 'text.disabled'}>
                          {fixed > 0 ? fmt(fixed) : '—'}
                        </Typography>
                      </TableCell>
                    )}
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ color: expenses > 0 ? 'error.main' : 'text.disabled', fontWeight: 500 }}>
                        {expenses > 0 ? fmt(expenses) : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      {hasData ? (
                        <Chip
                          label={fmt(Math.abs(savings))}
                          size="small"
                          sx={{
                            backgroundColor: isPositive ? 'success.light' : 'error.light',
                            color: isPositive ? 'success.dark' : 'error.dark',
                            fontWeight: 600,
                            fontSize: '0.72rem',
                          }}
                        />
                      ) : (
                        <Typography variant="body2" color="text.disabled">—</Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}

              {/* Totals row */}
              <TableRow sx={{ backgroundColor: 'action.selected' }}>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>Total</Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body2" sx={{ color: 'success.main', fontWeight: 700 }}>{fmt(totals.income)}</Typography>
                </TableCell>
                {!isMobile && (
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{fmt(totals.variable)}</Typography>
                  </TableCell>
                )}
                {!isMobile && (
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{fmt(totals.fixed)}</Typography>
                  </TableCell>
                )}
                <TableCell align="right">
                  <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 700 }}>{fmt(totals.expenses)}</Typography>
                </TableCell>
                <TableCell align="right">
                  <Chip
                    label={fmt(Math.abs(totals.savings))}
                    size="small"
                    sx={{
                      backgroundColor: totals.savings >= 0 ? 'success.light' : 'error.light',
                      color: totals.savings >= 0 ? 'success.dark' : 'error.dark',
                      fontWeight: 700,
                      fontSize: '0.72rem',
                    }}
                  />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default YearlyView;
