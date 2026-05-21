import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Savings,
  Close,
  CalendarMonth,
} from '@mui/icons-material';
import { MONTHS } from '../data/categories';
import { getCycleLabel } from '../hooks/useCycleSettings';

const SummaryCard = ({ title, value, icon: Icon, color, trend }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Card sx={{ height: '100%', borderLeft: '3px solid', borderLeftColor: color }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="overline" color="text.secondary" sx={{ fontSize: { xs: 10, sm: 12 }, letterSpacing: 1 }}>
              {title}
            </Typography>
            <Typography
              variant={isMobile ? 'h5' : 'h4'}
              sx={{
                fontWeight: 700,
                color: trend === 'positive' ? 'success.main' : trend === 'negative' ? 'error.main' : 'text.primary',
              }}
            >
              ₨ {value.toLocaleString()}
            </Typography>
          </Box>
          <Box sx={{ p: 1, borderRadius: 1, backgroundColor: `${color}15`, display: { xs: 'none', sm: 'flex' } }}>
            <Icon sx={{ color, fontSize: 24 }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

// Month/Year picker dialog
const MonthPickerDialog = ({ open, onClose, currentMonth, currentYear, onSelect }) => {
  const [pickerYear, setPickerYear] = useState(currentYear);

  const handleSelect = (month) => {
    onSelect(month, pickerYear);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 1 } }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarMonth sx={{ fontSize: 20, color: 'text.secondary' }} />
          <Typography variant="h6">Go to Month</Typography>
        </Box>
        <IconButton size="small" onClick={onClose}><Close /></IconButton>
      </DialogTitle>
      <DialogContent>
        {/* Year selector */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
          <IconButton size="small" onClick={() => setPickerYear((y) => y - 1)}>
            <ChevronLeft />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 600, minWidth: 60, textAlign: 'center' }}>
            {pickerYear}
          </Typography>
          <IconButton size="small" onClick={() => setPickerYear((y) => y + 1)}>
            <ChevronRight />
          </IconButton>
        </Box>

        {/* Month grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
          {MONTHS.map((name, idx) => {
            const isActive = idx === currentMonth && pickerYear === currentYear;
            return (
              <Button
                key={name}
                variant={isActive ? 'contained' : 'outlined'}
                size="small"
                onClick={() => handleSelect(idx)}
                sx={{ py: 1, fontSize: '0.8rem' }}
              >
                {name.slice(0, 3)}
              </Button>
            );
          })}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

const Dashboard = ({
  currentMonth,
  currentYear,
  cycleStartDay,
  onPrevMonth,
  onNextMonth,
  onGoToMonth,
  totalIncome,
  variableExpenses,
  totalExpenses,
  savings,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <Box sx={{ mb: 4 }}>
      {/* Month Navigation */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: { xs: 1, sm: 3 }, mb: 3 }}>
        <IconButton onClick={onPrevMonth} sx={{ border: '1px solid', borderColor: 'divider', backgroundColor: 'background.paper' }}>
          <ChevronLeft />
        </IconButton>

        <Box
          onClick={() => setPickerOpen(true)}
          sx={{
            display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer',
            minWidth: { xs: 180, sm: 260 }, justifyContent: 'center',
            px: 1.5, py: 0.5, borderRadius: 1,
            '&:hover': { backgroundColor: 'action.hover' },
          }}
        >
          <Typography
            variant={isMobile ? 'h6' : 'h5'}
            sx={{
              fontWeight: 500,
              textAlign: 'center',
              fontSize: cycleStartDay !== 1 && !isMobile ? '1.1rem' : undefined,
            }}
          >
            {getCycleLabel(currentYear, currentMonth, cycleStartDay, MONTHS)}
          </Typography>
          <CalendarMonth sx={{ fontSize: 16, color: 'text.secondary', display: { xs: 'none', sm: 'block' } }} />
        </Box>

        <IconButton onClick={onNextMonth} sx={{ border: '1px solid', borderColor: 'divider', backgroundColor: 'background.paper' }}>
          <ChevronRight />
        </IconButton>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
        <Grid item xs={6} md={3}>
          <SummaryCard title="Total Income" value={totalIncome} icon={TrendingUp} color={theme.palette.success.main} trend="positive" />
        </Grid>
        <Grid item xs={6} md={3}>
          <SummaryCard title="Variable Expenses" value={variableExpenses} icon={ShoppingCart} color={theme.palette.warning.main} trend="negative" />
        </Grid>
        <Grid item xs={6} md={3}>
          <SummaryCard title="Total Expenses" value={totalExpenses} icon={TrendingDown} color={theme.palette.error.main} trend="negative" />
        </Grid>
        <Grid item xs={6} md={3}>
          <SummaryCard
            title="Savings"
            value={savings}
            icon={Savings}
            color={savings < 0 ? theme.palette.error.main : theme.palette.secondary.main}
            trend={savings < 0 ? 'negative' : undefined}
          />
        </Grid>
      </Grid>

      <MonthPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        currentMonth={currentMonth}
        currentYear={currentYear}
        onSelect={onGoToMonth}
      />
    </Box>
  );
};

export default Dashboard;
