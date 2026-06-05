import { Box, Card, Typography, IconButton } from '@mui/material'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded'
import VolunteerActivismRoundedIcon from '@mui/icons-material/VolunteerActivismRounded'
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded'
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded'
import { summary } from '../data/mockData'

const iconMap = {
  wallet: <AccountBalanceWalletRoundedIcon />,
  income: <VolunteerActivismRoundedIcon />,
  savings: <SavingsRoundedIcon />,
  expenses: <PaymentsRoundedIcon />,
}

function SummaryCard({ item }) {
  const highlight = item.highlight
  return (
    <Card
      sx={{
        p: 2.5,
        height: '100%',
        color: highlight ? '#fff' : 'text.primary',
        background: highlight
          ? 'linear-gradient(135deg, #3156E8 0%, #4263EB 60%, #5B7BF0 100%)'
          : '#fff',
        boxShadow: highlight
          ? '0px 12px 28px rgba(49,86,232,0.35)'
          : '0px 4px 20px rgba(0,0,0,0.06)',
        border: highlight ? 'none' : '1px solid #F0F1F6',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 3 }}>
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            bgcolor: highlight ? 'rgba(255,255,255,0.18)' : '#F2F4FB',
            color: highlight ? '#fff' : 'primary.main',
          }}
        >
          {iconMap[item.icon]}
        </Box>
        <IconButton
          size="small"
          sx={{
            ml: 'auto',
            color: highlight ? 'rgba(255,255,255,0.8)' : 'text.secondary',
          }}
        >
          <MoreVertRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      <Typography
        sx={{
          fontSize: 15,
          mb: 0.5,
          color: highlight ? 'rgba(255,255,255,0.85)' : 'text.secondary',
        }}
      >
        {item.label}
      </Typography>
      <Typography sx={{ fontSize: { xs: 24, md: 28 }, fontWeight: 700 }}>
        {item.value}
      </Typography>
    </Card>
  )
}

export default function SummaryCards() {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2.5,
        gridTemplateColumns: {
          xs: '1fr 1fr',
          md: 'repeat(4, 1fr)',
        },
        mb: 3,
      }}
    >
      {summary.map((item) => (
        <SummaryCard key={item.key} item={item} />
      ))}
    </Box>
  )
}
