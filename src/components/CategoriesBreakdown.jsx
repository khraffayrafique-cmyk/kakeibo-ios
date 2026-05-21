import { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Avatar,
  LinearProgress, Chip, useTheme, Collapse, Divider,
} from '@mui/material';
import { PieChart as PieChartIcon, ExpandMore, ExpandLess } from '@mui/icons-material';
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
} from 'recharts';
import { getCategoryById } from '../data/categories';

/* ── Spending-bucket groupings ── */
const BUCKETS = [
  { id: 'survival',       label: 'Survival',      color: '#4caf50', categories: ['grocery', 'medical'] },
  { id: 'optional',       label: 'Optional',       color: '#e91e63', categories: ['eating_out', 'leisure', 'grooming', 'gifts'] },
  { id: 'transportation', label: 'Transportation', color: '#2196f3', categories: ['vehicle_fuel', 'vehicle_maintenance', 'traveling'] },
  { id: 'obligations',    label: 'Obligations',    color: '#ff9800', categories: ['loans', 'other'] },
];

const fmt     = (n) => '₨ ' + Math.round(n).toLocaleString();
const fmtDate = (s) => {
  const d = new Date(s + 'T00:00:00');
  return d.toLocaleDateString('en-PK', { day: 'numeric', month: 'short' });
};

/* ── Inline % label inside pie slices ── */
const PieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      fontSize={11} fontWeight={700}>
      {(percent * 100).toFixed(0)}%
    </text>
  );
};

/* ── Custom tooltip shared by both pies ── */
const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <Box sx={{
      backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider',
      borderRadius: 1, p: 1.5, minWidth: 130,
    }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.25 }}>{name}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>{fmt(value)}</Typography>
    </Box>
  );
};

/* ── Compact dot legend row ── */
const DotLegend = ({ items }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', mt: 1 }}>
    {items.map(({ name, color }) => (
      <Box key={name} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: color, flexShrink: 0 }} />
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>{name}</Typography>
      </Box>
    ))}
  </Box>
);

