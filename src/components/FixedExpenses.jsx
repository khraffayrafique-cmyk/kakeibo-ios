import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider,
  Button,
  Chip,
  useTheme,
} from '@mui/material';
import { Delete, Edit, Add, Home } from '@mui/icons-material';
import { format } from 'date-fns';
import { getCategoryById } from '../data/categories';

const FixedExpenses = ({ fixedExpenses, onAdd, onEdit, onDelete, customCategories = [] }) => {
  const theme = useTheme();
  const total = fixedExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5 }}>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              🏠 Fixed Expenses
            </Typography>
            {fixedExpenses.length > 0 && (
              <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 600 }}>
                ₨ {total.toLocaleString()}
              </Typography>
            )}
          </Box>
          <Button variant="outlined" size="small" startIcon={<Add />} onClick={onAdd}>
            Add
          </Button>
        </Box>

        {fixedExpenses.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
            <Home sx={{ fontSize: 48, opacity: 0.3, mb: 1 }} />
            <Typography variant="body2">No fixed expenses set</Typography>
            <Typography variant="caption">Add recurring expenses like rent, utilities, etc.</Typography>
          </Box>
        ) : (
          <>
            <List disablePadding>
              {fixedExpenses.map((expense, index) => {
                const cat = expense.category
                  ? getCategoryById(expense.category, 'expense', customCategories)
                  : null;
                const IconComponent = cat?.icon;

                return (
                  <Box key={expense.id}>
                    {index > 0 && <Divider />}
                    <ListItem sx={{ px: 0, alignItems: 'center' }}>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {expense.name}
                            </Typography>
                            {cat && (
                              <Chip
                                size="small"
                                icon={<IconComponent style={{ color: cat.color, fontSize: 14 }} />}
                                label={cat.name}
                                sx={{
                                  height: 20,
                                  fontSize: '0.7rem',
                                  borderColor: cat.color,
                                  border: '1px solid',
                                  '& .MuiChip-icon': { ml: '4px' },
                                }}
                              />
                            )}
                            {expense.date && (
                              <Typography variant="caption" color="text.secondary">
                                {format(new Date(expense.date + 'T00:00:00'), 'MMM d')}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 1 }}>
                        <Typography variant="body1" sx={{ fontWeight: 600, color: 'error.main', mr: 0.5 }}>
                          ₨ {expense.amount.toLocaleString()}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => onEdit(expense)}
                          sx={{ '&:hover': { color: 'primary.main' } }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => onDelete(expense.id)}
                          sx={{ '&:hover': { color: 'error.main' } }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </ListItem>
                  </Box>
                );
              })}
            </List>

            <Divider sx={{ my: 2 }} />

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                p: 2,
                borderRadius: 1,
                backgroundColor: 'primary.main',
                color: 'white',
              }}
            >
              <Typography variant="body1" sx={{ fontWeight: 600 }}>Total Fixed</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>₨ {total.toLocaleString()}</Typography>
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default FixedExpenses;
