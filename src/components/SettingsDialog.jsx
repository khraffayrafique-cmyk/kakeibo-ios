import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  TextField,
  IconButton,
  Box,
  Typography,
  Divider,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  Chip,
  Checkbox,
  FormControlLabel,
  Tooltip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Close,
  CloudDownload,
  CloudUpload,
  DeleteForever,
  CalendarMonth,
  DarkMode,
  LightMode,
  Add,
  DateRange,
} from '@mui/icons-material';
import { CUSTOM_ICON_OPTIONS, getIconByName } from '../data/categories';

const PRESET_COLORS = [
  '#f44336', '#e91e63', '#9c27b0', '#673ab7',
  '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4',
  '#009688', '#4caf50', '#8bc34a', '#cddc39',
  '#ffeb3b', '#ffc107', '#ff9800', '#ff5722',
  '#795548', '#607d8b', '#9e9e9e',
];

// ── CSV parser ───────────────────────────────────────────────────────────────
const parseCSV = (text) => {
  const lines = text.trim().split('\n').filter(Boolean);
  if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row');
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/['"]/g, ''));
  const transactions = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
    const row = {};
    headers.forEach((h, idx) => { row[h] = values[idx] || ''; });
    if (!row.date || !row.amount || !row.category) continue;
    transactions.push({
      type: (row.type || 'expense').toLowerCase(),
      date: row.date,
      amount: parseFloat(row.amount),
      category: row.category.toLowerCase().replace(/\s+/g, '_'),
      description: row.description || '',
    });
  }
  return { transactions, fixedExpenses: [] };
};

