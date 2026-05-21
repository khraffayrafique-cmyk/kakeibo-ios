import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Chip,
  Menu,
  MenuItem,
  ListItemIcon,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { Edit, Delete, InboxOutlined } from '@mui/icons-material';
import { format } from 'date-fns';
import { getCategoryById } from '../data/categories';


const TransactionList = ({ transactions, onEdit, onDelete }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Long-press context menu state
  const [contextMenu, setContextMenu] = useState(null);  // { anchorEl, tx }
  const handleCloseMenu = () => setContextMenu(null);

  // Sort by date + time descending (most recent first)
  const sortedTransactions = [...transactions].sort((a, b) => {
    const aTs = new Date(`${a.date}T${a.time || '00:00'}`);
    const bTs = new Date(`${b.date}T${b.time || '00:00'}`);
    return bTs - aTs;
  });

  // Format HH:MM (24h) → "2:30 PM"
  const fmtTime = (t) => {
    if (!t) return null;
    const [h, m] = t.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`;
  };

  if (transactions.length === 0) {
    return (
      <Card>
        <CardContent>
          <Box
            sx={{
              textAlign: 'center',
              py: 6,
              color: 'text.secondary',
            }}
          >
            <InboxOutlined sx={{ fontSize: 64, opacity: 0.3, mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No transactions yet
            </Typography>
            <Typography variant="body2">
              Start tracking your expenses by adding your first entry
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent sx={{ p: { xs: 1, sm: 2 } }}>
        <Typography variant="h6" sx={{ px: 1, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          📝 Recent Transactions
        </Typography>
        <List disablePadding>
          {sortedTransactions.map((tx, index) => {
            const category = getCategoryById(tx.category, tx.type);
            const IconComponent = category.icon;
            const isIncome = tx.type === 'income';

            // Long-press works on both touch (real mobile) and mouse (responsive desktop)
            const longPressHandlers = isMobile
              ? {
                  // Touch events (real mobile devices)
                  onTouchStart: (e) => {
                    const el = e.currentTarget;
                    el._lpTimer = setTimeout(() => {
                      if (navigator.vibrate) navigator.vibrate(30);
                      setContextMenu({ anchorEl: el, tx });
                    }, 500);
                  },
                  onTouchEnd: (e) => {
                    clearTimeout(e.currentTarget._lpTimer);
                  },
                  onTouchMove: (e) => {
                    clearTimeout(e.currentTarget._lpTimer);
                  },
                  // Mouse events (responsive desktop at mobile width)
                  onMouseDown: (e) => {
                    const el = e.currentTarget;
                    el._lpTimer = setTimeout(() => {
                      setContextMenu({ anchorEl: el, tx });
                    }, 500);
                  },
                  onMouseUp: (e) => {
                    clearTimeout(e.currentTarget._lpTimer);
                  },
                  onMouseLeave: (e) => {
                    clearTimeout(e.currentTarget._lpTimer);
                  },
                  onContextMenu: (e) => e.preventDefault(),
                }
              : {};

            return (
              <Box key={tx.id}>
                {index > 0 && <Divider component="li" />}
                <ListItem
                  {...longPressHandlers}
                  sx={{
                    py: 1.5,
                    px: { xs: 1, sm: 2 },
                    cursor: isMobile ? 'default' : undefined,
                    WebkitTouchCallout: 'none',
                    WebkitUserSelect: 'none',
                    userSelect: isMobile ? 'none' : undefined,
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                >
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
                          maxWidth: { xs: 120, sm: 200, md: 300 },
                        }}
                      >
                        {tx.description || category.name}
                      </Typography>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="caption" color="text.secondary">
                          {format(new Date(tx.date + 'T00:00:00'), 'MMM d')}
                          {fmtTime(tx.time) && (
                            <Box component="span" sx={{ ml: 0.5, color: 'text.disabled' }}>
                              · {fmtTime(tx.time)}
                            </Box>
                          )}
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
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: { xs: 0.5, sm: 1 },
                    }}
                  >
                    <Typography
                      variant="body1"
                      sx={{
                        fontWeight: 600,
                        color: isIncome ? 'success.main' : 'error.main',
                        fontSize: { xs: 13, sm: 15 },
                        minWidth: { xs: 70, sm: 90 },
                        textAlign: 'right',
                      }}
                    >
                      {isIncome ? '+' : '-'} ₨{tx.amount.toLocaleString()}
                    </Typography>
                    <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.5 }}>
                      <IconButton
                        size="small"
                        onClick={() => onEdit(tx)}
                        sx={{
                          '&:hover': { color: 'secondary.main' },
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => onDelete(tx.id)}
                        sx={{
                          '&:hover': { color: 'error.main' },
                        }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </ListItem>
              </Box>
            );
          })}
        </List>
      </CardContent>

      {/* Mobile long-press context menu */}
      <Menu
        open={Boolean(contextMenu)}
        anchorEl={contextMenu?.anchorEl}
        onClose={handleCloseMenu}
        anchorOrigin={{ vertical: 'center', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        PaperProps={{
          sx: {
            minWidth: 160,
            borderRadius: 1,
            boxShadow: 6,
          },
        }}
      >
        <MenuItem
          onClick={() => {
            onEdit(contextMenu.tx);
            handleCloseMenu();
          }}
        >
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            onDelete(contextMenu.tx.id);
            handleCloseMenu();
          }}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon>
            <Delete fontSize="small" sx={{ color: 'error.main' }} />
          </ListItemIcon>
          Delete
        </MenuItem>
      </Menu>
    </Card>
  );
};

export default TransactionList;