/* ── Single transaction row ── */
const TxRow = ({ tx }) => (
  <Box sx={{
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    py: 0.75, px: 1, borderRadius: 1, '&:hover': { backgroundColor: 'action.hover' },
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
      <Typography variant="caption" color="text.disabled" sx={{ whiteSpace: 'nowrap' }}>
        {fmtDate(tx.date)}
      </Typography>
      <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {tx.description || tx.note || '—'}
      </Typography>
    </Box>
    <Typography variant="body2" sx={{ fontWeight: 600, ml: 2, whiteSpace: 'nowrap' }}>
      {fmt(tx.amount)}
    </Typography>
  </Box>
);

/* ── Expanded detail panel for Pie A (single category) ── */
const CatDetailPanel = ({ catId, color, name, IconComponent, transactions, total }) => {
  const txs = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  return (
    <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Avatar sx={{ width: 30, height: 30, backgroundColor: `${color}20`, color }}>
          {IconComponent ? <IconComponent fontSize="small" /> : <Typography variant="caption" fontWeight={700}>F</Typography>}
        </Avatar>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{name}</Typography>
        <Chip label={fmt(total)} size="small"
          sx={{ ml: 'auto', backgroundColor: `${color}20`, color, fontWeight: 700, fontSize: '0.72rem' }} />
      </Box>

      {txs.length === 0 ? (
        <Typography variant="caption" color="text.disabled" sx={{ pl: 1 }}>No transactions</Typography>
      ) : (
        <Box>
          {txs.map((tx) => <TxRow key={tx.id} tx={tx} />)}
          <Divider sx={{ mt: 1, mb: 0.5 }} />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', pr: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {txs.length} transaction{txs.length !== 1 ? 's' : ''} · {fmt(total)}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
};

/* ── Expanded detail panel for Pie B (bucket) ── */
const BucketDetailPanel = ({ bucket, varCatTotals, varExpenses, customCategories }) => {
  const cats = bucket.categories
    .map((cId) => {
      const cat = getCategoryById(cId, 'expense', customCategories);
      const total = varCatTotals[cId] || 0;
      const txs = varExpenses.filter((tx) => tx.category === cId)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      return { ...cat, total, txs };
    })
    .filter((c) => c.total > 0);

  const bucketTotal = cats.reduce((s, c) => s + c.total, 0);

  return (
    <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
        <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: bucket.color, mr: 1 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{bucket.label}</Typography>
        <Chip label={fmt(bucketTotal)} size="small"
          sx={{ ml: 'auto', backgroundColor: `${bucket.color}20`, color: bucket.color, fontWeight: 700, fontSize: '0.72rem' }} />
      </Box>

      {cats.map((cat, ci) => {
        const IconComponent = cat.icon;
        return (
          <Box key={cat.id} sx={{ mb: ci < cats.length - 1 ? 2 : 0 }}>
            {/* Category sub-header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, px: 0.5 }}>
              <Avatar sx={{ width: 24, height: 24, backgroundColor: `${cat.color}20`, color: cat.color }}>
                {IconComponent
                  ? <IconComponent sx={{ fontSize: 14 }} />
                  : <Typography variant="caption" fontWeight={700} sx={{ fontSize: 10 }}>F</Typography>}
              </Avatar>
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>{cat.name}</Typography>
              <Typography variant="caption" sx={{ fontWeight: 700, ml: 'auto' }}>{fmt(cat.total)}</Typography>
            </Box>
            {/* Transactions */}
            {cat.txs.map((tx) => <TxRow key={tx.id} tx={tx} />)}
            {ci < cats.length - 1 && <Divider sx={{ mt: 1.5 }} />}
          </Box>
        );
      })}

      <Divider sx={{ mt: 1.5, mb: 0.5 }} />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', pr: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {cats.reduce((s, c) => s + c.txs.length, 0)} transactions · {fmt(bucketTotal)}
        </Typography>
      </Box>
    </Box>
  );
};

/* ══════════════════════════════════════════════════════════ */

const CategoriesBreakdown = ({ transactions, fixedExpenses = [], customCategories = [] }) => {
  const theme = useTheme();

  /* ── Selection state ── */
  const [selectedCat,    setSelectedCat]    = useState(null); // catId string
  const [selectedBucket, setSelectedBucket] = useState(null); // bucket id string

  /* ── Base data ── */
  const varExpenses   = transactions.filter((tx) => tx.type === 'expense');
  const variableTotal = varExpenses.reduce((s, tx) => s + tx.amount, 0);
  const fixedTotal    = fixedExpenses.reduce((s, f) => s + f.amount, 0);
  const grandTotal    = variableTotal + fixedTotal;

  /* ── Category aggregation (var + fixed combined) for breakdown list ── */
  const categoryTotals = varExpenses.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});
  fixedExpenses.forEach((exp) => {
    const key = exp.category || '__fixed_uncategorized__';
    categoryTotals[key] = (categoryTotals[key] || 0) + exp.amount;
  });

  /* ── Pie A: variable expenses by individual category ── */
  const varCatTotals = varExpenses.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});
  const pieACat = Object.entries(varCatTotals)
    .filter(([, v]) => v > 0)
    .map(([catId, value]) => {
      const cat = getCategoryById(catId, 'expense', customCategories);
      return { id: catId, name: cat.name, value, color: cat.color };
    })
    .sort((a, b) => b.value - a.value);

  /* ── Pie B: variable expenses grouped into spending buckets ── */
  const pieBBuckets = BUCKETS.map(({ id, label, color, categories }) => ({
    id, name: label,
    value: categories.reduce((s, cId) => s + (varCatTotals[cId] || 0), 0),
    color,
  })).filter((b) => b.value > 0);

  const hasData    = grandTotal > 0;
  const hasPieData = variableTotal > 0;

  if (!hasData) {
    return (
      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            📂 Expenses by Category
          </Typography>
          <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
            <PieChartIcon sx={{ fontSize: 48, opacity: 0.3, mb: 1 }} />
            <Typography variant="body2">No expenses this month</Typography>
            <Typography variant="caption">Category breakdown will appear here</Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  /* ── Sorted breakdown list ── */
  const sortedCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([catId, amount]) => {
      const isUncategorizedFixed = catId === '__fixed_uncategorized__';
      const cat = isUncategorizedFixed
        ? { id: catId, name: 'Fixed (uncategorized)', icon: null, color: '#607d8b' }
        : getCategoryById(catId, 'expense', customCategories);
      return {
        ...cat, amount,
        percentage: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
        isFixed: fixedExpenses.some((f) => (f.category || '__fixed_uncategorized__') === catId) &&
                 !varExpenses.some((tx) => tx.category === catId),
        isMixed: fixedExpenses.some((f) => (f.category || '__fixed_uncategorized__') === catId) &&
                  varExpenses.some((tx) => tx.category === catId),
      };
    });

  /* ── Handlers ── */
  const handleCatClick = (entry) => {
    setSelectedCat((prev) => (prev === entry.id ? null : entry.id));
    setSelectedBucket(null);
  };
  const handleBucketClick = (entry) => {
    setSelectedBucket((prev) => (prev === entry.id ? null : entry.id));
    setSelectedCat(null);
  };

  /* ── Detail data for selected cat (Pie A) ── */
  const selCatObj   = selectedCat ? getCategoryById(selectedCat, 'expense', customCategories) : null;
  const selCatTxs   = selectedCat ? varExpenses.filter((tx) => tx.category === selectedCat) : [];
  const selCatTotal = selCatTxs.reduce((s, tx) => s + tx.amount, 0);

  /* ── Detail data for selected bucket (Pie B) ── */
  const selBucketObj = selectedBucket ? BUCKETS.find((b) => b.id === selectedBucket) : null;

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>

        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            📂 Expenses by Category
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip size="small" label={`Variable ₨${variableTotal.toLocaleString()}`}
              sx={{ fontSize: '0.7rem', backgroundColor: 'error.light', color: 'error.dark' }} />
            <Chip size="small" label={`Fixed ₨${fixedTotal.toLocaleString()}`}
              sx={{ fontSize: '0.7rem', backgroundColor: 'primary.light', color: 'primary.dark' }} />
          </Box>
        </Box>

        {/* ── Two pie charts ── */}
        {hasPieData && (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 3 }}>

            {/* Pie A — By Category */}
            <Box sx={{
              p: 2, borderRadius: 1, backgroundColor: 'background.default',
              border: '1px solid', borderColor: selectedCat ? 'primary.main' : 'transparent',
              transition: 'border-color 0.2s',
            }}>
              <Typography variant="caption" color="text.secondary"
                sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', mb: 0.5, textAlign: 'center' }}>
                Variable by Category
              </Typography>
              <Typography variant="caption" color="text.disabled"
                sx={{ display: 'block', textAlign: 'center', mb: 1, fontSize: '0.65rem' }}>
                Click a slice to see transactions
              </Typography>

              <Box sx={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieACat}
                      cx="50%" cy="50%"
                      innerRadius={40} outerRadius={75}
                      dataKey="value"
                      labelLine={false}
                      label={<PieLabel />}
                      onClick={handleCatClick}
                      style={{ cursor: 'pointer' }}
                    >
                      {pieACat.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={entry.color}
                          opacity={selectedCat && selectedCat !== entry.id ? 0.35 : 1}
                          stroke={selectedCat === entry.id ? theme.palette.background.paper : 'none'}
                          strokeWidth={selectedCat === entry.id ? 3 : 0}
                        />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </Box>

              <DotLegend items={pieACat} />

              {/* Expanded detail for selected category */}
              <Collapse in={!!selectedCat} unmountOnExit>
                {selCatObj && (
                  <CatDetailPanel
                    catId={selectedCat}
                    color={selCatObj.color}
                    name={selCatObj.name}
                    IconComponent={selCatObj.icon}
                    transactions={selCatTxs}
                    total={selCatTotal}
                  />
                )}
              </Collapse>
            </Box>

            {/* Pie B — By Spending Bucket */}
            <Box sx={{
              p: 2, borderRadius: 1, backgroundColor: 'background.default',
              border: '1px solid', borderColor: selectedBucket ? 'primary.main' : 'transparent',
              transition: 'border-color 0.2s',
            }}>
              <Typography variant="caption" color="text.secondary"
                sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', mb: 0.5, textAlign: 'center' }}>
                Variable by Bucket
              </Typography>
              <Typography variant="caption" color="text.disabled"
                sx={{ display: 'block', textAlign: 'center', mb: 1, fontSize: '0.65rem' }}>
                Click a slice to see breakdown
              </Typography>

              <Box sx={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieBBuckets}
                      cx="50%" cy="50%"
                      innerRadius={40} outerRadius={75}
                      dataKey="value"
                      labelLine={false}
                      label={<PieLabel />}
                      onClick={handleBucketClick}
                      style={{ cursor: 'pointer' }}
                    >
                      {pieBBuckets.map((entry) => (
                        <Cell
                          key={entry.id}
                          fill={entry.color}
                          opacity={selectedBucket && selectedBucket !== entry.id ? 0.35 : 1}
                          stroke={selectedBucket === entry.id ? theme.palette.background.paper : 'none'}
                          strokeWidth={selectedBucket === entry.id ? 3 : 0}
                        />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </Box>

              <DotLegend items={pieBBuckets} />

              {/* Static bucket totals (collapsed when detail open) */}
              <Collapse in={!selectedBucket}>
                <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  {BUCKETS.map(({ id, label, color, categories }) => {
                    const total = categories.reduce((s, cId) => s + (varCatTotals[cId] || 0), 0);
                    if (!total) return null;
                    return (
                      <Box key={id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: color }} />
                          <Typography variant="caption" color="text.secondary">{label}</Typography>
                        </Box>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>{fmt(total)}</Typography>
                      </Box>
                    );
                  })}
                </Box>
              </Collapse>

              {/* Expanded detail for selected bucket */}
              <Collapse in={!!selectedBucket} unmountOnExit>
                {selBucketObj && (
                  <BucketDetailPanel
                    bucket={selBucketObj}
                    varCatTotals={varCatTotals}
                    varExpenses={varExpenses}
                    customCategories={customCategories}
                  />
                )}
              </Collapse>
            </Box>

          </Box>
        )}

        {/* ── Breakdown list ── */}
        <Grid container spacing={2}>
          {sortedCategories.map((category) => {
            const IconComponent = category.icon;
            return (
              <Grid item xs={12} sm={6} key={category.id}>
                <Box sx={{ p: 2, borderRadius: 1, backgroundColor: 'background.default' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 36, height: 36, backgroundColor: `${category.color}20`, color: category.color }}>
                        {IconComponent
                          ? <IconComponent fontSize="small" />
                          : <Typography variant="caption" sx={{ fontWeight: 700 }}>F</Typography>}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.2 }}>
                          {category.name}
                        </Typography>
                        {(category.isFixed || category.isMixed) && (
                          <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.65rem' }}>
                            {category.isMixed ? 'variable + fixed' : 'fixed'}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      ₨ {category.amount.toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={category.percentage}
                      sx={{
                        flex: 1, height: 6, borderRadius: 1,
                        backgroundColor: `${category.color}20`,
                        '& .MuiLinearProgress-bar': { backgroundColor: category.color, borderRadius: 3 },
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ minWidth: 40 }}>
                      {category.percentage.toFixed(1)}%
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            );
          })}
        </Grid>

        {/* Totals footer */}
        <Box sx={{ mt: 3, display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Box sx={{ flex: 1, p: 2, borderRadius: 1, backgroundColor: 'error.main', color: 'white',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>Variable</Typography>
            <Typography variant="body1" sx={{ fontWeight: 700 }}>₨ {variableTotal.toLocaleString()}</Typography>
          </Box>
          <Box sx={{ flex: 1, p: 2, borderRadius: 1, backgroundColor: 'primary.main', color: 'white',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>Fixed</Typography>
            <Typography variant="body1" sx={{ fontWeight: 700 }}>₨ {fixedTotal.toLocaleString()}</Typography>
          </Box>
          <Box sx={{ flex: 1, p: 2, borderRadius: 1, backgroundColor: 'text.primary', color: 'background.paper',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>Total</Typography>
            <Typography variant="body1" sx={{ fontWeight: 700 }}>₨ {grandTotal.toLocaleString()}</Typography>
          </Box>
        </Box>

      </CardContent>
    </Card>
  );
};

export default CategoriesBreakdown;