const SettingsDialog = ({
  open,
  onClose,
  onExportData,
  onImportData,
  onDeleteByRange,
  cycleStartDay,
  onCycleStartDayChange,
  darkMode,
  onToggleDarkMode,
  isGuestMode,
  customCategories = [],
  onAddCategory,
  onRemoveCategory,
}) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  // Custom category state
  const [newCatName,  setNewCatName]  = useState('');
  const [newCatColor, setNewCatColor] = useState('#2196f3');
  const [newCatIcon,  setNewCatIcon]  = useState('MoreHoriz');
  const [catError,    setCatError]    = useState('');

  // Delete by range state
  const todayStr = new Date().toISOString().split('T')[0];
  const [rangeStart,    setRangeStart]    = useState('');
  const [rangeEnd,      setRangeEnd]      = useState(todayStr);
  const [rangeTypes,    setRangeTypes]    = useState({ transactions: true, fixedExpenses: true });
  const [rangeDeleting, setRangeDeleting] = useState(false);
  const [rangeError,    setRangeError]    = useState('');

  const handleDeleteByRange = async () => {
    setRangeError('');
    if (!rangeStart || !rangeEnd) { setRangeError('Please select both start and end dates'); return; }
    if (rangeStart > rangeEnd)    { setRangeError('Start date must be before end date'); return; }
    if (!rangeTypes.transactions && !rangeTypes.fixedExpenses) { setRangeError('Select at least one type to delete'); return; }
    if (!window.confirm(`Delete ${[rangeTypes.transactions && 'transactions', rangeTypes.fixedExpenses && 'fixed expenses'].filter(Boolean).join(' & ')} from ${rangeStart} to ${rangeEnd}? This cannot be undone.`)) return;
    setRangeDeleting(true);
    try {
      await onDeleteByRange(rangeStart, rangeEnd, rangeTypes);
      setRangeStart('');
      setRangeEnd(todayStr);
    } catch { setRangeError('Delete failed. Please try again.'); }
    finally   { setRangeDeleting(false); }
  };

  const handleImportClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.csv';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          let data;
          if (file.name.endsWith('.csv')) {
            data = parseCSV(event.target.result);
          } else {
            data = JSON.parse(event.target.result);
          }
          onImportData(data);
        } catch (err) {
          alert(`Error reading file: ${err.message}`);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleAddCategory = async () => {
    setCatError('');
    const trimmed = newCatName.trim();
    if (!trimmed) { setCatError('Name is required'); return; }
    if (trimmed.length > 20) { setCatError('Name must be 20 chars or less'); return; }
    try {
      await onAddCategory({ name: trimmed, color: newCatColor, iconName: newCatIcon });
      setNewCatName('');
      setNewCatColor('#2196f3');
      setNewCatIcon('MoreHoriz');
    } catch {
      setCatError('Failed to add category');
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
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Settings
        <IconButton onClick={onClose} size="small"><Close /></IconButton>
      </DialogTitle>

      <DialogContent>
        {/* ── Appearance ─────────────────────────────────────────────── */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
            Appearance
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {darkMode
                ? <DarkMode sx={{ color: 'text.secondary', fontSize: 20 }} />
                : <LightMode sx={{ color: 'text.secondary', fontSize: 20 }} />}
              <Typography variant="body2">{darkMode ? 'Dark Mode' : 'Light Mode'}</Typography>
            </Box>
            <Switch checked={darkMode} onChange={onToggleDarkMode} color="primary" />
          </Box>
        </Box>

        {!isGuestMode && (
          <>
            <Divider sx={{ my: 3 }} />

            {/* ── Custom Categories ───────────────────────────────────── */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                Custom Expense Categories
              </Typography>
              <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 2 }}>
                Add your own categories with a name, icon, and color.
              </Typography>

              {customCategories.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {customCategories.map((cat) => {
                    const IconComp = getIconByName(cat.iconName);
                    return (
                      <Chip
                        key={cat.id}
                        label={cat.name}
                        size="small"
                        icon={<IconComp sx={{ color: `${cat.color} !important`, fontSize: '16px !important' }} />}
                        onDelete={() => onRemoveCategory(cat)}
                        sx={{ borderColor: cat.color, border: '1px solid' }}
                      />
                    );
                  })}
                </Box>
              )}

              {/* Name field */}
              <TextField
                label="Category name" size="small" value={newCatName}
                onChange={(e) => { setNewCatName(e.target.value); setCatError(''); }}
                placeholder="e.g., Pet Care"
                fullWidth
                inputProps={{ maxLength: 20 }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }}
                sx={{ mb: 1.5 }}
              />

              {/* Icon picker */}
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                Icon
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1.5, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                {CUSTOM_ICON_OPTIONS.map(({ name, component: IconComp, label }) => (
                  <Tooltip title={label} key={name} placement="top">
                    <Box
                      onClick={() => setNewCatIcon(name)}
                      sx={{
                        width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: 1, cursor: 'pointer',
                        backgroundColor: newCatIcon === name ? 'primary.main' : 'transparent',
                        color: newCatIcon === name ? 'white' : 'text.secondary',
                        '&:hover': { backgroundColor: newCatIcon === name ? 'primary.main' : 'action.hover' },
                      }}
                    >
                      <IconComp sx={{ fontSize: 20 }} />
                    </Box>
                  </Tooltip>
                ))}
              </Box>

              {/* Color picker */}
              <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                Color
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1.5 }}>
                {PRESET_COLORS.map((c) => (
                  <Box
                    key={c}
                    onClick={() => setNewCatColor(c)}
                    sx={{
                      width: 24, height: 24, borderRadius: '10%',
                      backgroundColor: c, cursor: 'pointer',
                      border: newCatColor === c ? '2px solid' : '2px solid transparent',
                      borderColor: newCatColor === c ? 'text.primary' : 'transparent',
                      transition: 'transform 0.1s',
                      '&:hover': { transform: 'scale(1.2)' },
                    }}
                  />
                ))}
              </Box>

              {/* Preview + Add */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {newCatName.trim() && (() => {
                  const PreviewIcon = getIconByName(newCatIcon);
                  return (
                    <Chip
                      size="small"
                      label={newCatName.trim()}
                      icon={<PreviewIcon sx={{ color: `${newCatColor} !important`, fontSize: '16px !important' }} />}
                      sx={{ border: `1px solid ${newCatColor}` }}
                    />
                  );
                })()}
                <Button variant="contained" size="small" startIcon={<Add />} onClick={handleAddCategory} sx={{ ml: 'auto' }}>
                  Add
                </Button>
              </Box>

              {catError && <Alert severity="error" sx={{ mt: 1 }}>{catError}</Alert>}
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* ── Billing Cycle ───────────────────────────────────────── */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5 }}>
                Billing Cycle
              </Typography>
              <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 2 }}>
                Set the day your income arrives each month.
              </Typography>

              <FormControl fullWidth size="small">
                <InputLabel>Cycle starts on day</InputLabel>
                <Select
                  value={cycleStartDay}
                  label="Cycle starts on day"
                  onChange={(e) => onCycleStartDayChange(e.target.value)}
                  startAdornment={<CalendarMonth sx={{ mr: 1, color: 'text.secondary', fontSize: 20 }} />}
                >
                  {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                    <MenuItem key={day} value={day}>
                      {day === 1 ? `${day} (default — calendar month)` : `${day}`}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {cycleStartDay !== 1 && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  e.g. salary on the {cycleStartDay}th → cycle runs {cycleStartDay}th to {cycleStartDay - 1}th of next month
                </Typography>
              )}
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* ── Data Management ─────────────────────────────────────── */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                Data Management
              </Typography>
              <Button variant="outlined" fullWidth startIcon={<CloudDownload />}
                onClick={onExportData} sx={{ mb: 1.5 }}>
                Export Data (JSON)
              </Button>
              <Button variant="outlined" fullWidth startIcon={<CloudUpload />}
                onClick={handleImportClick}>
                Import Data (JSON or CSV)
              </Button>
              <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 1 }}>
                CSV format: columns type, date (YYYY-MM-DD), amount, category, description
              </Typography>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* ── Delete by Date Range ─────────────────────────────────── */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                <DateRange sx={{ fontSize: 16 }} /> Delete by Date Range
              </Typography>
              <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mb: 2 }}>
                Permanently delete transactions or fixed expenses within a specific date range.
              </Typography>

              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 1.5 }}>
                <TextField
                  label="From" type="date" size="small" value={rangeStart}
                  onChange={(e) => setRangeStart(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
                <TextField
                  label="To" type="date" size="small" value={rangeEnd}
                  onChange={(e) => setRangeEnd(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Box>

              <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                <FormControlLabel
                  control={<Checkbox size="small" checked={rangeTypes.transactions} onChange={(e) => setRangeTypes((t) => ({ ...t, transactions: e.target.checked }))} />}
                  label={<Typography variant="body2">Transactions</Typography>}
                />
                <FormControlLabel
                  control={<Checkbox size="small" checked={rangeTypes.fixedExpenses} onChange={(e) => setRangeTypes((t) => ({ ...t, fixedExpenses: e.target.checked }))} />}
                  label={<Typography variant="body2">Fixed Expenses</Typography>}
                />
              </Box>

              {rangeError && <Alert severity="error" sx={{ mb: 1.5, py: 0.5 }}>{rangeError}</Alert>}

              <Button
                variant="outlined" color="error" fullWidth
                startIcon={<DeleteForever />}
                onClick={handleDeleteByRange}
                disabled={rangeDeleting || !rangeStart}
              >
                {rangeDeleting ? 'Deleting…' : 'Delete Range'}
              </Button>
            </Box>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
