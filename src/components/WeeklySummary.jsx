import { useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, useTheme, TextField,
  InputAdornment, IconButton, Tooltip,
} from '@mui/material';
import { Edit, Check, Warning } from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine,
  ResponsiveContainer, Cell, Tooltip as RechartsTooltip,
} from 'recharts';

const fmt = (n) => '₨ ' + Math.round(n).toLocaleString();

/* ── Custom tooltip ── */
const WeekTooltip = ({ active, payload, cap }) => {
  if (!active || !payload?.length) return null;
  const { week, expenses } = payload[0].payload;
  const over = cap > 0 && expenses > cap;
  return (
    <Box sx={{
      backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider',
      borderRadius: 1, p: 1.5, minWidth: 140,
    }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
        {week}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 700, color: over ? 'error.main' : 'text.primary' }}>
        {fmt(expenses)}
      </Typography>
      {cap > 0 && (
        <Typography variant="caption" sx={{ color: over ? 'error.main' : 'success.main' }}>
          {over ? `▲ ${fmt(expenses - cap)} over cap` : `▼ ${fmt(cap - expenses)} under cap`}
        </Typography>
      )}
    </Box>
  );
};

const WeeklySummary = ({ transactions, currentMonth, currentYear, cycleStartDay = 1, weeklyCapFirebase, onWeeklyCapChange, isGuestMode }) => {
  const theme = useTheme();

  // Local cap state — seeded from Firebase/prop, editable inline
  const [cap, setCap] = useState(() => weeklyCapFirebase ?? 0);
  const [editingCap, setEditingCap] = useState(false);
  const [capDraft, setCapDraft] = useState('');

  // Keep local in sync if Firebase value changes from another device
  useState(() => { if (weeklyCapFirebase != null) setCap(weeklyCapFirebase); });

  /* ── Weeks in current cycle ── */
  const getWeeks = () => {
    const cycleStart = new Date(currentYear, currentMonth, cycleStartDay);
    const cycleEnd   = new Date(currentYear, currentMonth + 1, cycleStartDay);
    const lastDay    = new Date(cycleEnd.getTime() - 86400000);
    const weeks = [];
    let ws = new Date(cycleStart);
    while (ws < cycleEnd) {
      let we = new Date(ws);
      we.setDate(we.getDate() + 6);
      if (we >= cycleEnd) we = new Date(lastDay);
      weeks.push({ start: new Date(ws), end: new Date(we) });
      ws.setDate(ws.getDate() + 7);
    }
    return weeks;
  };

  const weeks = getWeeks();

  const getWeekExpenses = (week) =>
    transactions
      .filter(tx => tx.type === 'expense' && new Date(tx.date) >= week.start && new Date(tx.date) <= week.end)
      .reduce((s, tx) => s + tx.amount, 0);

  const chartData = weeks.map((w, i) => ({
    week: `Week ${i + 1} (${w.start.getDate()}–${w.end.getDate()})`,
    shortLabel: `W${i + 1}`,
    expenses: getWeekExpenses(w),
  }));

  const totalExpenses = chartData.reduce((s, d) => s + d.expenses, 0);
  const avgPerWeek    = weeks.length > 0 ? totalExpenses / weeks.length : 0;
  const weeksOverCap  = cap > 0 ? chartData.filter(d => d.expenses > cap).length : 0;
  const maxVal        = Math.max(...chartData.map(d => d.expenses), cap, 1);

  /* ── Cap save ── */
  const saveCap = useCallback(() => {
    const parsed = parseFloat(capDraft);
    const newCap = isNaN(parsed) ? 0 : Math.max(0, parsed);
    setCap(newCap);
    setEditingCap(false);
    if (!isGuestMode && onWeeklyCapChange) onWeeklyCapChange(newCap);
  }, [capDraft, isGuestMode, onWeeklyCapChange]);

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>

        {/* Header row */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            📊 Weekly Variable Expenses
          </Typography>

          {/* Weekly cap control */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {editingCap ? (
              <>
                <TextField
                  autoFocus
                  size="small"
                  type="number"
                  value={capDraft}
                  onChange={(e) => setCapDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') saveCap(); if (e.key === 'Escape') setEditingCap(false); }}
                  placeholder="e.g. 15000"
                  InputProps={{ startAdornment: <InputAdornment position="start">₨</InputAdornment> }}
                  inputProps={{ min: 0 }}
                  sx={{ width: 160 }}
                  label="Weekly cap"
                />
                <IconButton size="small" onClick={saveCap} color="primary">
                  <Check fontSize="small" />
                </IconButton>
              </>
            ) : (
              <Tooltip title="Set weekly spending cap">
                <Box
                  onClick={() => { setCapDraft(cap > 0 ? String(cap) : ''); setEditingCap(true); }}
                  sx={{
                    display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer',
                    px: 1.5, py: 0.5, borderRadius: 1, border: '1px solid', borderColor: 'divider',
                    '&:hover': { backgroundColor: 'action.hover' },
                  }}
                >
                  <Typography variant="caption" color="text.secondary">Cap:</Typography>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: cap > 0 ? 'error.main' : 'text.disabled' }}>
                    {cap > 0 ? fmt(cap) : 'Not set'}
                  </Typography>
                  <Edit sx={{ fontSize: 14, color: 'text.secondary' }} />
                </Box>
              </Tooltip>
            )}
          </Box>
        </Box>

        {/* Over-cap warning banner */}
        {cap > 0 && weeksOverCap > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, p: 1.5, borderRadius: 1, backgroundColor: 'error.light', color: 'error.dark' }}>
            <Warning fontSize="small" />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {weeksOverCap} week{weeksOverCap > 1 ? 's' : ''} exceeded the ₨{cap.toLocaleString()} cap
            </Typography>
          </Box>
        )}

        {/* Bar chart */}
        <Box sx={{ height: 260, mt: 1 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 16, right: 16, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
              <XAxis
                dataKey="shortLabel"
                tick={{ fontSize: 12, fill: theme.palette.text.secondary }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `₨${(v / 1000).toFixed(0)}k`}
                tick={{ fontSize: 11, fill: theme.palette.text.secondary }}
                axisLine={false} tickLine={false}
                domain={[0, Math.ceil(maxVal * 1.15)]}
              />
              <RechartsTooltip content={<WeekTooltip cap={cap} />} cursor={{ fill: theme.palette.action.hover }} />

              {/* Red cap line */}
              {cap > 0 && (
                <ReferenceLine
                  y={cap}
                  stroke={theme.palette.error.main}
                  strokeWidth={2}
                  strokeDasharray="6 3"
                  label={{
                    value: `Cap ${fmt(cap)}`,
                    position: 'insideTopRight',
                    fill: theme.palette.error.main,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
              )}

              {/* Average reference line */}
              <ReferenceLine
                y={avgPerWeek}
                stroke={theme.palette.text.disabled}
                strokeWidth={1}
                strokeDasharray="4 4"
              />

              <Bar dataKey="expenses" radius={[4, 4, 0, 0]} maxBarSize={60}>
                {chartData.map((entry, i) => {
                  const over = cap > 0 && entry.expenses > cap;
                  return (
                    <Cell
                      key={i}
                      fill={over ? theme.palette.error.main : theme.palette.primary.main}
                      opacity={over ? 1 : 0.85}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>

        {/* Legend */}
        <Box sx={{ display: 'flex', gap: 2, mt: 1, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '2px', backgroundColor: 'primary.main' }} />
            <Typography variant="caption" color="text.secondary">Under cap</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '2px', backgroundColor: 'error.main' }} />
            <Typography variant="caption" color="text.secondary">Over cap</Typography>
          </Box>
          {cap > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 20, height: 2, backgroundColor: 'error.main', borderRadius: 1 }} />
              <Typography variant="caption" color="text.secondary">Weekly cap</Typography>
            </Box>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 20, height: 2, backgroundColor: 'text.disabled', borderRadius: 1 }} />
            <Typography variant="caption" color="text.secondary">Average</Typography>
          </Box>
        </Box>

        {/* Summary footer */}
        {weeks.length > 0 && (
          <Box sx={{ mt: 3, display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
            <Box sx={{ flex: 1, minWidth: 120, p: 2, borderRadius: 1, backgroundColor: 'secondary.main', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>Avg / Week</Typography>
              <Typography variant="body1" sx={{ fontWeight: 700 }}>{fmt(avgPerWeek)}</Typography>
            </Box>
            <Box sx={{ flex: 1, minWidth: 120, p: 2, borderRadius: 1, backgroundColor: 'background.default', border: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">Total</Typography>
              <Typography variant="body1" sx={{ fontWeight: 700 }}>{fmt(totalExpenses)}</Typography>
            </Box>
            {cap > 0 && (
              <Box sx={{ flex: 1, minWidth: 120, p: 2, borderRadius: 1, backgroundColor: weeksOverCap > 0 ? 'error.light' : 'success.light', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 500, color: weeksOverCap > 0 ? 'error.dark' : 'success.dark' }}>Weeks over cap</Typography>
                <Typography variant="body1" sx={{ fontWeight: 700, color: weeksOverCap > 0 ? 'error.dark' : 'success.dark' }}>{weeksOverCap} / {weeks.length}</Typography>
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default WeeklySummary;
