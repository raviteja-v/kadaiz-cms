import { Card, Box, Typography, Stack, Chip } from '@mui/material'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { financeTrend } from '../data/mockData'

function LegendDot({ color, label }) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.75}>
      <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: color }} />
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
        {label}
      </Typography>
    </Stack>
  )
}

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const outcome = payload.find((p) => p.dataKey === 'outcome')
  return (
    <Box
      sx={{
        bgcolor: '#fff',
        borderRadius: 2,
        boxShadow: '0px 8px 24px rgba(0,0,0,0.12)',
        px: 2,
        py: 1.25,
      }}
    >
      <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
        Outcome 😱
      </Typography>
      <Typography sx={{ fontWeight: 700, color: '#EF4444' }}>
        ${outcome ? outcome.value.toFixed(2) : '0.00'}
      </Typography>
    </Box>
  )
}

export default function FinanceChart() {
  return (
    <Card sx={{ p: 3, height: '100%' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
          mb: 2,
        }}
      >
        <Typography variant="h6" sx={{ mr: 'auto' }}>
          Finances
        </Typography>
        <LegendDot color="#3156E8" label="Income" />
        <LegendDot color="#EF4444" label="Outcome" />
        <Chip
          label="Monthly"
          size="small"
          deleteIcon={<KeyboardArrowDownRoundedIcon />}
          onDelete={() => {}}
          variant="outlined"
          sx={{ borderColor: '#EDEFF5', color: 'text.secondary', ml: 1 }}
        />
      </Box>

      <Box sx={{ height: 290 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={financeTrend}
            margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3156E8" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#3156E8" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="outcomeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EF4444" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#EDEFF5"
            />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#8A8FA3', fontSize: 12 }}
              dy={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#8A8FA3', fontSize: 12 }}
              tickFormatter={(v) => (v === 0 ? '0' : `${v / 1000}k`)}
              ticks={[0, 1000, 2000, 3000, 4000]}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: '#EF4444', strokeDasharray: '4 4' }}
            />
            <Area
              type="monotone"
              dataKey="outcome"
              stroke="#EF4444"
              strokeWidth={3}
              fill="url(#outcomeFill)"
              dot={false}
            />
            <Area
              type="monotone"
              dataKey="income"
              stroke="#3156E8"
              strokeWidth={3}
              fill="url(#incomeFill)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Card>
  )
}
