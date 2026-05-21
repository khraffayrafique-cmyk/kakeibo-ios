import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Chip,
  LinearProgress,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { TrendingUp, InboxOutlined } from '@mui/icons-material';
import { format } from 'date-fns';
import { getCategoryById, INCOME_CATEGORIES } from '../data/categories';

const fmt = (n) => `₨ ${n.toLocaleString()}`;

const IncomeView = ({ transactions }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Filter to income only, sorted newest first
  const incomeTransactions = [...transactions]
    .filter((tx) => tx.type === 'income')
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalIncome = incomeTransactions.reduce((sum, tx) => sum + tx.amount, 0);

  // Group by category for the breakdown
  const byCategory = INCOME_CATEGORIES.map((cat) => {
    const txs = incomeTransactions.filter((tx) => tx.category === cat.id);
    const amount = txs.reduce((s, t) => s + t.amount, 0);
    return { ...cat, amount, count: txs.length };
  }).filter((c) => c.amount > 0);

  // Any transactions with unknown/missing categories
  const uncategorised = incomeTransactions.filter(
    (tx) => !INCOME_CATEGORIES.find((c) => c.id === tx.category)
  );
  if (uncategorised.length > 0) {
    const amount = uncategorised.reduce((s, t) => s + t.amount, 0);
    byCategory.push({
      id: 'other_income',
      name: 'Other',
      icon: INCOME_CATEGORIES.find((c) => c.id === 'other_income')?.icon,
      color: '#9e9e9e',
      amount,
      count: uncategorised.length,
    });
  }

  if (incomeTransactions.length === 0) {
    return (
      <Card>
        <CardContent>
          <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
            <TrendingUp sx={{ fontSize: 64, opacity: 0.3, mb: 2 }} />
            <Typography variant="h6" gutterBottom>No income recorded</Typography>
            <Typography variant="body2">Add income entries using the + button</Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

      {/* Total banner */}
      <Card sx={{ borderLeft: '4px solid', borderLeftColor: 'success.main' }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
          <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1 }}>
            Total Income This Period
          </Typography>
          <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ fontWeight: 700, color: 'success.main' }}>
            {fmt(totalIncome)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {incomeTransactions.length} transaction{incomeTransactions.length !== 1 ? 's' : ''}
          </Typography>
        </CardContent>
      </Card>

      {/* Sources breakdown */}
      {byCategory.length > 0 && (
        <Card>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              By Source
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {byCategory
                .sort((a, b) => b.amount - a.amount)
                .map((cat) => {
                  const Icon = cat.icon;
                  const pct = totalIncome > 0 ? (cat.amount / totalIncome) * 100 : 0;
                  return (
                    <Box key={cat.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {Icon && <Icon sx={{ fontSize: 18, color: cat.color }} />}
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{cat.name}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            ({cat.count} tx)
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
                            {fmt(cat.amount)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 36, textAlign: 'right' }}>
                            {pct.toFixed(0)}%
                          </Typography>
                        </Box>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={pct}
                        sx={{
                          height: 6,
                          borderRadius: 1,
                          backgroundColor: `${cat.color}20`,
                          '& .MuiLinearProgress-bar': { backgroundColor: cat.color, borderRadius: 1 },
                        }}
                      />
                    </Box>
                  );
                })}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Transaction list */}
      <Card>
        <CardContent sx={{ p: { xs: 1, sm: 2 } }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, px: 1, mb: 1.5 }}>
            All Income Entries
          </Typography>
          <List disablePadding>
            {incomeTransactions.map((tx, index) => {
              const category = getCategoryById(tx.category, 'income');
              const IconComponent = category.icon;
              return (
                <Box key={tx.id}>
                  {index > 0 && <Divider component="li" />}
                  <ListItem sx={{ py: 1.5, px: { xs: 1, sm: 2 } }}>
                    <ListItemAvatar>
                      <Avatar
                        sx={{
                          backgroundColor: `${category.color}20`,
                          color: category.color,
                          width: { xs: 40, sm: 48 },
                          height: { xs: 40, sm: 48 },
                        }}
                      >
                        <IconComponent fontSize={isMobile ? 'small' : 'medium'} />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 500,
                            fontSize: { xs: 14, sm: 16 },
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: { xs: 130, sm: 260 },
                          }}
                        >
                          {tx.description || category.name}
                        </Typography>
                      }
                      secondary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          <Typography variant="caption" color="text.secondary">
                            {format(new Date(tx.date), 'MMM d')}
                          </Typography>
                          <Chip
                            label={category.name}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: 10,
                              backgroundColor: `${category.color}15`,
                              color: category.color,
                            }}
                          />
                        </Box>
                      }
                    />
                    <Typography
                      variant="body1"
                      sx={{
                        fontWeight: 700,
                        color: 'success.main',
                        fontSize: { xs: 13, sm: 15 },
                        minWidth: { xs: 80, sm: 100 },
                        textAlign: 'right',
                      }}
                    >
                      + {fmt(tx.amount)}
                    </Typography>
                  </ListItem>
                </Box>
              );
            })}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default IncomeView;
