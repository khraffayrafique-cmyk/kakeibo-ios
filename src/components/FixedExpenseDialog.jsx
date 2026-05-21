import { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Divider,
  useTheme,
  useMediaQuery,
  InputAdornment,
} from '@mui/material';
import { Close, Add, DeleteOutline } from '@mui/icons-material';
import { getExpenseCategories } from '../data/categories';

const today = new Date().toISOString().split('T')[0];

const emptyEntry = () => ({
  name: '',
  amount: '',
  category: '',
  date: today,
});

// Single row for one fixed expense entry
const EntryRow = ({ entry, index, onChange, onRemove, canRemove, categories }) => (
  <Box
    sx={{
      p: { xs: 1.5, sm: 2 },
      mb: 1.5,
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: 1,
      position: 'relative',
      backgroundColor: 'background.paper',
    }}
  >
    {canRemove && (
      <IconButton
        size="small"
        onClick={() => onRemove(index)}
        sx={{ position: 'absolute', top: 6, right: 6, color: 'text.secondary' }}
      >
        <DeleteOutline fontSize="small" />
      </IconButton>
    )}

    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5, mt: canRemove ? 2 : 0 }}>
      {/* Name */}
      <TextField
        label="Name"
        value={entry.name}
        onChange={(e) => onChange(index, 'name', e.target.value)}
        required
        size="small"
        placeholder="e.g., Rent, Electricity"
        fullWidth
      />

      {/* Amount */}
      <TextField
        label="Amount"
        type="number"
        value={entry.amount}
        onChange={(e) => onChange(index, 'amount', e.target.value)}
        required
        size="small"
        fullWidth
        InputProps={{
          startAdornment: <InputAdornment position="start">₨</InputAdornment>,
        }}
        inputProps={{ min: 1 }}
      />

      {/* Date */}
      <TextField
        label="Date"
        type="date"
        value={entry.date}
        onChange={(e) => onChange(index, 'date', e.target.value)}
        size="small"
        fullWidth
        InputLabelProps={{ shrink: true }}
      />

      {/* Category */}
      <FormControl size="small" fullWidth>
        <InputLabel>Category (optional)</InputLabel>
        <Select
          value={entry.category}
          onChange={(e) => onChange(index, 'category', e.target.value)}
          label="Category (optional)"
        >
          <MenuItem value=""><em>None</em></MenuItem>
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <MenuItem key={cat.id} value={cat.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <IconComponent sx={{ color: cat.color, fontSize: 18 }} />
                  {cat.name}
                </Box>
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    </Box>
  </Box>
);

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const FixedExpenseDialog = ({ open, onClose, onSave, editingExpense, customCategories = [], historicalExpenses = [], currentMonth, currentYear }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const categories = getExpenseCategories(customCategories);

  const [entries, setEntries] = useState([emptyEntry()]);
  const [copyFromKey, setCopyFromKey] = useState('');

  // Populate from editingExpense or reset on open
  useEffect(() => {
    if (open) {
      setCopyFromKey('');
      if (editingExpense) {
        setEntries([{
          name: editingExpense.name || '',
          amount: editingExpense.amount?.toString() || '',
          category: editingExpense.category || '',
          date: editingExpense.date || today,
        }]);
      } else {
        setEntries([emptyEntry()]);
      }
    }
  }, [open, editingExpense]);

  // Build sorted list of months that have historical data, excluding the current month
  const monthOptions = useMemo(() => {
    const grouped = {};
    for (const exp of historicalExpenses) {
      if (exp.month == null || exp.year == null) continue;
      if (exp.month === currentMonth && exp.year === currentYear) continue;
      const key = `${exp.year}-${String(exp.month).padStart(2, '0')}`;
      if (!grouped[key]) grouped[key] = { month: exp.month, year: exp.year };
    }
    return Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, { month, year }]) => ({ key, label: `${MONTH_NAMES[month]} ${year}`, month, year }));
  }, [historicalExpenses, currentMonth, currentYear]);

  const handleCopyFrom = (e) => {
    const key = e.target.value;
    setCopyFromKey(key);
    if (!key) return;
    const option = monthOptions.find((o) => o.key === key);
    if (!option) return;
    const source = historicalExpenses.filter((exp) => exp.month === option.month && exp.year === option.year);
    setEntries(source.map((exp) => ({
      name: exp.name || '',
      amount: exp.amount?.toString() || '',
      category: exp.category || '',
      date: today,
    })));
  };

  const handleChange = (index, field, value) => {
    setEntries((prev) => prev.map((e, i) => i === index ? { ...e, [field]: value } : e));
  };

  const handleAddRow = () => setEntries((prev) => [...prev, emptyEntry()]);

  const handleRemoveRow = (index) => setEntries((prev) => prev.filter((_, i) => i !== index));

  const isValid = entries.every((e) => e.name.trim() && e.amount);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!isValid) return;

    if (editingExpense) {
      // Edit mode — single entry update
      const e = entries[0];
      await onSave({
        id: editingExpense.id,
        name: e.name.trim(),
        amount: parseFloat(e.amount),
        date: e.date,
        ...(e.category ? { category: e.category } : {}),
      });
    } else {
      // Add mode — save all entries
      for (const e of entries) {
        await onSave({
          name: e.name.trim(),
          amount: parseFloat(e.amount),
          date: e.date,
          ...(e.category ? { category: e.category } : {}),
        });
      }
    }
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={fullScreen}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: fullScreen ? 0 : 1 } }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Typography variant="h6">
          {editingExpense ? 'Edit Fixed Expense' : 'Add Fixed Expenses'}
        </Typography>
        <IconButton onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ pt: 1 }}>
          {/* Copy from previous month — only in add mode when history exists */}
          {!editingExpense && monthOptions.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Copy from previous month</InputLabel>
                <Select
                  value={copyFromKey}
                  onChange={handleCopyFrom}
                  label="Copy from previous month"
                >
                  <MenuItem value=""><em>— Select a month —</em></MenuItem>
                  {monthOptions.map(({ key, label }) => (
                    <MenuItem key={key} value={key}>{label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}

          {entries.map((entry, index) => (
            <EntryRow
              key={index}
              entry={entry}
              index={index}
              onChange={handleChange}
              onRemove={handleRemoveRow}
              canRemove={entries.length > 1}
              categories={categories}
            />
          ))}

          {/* Add another row — only in add mode */}
          {!editingExpense && (
            <Button
              startIcon={<Add />}
              onClick={handleAddRow}
              size="small"
              variant="outlined"
              fullWidth
              sx={{ mt: 0.5, borderStyle: 'dashed' }}
            >
              Add Another
            </Button>
          )}
        </DialogContent>

        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" disabled={!isValid}>
            {editingExpense ? 'Update' : `Save${entries.length > 1 ? ` (${entries.length})` : ''}`}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default FixedExpenseDialog;
