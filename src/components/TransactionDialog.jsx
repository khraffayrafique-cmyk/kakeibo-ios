import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Box,
  IconButton,
  Typography,
  Divider,
  useTheme,
  useMediaQuery,
  InputAdornment,
} from '@mui/material';
import { Close, TrendingUp, TrendingDown, Add, Delete } from '@mui/icons-material';
import { getExpenseCategories, INCOME_CATEGORIES } from '../data/categories';

const today = new Date().toISOString().split('T')[0];

const currentTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

const emptyEntry = () => ({
  type: 'expense',
  date: today,
  time: currentTime(),
  amount: '',
  category: '',
  description: '',
});

const EntryRow = ({ entry, index, total, onChange, onRemove, customCategories }) => {
  const categories = entry.type === 'expense'
    ? getExpenseCategories(customCategories)
    : INCOME_CATEGORIES;

  return (
    <Box>
      {index > 0 && <Divider sx={{ my: 2 }} />}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        {total > 1 && (
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, letterSpacing: 0.5 }}>
            ENTRY {index + 1}
          </Typography>
        )}
        {total > 1 && (
          <IconButton size="small" onClick={() => onRemove(index)} sx={{ color: 'error.main' }}>
            <Delete fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* Type toggle */}
      <ToggleButtonGroup
        value={entry.type}
        exclusive
        onChange={(_, val) => {
          if (val) onChange(index, { ...entry, type: val, category: '' });
        }}
        fullWidth
        size="small"
        sx={{ mb: 2 }}
      >
        <ToggleButton value="income" sx={{ py: 1,
          '&.Mui-selected': { backgroundColor: 'success.light', color: 'success.dark', '&:hover': { backgroundColor: 'success.light' } } }}>
          <TrendingUp sx={{ mr: 0.5, fontSize: 18 }} /> Income
        </ToggleButton>
        <ToggleButton value="expense" sx={{ py: 1,
          '&.Mui-selected': { backgroundColor: 'error.light', color: 'error.dark', '&:hover': { backgroundColor: 'error.light' } } }}>
          <TrendingDown sx={{ mr: 0.5, fontSize: 18 }} /> Expense
        </ToggleButton>
      </ToggleButtonGroup>

      {/* Date, Time & Amount */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1.5, mb: 1.5 }}>
        <TextField
          label="Date" type="date" value={entry.date} size="small"
          onChange={(e) => onChange(index, { ...entry, date: e.target.value })}
          required fullWidth InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="Time" type="time" value={entry.time || ''} size="small"
          onChange={(e) => onChange(index, { ...entry, time: e.target.value })}
          fullWidth InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="Amount" type="number" value={entry.amount} size="small"
          onChange={(e) => onChange(index, { ...entry, amount: e.target.value })}
          required fullWidth
          InputProps={{ startAdornment: <InputAdornment position="start">₨</InputAdornment> }}
          inputProps={{ min: 1 }}
        />
      </Box>

      {/* Category */}
      <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
        <InputLabel>Category</InputLabel>
        <Select
          value={entry.category}
          onChange={(e) => onChange(index, { ...entry, category: e.target.value })}
          label="Category"
          required
        >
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

      {/* Description */}
      <TextField
        label="Description" value={entry.description} size="small"
        onChange={(e) => onChange(index, { ...entry, description: e.target.value })}
        fullWidth placeholder="What was this for?"
      />
    </Box>
  );
};

const TransactionDialog = ({ open, onClose, onSave, editingTransaction, customCategories = [] }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const isEditing = Boolean(editingTransaction);

  const [entries, setEntries] = useState([emptyEntry()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      setEntries([{
        type: editingTransaction.type,
        date: editingTransaction.date,
        time: editingTransaction.time || '',
        amount: editingTransaction.amount.toString(),
        category: editingTransaction.category,
        description: editingTransaction.description || '',
      }]);
    } else {
      setEntries([emptyEntry()]);
    }
  }, [editingTransaction, open]);

  const handleChange = (index, updated) => {
    setEntries((prev) => prev.map((e, i) => (i === index ? updated : e)));
  };

  const handleRemove = (index) => {
    setEntries((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddEntry = () => {
    setEntries((prev) => [...prev, emptyEntry()]);
  };

  const isEntryValid = (e) => e.date && e.amount && parseFloat(e.amount) > 0 && e.category;
  const allValid = entries.every(isEntryValid);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!allValid) return;
    setSaving(true);
    try {
      for (const entry of entries) {
        await onSave({
          id: isEditing ? editingTransaction.id : undefined,
          ...entry,
          amount: parseFloat(entry.amount),
        });
      }
      onClose();
    } finally {
      setSaving(false);
    }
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
        {isEditing ? 'Edit Entry' : `Add ${entries.length > 1 ? `${entries.length} Entries` : 'Entry'}`}
        <IconButton onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ pt: 1, pb: 0 }}>
          {entries.map((entry, index) => (
            <EntryRow
              key={index}
              entry={entry}
              index={index}
              total={entries.length}
              onChange={handleChange}
              onRemove={handleRemove}
              customCategories={customCategories}
            />
          ))}

          {/* Add another entry button — only when not editing */}
          {!isEditing && (
            <Button
              startIcon={<Add />}
              onClick={handleAddEntry}
              fullWidth
              variant="outlined"
              size="small"
              sx={{ mt: 2, mb: 1 }}
            >
              Add Another Entry
            </Button>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
          <Button onClick={onClose} color="inherit">Cancel</Button>
          <Button type="submit" variant="contained" disabled={!allValid || saving}>
            {saving ? 'Saving…' : isEditing ? 'Update' : entries.length > 1 ? `Save ${entries.length} Entries` : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TransactionDialog;
