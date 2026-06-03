import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Stack,
  Pagination,
  Divider,
  Chip,
  Alert,
  TextField,
  ToggleButtonGroup,
  ToggleButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Skeleton,
  Tooltip,
} from '@mui/material';

// Icons
import AccessTime from '@mui/icons-material/AccessTime';
import Search from '@mui/icons-material/Search';

// Hooks & state
import { useNotifications } from '../hooks/useNotifications';
import { Log } from '../middleware/logger';
import { sortByPriority, getTopN, formatRelativeTime } from '../utils';
import type { NotificationType, TopNOption } from '../config/constants';

// Color helpers
const getNotificationColor = (type: string): string => {
  if (type === 'Placement') return '#4caf50'; // Green
  if (type === 'Result') return '#ff9800';    // Orange
  if (type === 'Event') return '#2196f3';     // Blue
  return '#3f51b5';
};

const getNotificationBg = (type: string): string => {
  if (type === 'Placement') return 'rgba(76,175,80,0.03)';
  if (type === 'Result') return 'rgba(255,152,0,0.03)';
  if (type === 'Event') return 'rgba(33,150,243,0.03)';
  return 'transparent';
};

const Dashboard: React.FC = () => {
  const {
    allNotifications,
    notifications,
    loading,
    error,
    page,
    totalPages,
    filterType,
    search,
    setPage,
    setFilterType,
    setSearch,
    refresh,
  } = useNotifications(10);

  const [topN, setTopN] = useState<TopNOption>(10);

  useEffect(() => {
    Log('frontend', 'info', 'page', 'Dashboard page loaded');
  }, []);

  // Compute total counts for stats
  const stats = useMemo(() => {
    const counts = { Placement: 0, Result: 0, Event: 0, total: 0 };
    allNotifications.forEach((n) => {
      const t = n.notification_type as NotificationType;
      if (t in counts) counts[t]++;
      counts.total++;
    });
    return counts;
  }, [allNotifications]);

  // Compute prioritized list
  const prioritized = useMemo(() => {
    const sorted = sortByPriority(allNotifications);
    return getTopN(sorted, topN);
  }, [allNotifications, topN]);

  // Notification item card renderer
  const renderNotificationCard = (n: any, showPriority = false, rank?: number) => {
    const color = getNotificationColor(n.notification_type);
    const bg = getNotificationBg(n.notification_type);
    const priority = n.notification_type === 'Placement' ? 3 : n.notification_type === 'Result' ? 2 : 1;

    return (
      <Card
        key={n.id}
        sx={{
          backgroundColor: bg,
          borderLeft: `4px solid ${color}`,
          mb: 1.5,
        }}
      >
        <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
            {rank !== undefined && (
              <Chip
                label={`Rank #${rank}`}
                size="small"
                sx={{
                  backgroundColor: color,
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '0.65rem',
                  height: 18,
                }}
              />
            )}
            
            <Chip
              label={n.notification_type}
              size="small"
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: color,
                fontWeight: 600,
                fontSize: '0.7rem',
                height: 20,
              }}
            />

            {showPriority && (
              <Tooltip title={`Priority Score: ${priority}`} arrow>
                <Chip
                  label={`P${priority}`}
                  size="small"
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    color: 'text.secondary',
                    fontSize: '0.65rem',
                    height: 18,
                  }}
                />
              </Tooltip>
            )}
          </Box>

          <Typography variant="body2" sx={{ color: 'text.primary', mb: 1 }}>
            {n.message}
          </Typography>

          <Divider sx={{ my: 1 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTime sx={{ fontSize: 12, color: 'text.disabled' }} />
              <Typography variant="caption" color="text.disabled">
                {formatRelativeTime(n.created_at)}
              </Typography>
            </Box>
            <Typography variant="caption" color="text.disabled">
              {n.created_at}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ py: 2 }}>
      {/* Header section */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            Dashboard Overview
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Manage campus alerts, filter logs, and view priority updates
          </Typography>
        </Box>
        <Button
          variant="outlined"
          onClick={refresh}
          disabled={loading}
          size="small"
        >
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={refresh}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {[
          { title: 'Total Notifications', val: stats.total, col: '#3f51b5', sub: 'All items' },
          { title: 'Placement', val: stats.Placement, col: '#4caf50', sub: 'Priority 3' },
          { title: 'Result', val: stats.Result, col: '#ff9800', sub: 'Priority 2' },
          { title: 'Event', val: stats.Event, col: '#2196f3', sub: 'Priority 1' },
        ].map((item) => (
          <Grid key={item.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card sx={{ borderLeft: `4px solid ${item.col}` }}>
              <CardContent sx={{ py: 2 }}>
                <Typography variant="overline" color="text.secondary">
                  {item.title}
                </Typography>
                {loading ? (
                  <Skeleton width={60} height={40} />
                ) : (
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: item.col, my: 0.5 }}>
                    {item.val}
                  </Typography>
                )}
                <Typography variant="caption" color="text.disabled">
                  {item.sub}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Main Split Grid */}
      <Grid container spacing={3}>
        {/* Left Side: All Notifications list */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                Browse Notifications
              </Typography>

              {/* Filters & Search in simple layout */}
              <Stack spacing={2} sx={{ mb: 3 }}>
                <TextField
                  placeholder="Search notification messages..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  size="small"
                  slotProps={{
                    input: {
                      startAdornment: <Search sx={{ color: 'text.disabled', mr: 1, fontSize: 20 }} />,
                    },
                  }}
                  fullWidth
                />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold' }}>
                    TYPE:
                  </Typography>
                  <ToggleButtonGroup
                    value={filterType}
                    exclusive
                    onChange={(_, val) => setFilterType(val !== null ? val : '')}
                    size="small"
                  >
                    <ToggleButton value="">All ({stats.total})</ToggleButton>
                    <ToggleButton value="Placement">Placement ({stats.Placement})</ToggleButton>
                    <ToggleButton value="Result">Result ({stats.Result})</ToggleButton>
                    <ToggleButton value="Event">Event ({stats.Event})</ToggleButton>
                  </ToggleButtonGroup>
                </Box>
              </Stack>

              <Divider sx={{ mb: 2 }} />

              {/* List area */}
              {loading && (
                <Stack spacing={1.5}>
                  {[1, 2, 3, 4].map((i) => <Skeleton key={i} variant="rounded" height={80} />)}
                </Stack>
              )}

              {!loading && notifications.length === 0 && (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary">No items found</Typography>
                </Box>
              )}

              {!loading && notifications.length > 0 && (
                <Box>
                  {notifications.map((n) => renderNotificationCard(n))}

                  {/* Pagination control */}
                  {totalPages > 1 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                      <Pagination
                        count={totalPages}
                        page={page}
                        onChange={(_, p) => setPage(p)}
                        color="primary"
                        size="small"
                        showFirstButton
                        showLastButton
                      />
                    </Box>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Priority Inbox */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Priority Inbox
                </Typography>
                
                <FormControl size="small" sx={{ minWidth: 100 }}>
                  <InputLabel>Show Top</InputLabel>
                  <Select
                    value={topN}
                    label="Show Top"
                    onChange={(e) => setTopN(Number(e.target.value) as TopNOption)}
                  >
                    <MenuItem value={10}>Top 10</MenuItem>
                    <MenuItem value={15}>Top 15</MenuItem>
                    <MenuItem value={20}>Top 20</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* Priority list */}
              {loading && (
                <Stack spacing={1.5}>
                  {[1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={80} />)}
                </Stack>
              )}

              {!loading && prioritized.length === 0 && (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary">No priority alerts</Typography>
                </Box>
              )}

              {!loading && prioritized.length > 0 && (
                <Box>
                  {prioritized.map((n, idx) => renderNotificationCard(n, true, idx + 1))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
