import { Card, Box, Typography, Stack, Chip, Divider } from '@mui/material'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { expenseBreakdown, expenseTotals } from '../data/mockData'

export default function ExpenseBreakdown() {
  return (
    <Card sx={{ p: 3, height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6" sx={{ mr: 'auto' }}>
          All Expenses
        </Typography>
        <Chip
          label="Monthly"
          size="small"
          deleteIcon={<KeyboardArrowDownRoundedIcon />}
          onDelete={() => {}}
          variant="outlined"
          sx={{ borderColor: '#EDEFF5', color: 'text.secondary' }}
        />
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ width: 170, height: 170, position: 'relative' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={expenseBreakdown}
                dataKey="value"
                innerRadius={52}
                outerRadius={80}
                paddingAngle={2}
                cornerRadius={6}
                startAngle={90}
                endAngle={-270}
                stroke="none"
              >
                {expenseBreakdown.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </Box>

        <Stack spacing={1.25} sx={{ flex: 1, minWidth: 130 }}>
          {expenseBreakdown.map((entry) => (
            <Stack
              key={entry.name}
              direction="row"
              alignItems="center"
              spacing={1}
            >
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: entry.color,
                }}
              />
              <Typography sx={{ fontSize: 14, color: 'text.primary' }}>
                {entry.name}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      <Stack direction="row" justifyContent="space-between">
        {expenseTotals.map((t) => (
          <Box key={t.label}>
            <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 0.5 }}>
              {t.label}
            </Typography>
            <Typography sx={{ fontWeight: 700, fontSize: 17 }}>
              {t.value}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Card>
  )
}
